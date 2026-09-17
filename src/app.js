const express = require("express");
const connectDB = require("./config/database");

const app = express();

const User = require("./models/user");
const { validateSignupData } = require("./utils/validation");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");


app.use(express.json());
app.use(cookieParser());

app.post("/signup", async (req, res) => {

    try {
        //validation of data required
        validateSignupData(req);

        const { firstName, lastName, emailId, password } = req.body;

        //encrypt the data
        const passwordHash = await bcrypt.hash(password, 10);
        console.log(passwordHash);

        //create new instance of the user model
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


app.get("/profile", async (req, res) => {
    try {
        const cookies = req.cookies;
        const { token } = cookies;

        if (!token) {
            throw new Error("Please login invalid token");
        }

        // validate my token
        const decoded = jwt.verify(token, "dev-tinder");
        const { _id } = decoded;

        const user = await User.findById(_id);
        if (!user) {
            throw new Error("User not found");
        }

        res.send(user);
    } catch (err) {
        res.status(400).send("ERROR: " + err.message);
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
            // create JWT token
            const token = jwt.sign({ _id: user._id }, "dev-tinder");
            console.log(token);

            // add token to cookie and send response back to user
            res.cookie("token", token);
            res.send("Login successfully");
        } else {
            throw new Error("Invalid credentials");
        }
    } catch (err) {
        res.status(400).send("ERROR: " + err.message);
    }
});


app.patch("/user/:userId", async (req, res) => {
    const userId = req.params.userId;
    const data = req.body;
    //api validations

    const ALLOW_UPDATES = ["photoUrl", "about", "skills", "age"];
    const isUpdateAllowed = Object.keys(data).every((k) =>
        ALLOW_UPDATES.includes(k)
    );

    try {
        if (!isUpdateAllowed) {
            throw new Error("Update not allowed");
        }

        const user = await User.findByIdAndUpdate(userId, data, {
            runValidators: true,
        });
        res.send("User updated succ");
    } catch (err) {
        res.status(400).send("something went wrong: " + err.message);
    }
});


//GET user by mail
app.get("/user", async (req, res) => {
    const userEmail = req.body.emailId;

    try {
        const user = await User.findOne({ emailId: userEmail });
        if (!user) {
            res.status(400).send("user not found");
        } else {
            res.send(user);
        }
    } catch (err) {
        res.status(400).send("something went wrong");
    }
});


app.get("/feed", async (req, res) => {
    try {
        const users = await User.find();
        res.send(users);
    } catch (err) {
        res.status(400).send("user not found");
    }
});


app.delete("/user", async (req, res) => {
    const userId = req.body.userId;
    try {
        const user = await User.findByIdAndDelete(userId);
        res.send("user deleted succ");
    } catch (err) {
        res.status(400).send("user not found");
    }
});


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