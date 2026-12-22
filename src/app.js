const express = require("express");
const connectDB = require("./config/database");

const app = express();


const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");



app.use(express.json());
app.use(cookieParser());

const authRouter= require("./routes/auth");
const profileRouter= require("./routes/profile");
const requestRouter=require("./routes/request");
const userRouter = require("./routes/user");
app.use("/", userRouter);

app.use("/",authRouter);
app.use("/",profileRouter);
app.use("/",requestRouter);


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