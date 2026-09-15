const mongoose = require("mongoose");

const userSchema=new mongoose.Schema({
    firstName:{
        type:String,
        required:true,

    },
    lastName:{
        type:String
    },
    emailId:{
        type:String,
        lowercase:true,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        
        required:true,
        
      },
    age:{
        type:Number
    },
    gender:{
        type:String
    },
    photoUrl:{
        type:String,
        default:"https://tse4.mm.bing.net/th/id/OIP.ed0RqUUqkqGszO7DikXhagAAAA?r=0&pid=Api&P=0&h=180",
    },
    about:{
        type:String,
        default:"This is a default about of the user",
    },
    skills:{
        type:[String],
    },

    
},
    {
        timestamps:true,
    }
);



const User = mongoose.model("user",userSchema);

module.exports=User;


