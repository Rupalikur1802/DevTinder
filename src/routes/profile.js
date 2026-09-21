const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middleware/auth");

profileRouter.get("/profile", userAuth, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("user not found");
        }
        res.send(user);
    } catch (err) {
        res.status(400).send("something went wrong");
    }
});

module.exports = profileRouter;