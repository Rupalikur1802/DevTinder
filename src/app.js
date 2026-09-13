
const express=require("express");

const app=express();

//this will only handle GET call to /user
app.get("/ab/",(req,res)=>
{
    res.send({name:"rupali",age:15});
});



app.listen(7777,() => {
        console.log("server running on 7777");
});