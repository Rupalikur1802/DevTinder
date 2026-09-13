
const express=require("express");

const app=express();

app.use("/bye",(req,res) => {
    res.send("hello from server");
});

app.use("/hello",(req,res) => {
    res.send("hello hello hello");
});




app.listen(7777,() => {
        console.log("server running on 7777");
});