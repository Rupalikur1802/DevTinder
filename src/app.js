
const express=require("express");
const connectDB=require("./config/database");

const app=express();
const User=require("./models/user");
app.post("/signup",async (req,res)=>{

    const user=new User({
        firstName:"sachin",
        lastName:"tendu",
        emailId:"sachin@s.com",
        password:"sachin@123"
    });
    try{
         await user.save();
        res.send("User added successfully")
    }
    catch(err)
    {
        res.status(400).send("error in saving the user");
    }
   




});















connectDB()
.then(()=>{
    console.log("connection succed");

    app.listen(7777,() => {
        console.log("server running on 7777");
});
    
})
.catch((err)=>{
    console.error("error connection")
});





