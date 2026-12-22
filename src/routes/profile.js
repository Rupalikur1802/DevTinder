const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const { validateEditProfileData } = require("../utils/validation");
const { upsertProfile } = require("../services/rag");

profileRouter.get("/profile/view",userAuth, async (req,res)=>{
     try{
    const user = req.user;
  
    if(!user){
        throw new Error("User does not exist");
    }
    res.send(user);
    }catch(err){
    res.status(400).send("ERROR : "+err.message);
}
})

profileRouter.patch("/profile/edit", userAuth , async (req,res)=>{
   try{
    if(!validateEditProfileData(req)){
        throw new Error("invalid Edit Request !!!");
        
    }

    const loggedInUser = req.user;
     
    Object.keys(req.body).forEach(key => (loggedInUser[key] = req.body[key]))

    await loggedInUser.save();
    try { await upsertProfile(loggedInUser); }
    catch (indexError) { console.error("Profile saved but RAG indexing failed:", indexError.message); }
  
    res.json({message: `${loggedInUser.firstName}, edited successfully!`, data : loggedInUser})
   }
    catch (err){
        res.status(400).send("Error "+ err.message)
    }
});



module.exports = profileRouter;
