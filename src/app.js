const path = require("node:path");
const fs = require("node:fs");
const envPath = path.join(__dirname, "../.env");
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
for (const name of ["MONGODB_URI", "JWT_SECRET"]) {
    if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
}

const express = require("express");
const connectDB = require("./config/database");

const app = express();


const cookieParser = require("cookie-parser");



app.use(express.json());
app.use(cookieParser());

const authRouter= require("./routes/auth");
const profileRouter= require("./routes/profile");
const requestRouter=require("./routes/request");
const userRouter = require("./routes/user");
const ragRouter = require("./routes/rag");
app.use("/", userRouter);

app.use("/",authRouter);
app.use("/",profileRouter);
app.use("/",requestRouter);
app.use("/", ragRouter);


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
