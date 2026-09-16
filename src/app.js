
const express=require("express");
const connectDB=require("./config/database");

const app=express();
const User=require("./models/user");
const {validateSignupData}=require("./utils/validation");
const bcrypt=require("bcrypt");


app.use(express.json());
app.post("/signup", async (req, res) => {
    
    try {
        //validation of data required
        validateSignupData(req);

        const {firstName,lastName,emailId,password,}=req.body;

        //encrpt the data
        const passwordHash=await bcrypt.hash(password,10)
        console.log(passwordHash);


        //create new instance of the user model
        const user = new User({
            firstName,
            lastName,
            emailId, 
            password:passwordHash,
        });

        await user.save();
        res.send("User added successfully");
    } catch (err) {
        res.status(400).send("Error:  " + err.message); // shows the real reason, e.g. "Invalid email"
    }
});



app.post("/login" , async (req,res)=>{
    try{
        const {emailId , password} = req.body;
        const user = await User.findOne({ emailId : emailId })

        if(!user) 
        {
            throw new Error("Invalid credentials");
        }
        const isPasswordValid = await bcrypt.compare(password,user.password);

        if(isPasswordValid){
           
            res.send("Login successfully");
        }
        else{
            throw new Error("Invalid credentials");
        }

    }
    catch(err){
        res.status(400).send("ERROR : " + err.message);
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