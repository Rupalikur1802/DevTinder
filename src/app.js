const express = require("express");
const connectDB = require("./config/database");

const app = express();

const User = require("./models/user");
const { validateSignupData } = require("./utils/validation");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const { userAuth } = require("./middleware/auth");


app.use(express.json());
app.use(cookieParser());

app.post("/signup", async (req, res) => {
    try {
        validateSignupData(req);

        const { firstName, lastName, emailId, password } = req.body;
        const passwordHash = await bcrypt.hash(password, 10);

        const user = new User({
            firstName,
            lastName,
            emailId,
            password: passwordHash,
        });

        await user.save();
        res.send("User added successfully");
    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
});


app.get("/profile", userAuth, async (req, res) => {
     
    try {
        const user = req.user;
        if (!user) {
            throw new Error("user not found");
        } 
            res.send(user);
     }
     catch (err) {
        res.status(400).send("something went wrong");
    }
});


app.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;
        const user = await User.findOne({ emailId: emailId });

        if (!user) {
            throw new Error("Invalid credentials");
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (isPasswordValid) {
            const token = jwt.sign({ _id: user._id }, "dev-tinder",{expiresIn: "1h"});
            res.cookie("token", token);
            res.send("Login successfully");
        } else {
            throw new Error("Invalid credentials");
        }
    } catch (err) {
        res.status(400).send("ERROR: " + err.message);
    }
});


app.post("/sendingConnectionRequest",userAuth,async (req,res)=>{
    const user=req.user;   
    console.log("connection request sending");


    res.send(user.firstName +" sent connection req"); 
})

connectDB()
    .then(() => {
        console.log("connection succeed");
        app.listen(7777, () => {
            console.log("server running on 7777");
        });
    })
    .catch((err) => {
        console.error("error connecting", err);
    });