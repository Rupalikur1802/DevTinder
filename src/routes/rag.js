const express = require("express");
const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { searchProfiles, generateAnswer } = require("../services/rag");

const ragRouter = express.Router();

ragRouter.post("/rag/recommendations", userAuth, async (req, res) => {
    try {
        const query = typeof req.body.query === "string" ? req.body.query.trim() : "";
        if (!query || query.length > 1000) return res.status(400).json({ message: "Provide a query between 1 and 1000 characters." });

        const points = await searchProfiles(query, req.user._id, 20);
        const excluded = await ConnectionRequest.find({ $or: [{ fromUserId: req.user._id }, { toUserId: req.user._id }] }).select("fromUserId toUserId");
        const blockedIds = new Set([req.user._id.toString()]);
        excluded.forEach((row) => { blockedIds.add(row.fromUserId.toString()); blockedIds.add(row.toUserId.toString()); });
        const eligible = points.filter((point) => !blockedIds.has(point.payload.userId)).slice(0, 8);
        if (!eligible.length) return res.json({ summary: "No new profiles matched this request yet.", recommendations: [] });

        const result = await generateAnswer(query, { about: req.user.about, skills: req.user.skills || [] }, eligible);
        const allowed = new Map(eligible.map((point) => [point.payload.userId, point]));
        const recommendations = Array.isArray(result.recommendations) ? result.recommendations
            .filter((item) => allowed.has(item.userId)).map((item) => ({ ...item, score: allowed.get(item.userId).score })) : [];
        const users = await User.find({ _id: { $in: recommendations.map((item) => item.userId) } })
            .select("firstName lastName age gender about skills photoUrl").lean();
        const byId = new Map(users.map((user) => [user._id.toString(), user]));
        return res.json({
            summary: typeof result.summary === "string" ? result.summary : "Here are developers who may fit your request.",
            recommendations: recommendations.filter((item) => byId.has(item.userId)).map((item) => ({ ...item, user: byId.get(item.userId) })),
        });
    } catch (err) {
        console.error("RAG recommendation failed:", err.message);
        return res.status(503).json({ message: "Could not generate recommendations. Check the OpenAI and Qdrant configuration." });
    }
});

module.exports = ragRouter;
