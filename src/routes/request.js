const express = require("express");
const requestRouter = express.Router();
const { userAuth } = require("../middleware/auth");

requestRouter.post("/sendingConnectionRequest", userAuth, async (req, res) => {
    const user = req.user;
    console.log("connection request sending");

    res.send(user.firstName + " sent connection req");
});

module.exports = requestRouter;