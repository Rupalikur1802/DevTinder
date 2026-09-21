const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");  
const bcrypt=require("bcrypt")

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
    },
    lastName: {
        type: String
    },
    emailId: {
        type: String,
        lowercase: true,
        required: true,
        unique: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Invalid email");
            }
        },
    },
    password: {
        type: String,
        required: true,
        validate(value) {
            if (!validator.isStrongPassword(value)) {
                throw new Error("Enter a strong password");
            }
        },
    },
    age: {
        type: Number
    },
    gender: {
        type: String
    },
    photoUrl: {
        type: String,
        default: "https://tse4.mm.bing.net/th/id/OIP.ed0RqUUqkqGszO7DikXhagAAAA?r=0&pid=Api&P=0&h=180",
        validate(value) {
            if (!validator.isURL(value)) {
                throw new Error("Invalid photo URL");
            }
        },
    },
    about: {
        type: String,
        default: "This is a default about of the user",
    },
    skills: {
        type: [String],
    },
},
{
    timestamps: true,
});

userSchema.methods.getJWT = async function () {
    const user = this;
    const token = jwt.sign({ _id: user._id }, "dev-tinder", { expiresIn: "7d" });
    return token;
};

const User = mongoose.model("user", userSchema);  

 userSchema.methods.validatePassword= async function(passwordImputByUser){
    const user=this;
    const passwordhash=user.password
   const isPasswordValid = await bcrypt.compare(passwordImputByUser, passwordhash);
   
   return isPasswordValid;
   
 }
 

module.exports = User;   // now User is properly defined before export