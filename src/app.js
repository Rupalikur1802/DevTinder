
const express=require("express");
const connectDB=require("./config/database");

const app=express();
const User=require("./models/user");


app.use(express.json());
app.post("/signup",async (req,res)=>{
    
    const user=new User(req.body);

    try{
         await user.save();
        res.send("User added successfully")
    }
    catch(err)
    {
        res.status(400).send("error in saving the user");
    }
   

});

//GET user by mail
app.get("/user",async(req,res)=>{
    const userEmail=req.body.emailId;
    
    try{
        const user=await User.findOne({emailId: userEmail});
        if(!user)
        {
             res.status(400).send("usernot foundg");
        }
        else
        {
            res.send(user);
        }
        

    //    const users= await User.find({emailId:userEmail});
    //    if(users.length === 0)
    //    {
    //     res.status(400).send("not found");
    //    }
    //    else
    //    {
    //         res.send(users);
    //    }
       
    }catch(err)
    {
        res.status(400).send("something went wrong");
    }
})


app.get("/feed",async(req,res)=>{
    try{
        const users=await User.find();
        res.send(users);

    }
    catch(err)
    {
        res.status(400).send("usernot found");
    }
});


app.delete("/user",async (req,res)=>{
    const userId=req.body.userId;
    try{
        //const user=await User.findByIdAndDelete({_id: userId});
        const user=await User.findByIdAndDelete(userId);
        res.send("user deleted succ");
    }
    catch(err)
    {
        res.status(400).send("usernot found");
    }
})

app.patch("/user",async (req,res)=>{
    const userId=req.body.userId;

    const data=req.body;
   
    try{
        const user=await User.findByIdAndUpdate({_id:userId},data);
        res.send("User updated succ");
    }
    catch(err)
    {
        res.status(400).send("something went wrong");
    }

})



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





