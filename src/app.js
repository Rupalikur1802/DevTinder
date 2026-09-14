
const express=require("express");

const app=express();
app.use("/",(err,req,res,next)=>{
    
});

app.get("/getUserdata",(req,res)=>{
    try{
        throw new Error("fferer");
    res.send("user data send");
    }
    catch(err)
    {
        res.status(500).send("something went wrong");
    }
    //logic for DB call and get user data
    
})





app.listen(7777,() => {
        console.log("server running on 7777");
});