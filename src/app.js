
const express=require("express");

const app=express();
//EX: app.use("/route", [rh1,rh2],rh3);
app.use("/user",
    [(req,res,next)=>{
    console.log("hello");
    res.send("response");
     next();

    }],
     

    (req,res,next)=>{
        console.log("hello 2");
        res.send("response 2");
        next();
    },

    (req,res)=>
    {
        console.log("hello 3")
        res.send("response 3");
    },

    (req,res)=>
    {
        console.log("hello 4")
        res.send("response ");
    }
)




app.listen(7777,() => {
        console.log("server running on 7777");
});