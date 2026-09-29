const mongoose=require("mongoose");

const connectRequestSchema = new mangoose.Schema({
    fromUserId:{
        type: mongoose.Schema.Types.ObjectId
    },
    toUserId:{
        type: mongoose.Schema.Types.ObjectId
    },
    status:{
        type:String, 
        enum:{
            values:["ignoreD", "interested", "accepted", "rejected"],
            message:"incoorect status"
        }
    }
});