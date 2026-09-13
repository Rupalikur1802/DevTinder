
const express=require("express");

const app=express();

//this will only handle GET call to /user
app.get("/user",(req,res)=>
{
    res.send({name:"rupali",age:15});
})


app.post("/user",(req,res)=>
{
    // console.log("save data ");
    res.send("save data to server");
});

app.delete("/user",(rea,res)=>
{
    res.send("deleted succ");
});

//this will match all the http method API calls to /test
app.use("/test",(req,res) => {
    res.send("hello from server");
});

app.use("/hello",(req,res) => {
    res.send("hello hello hello");
});






app.listen(7777,() => {
        console.log("server running on 7777");
});