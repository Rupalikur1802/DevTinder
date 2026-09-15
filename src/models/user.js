const mongoose = require("mongoose");
const validator = require("validator");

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
            if (!validator.isEmail(value)) {   // fixed: isEmail
                throw new Error("Invalid email");   // fixed: Error
            }
        },
    },
    password: {
        type: String,
        required: true,
        validate(value) {
            if (!validator.isStrongPassword(value)) {   // fixed: isEmail
                throw new Error("enter strong password" + value);   // fixed: Error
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
            if (!validator.isURL(value)) {   // fixed: isEmail
                throw new Error("Invalid PHOTO URL" + value);   // fixed: Error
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

const User = mongoose.model("user", userSchema);

module.exports = User;