const validator = require("validator");

const validateSignupData = (req) => {
    const { firstName, lastName, emailId, password } = req.body;

    if (!firstName || !lastName) {
        throw new Error("Name is not valid");
    }
    else if (firstName.length < 4 || firstName.length > 50) {
        throw new Error("Name length not valid, it should be 4-50 characters");
    }
    else if (!validator.isEmail(emailId)) {
        throw new Error("Email is not valid");
    }
    else if (!validator.isStrongPassword(password)) {
        throw new Error("Password is not strong");
    }
};

const validateEditProfileData = (req) => {
    const data = req.body;
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    const allowedFields = ["firstName", "lastName", "age", "gender", "photoUrl", "about", "skills"];
    const fields = Object.keys(data);
    if (!fields.length || !fields.every((field) => allowedFields.includes(field))) return false;
    for (const field of fields) {
        const value = data[field];
        if (field === "age") {
            if (!Number.isInteger(value) || value < 18) return false;
        } else if (field === "skills") {
            if (!Array.isArray(value) || !value.every((skill) => typeof skill === "string")) return false;
        } else if (typeof value !== "string") return false;
    }
    if ("firstName" in data && (data.firstName.trim().length < 4 || data.firstName.length > 50)) return false;
    if ("photoUrl" in data && !validator.isURL(data.photoUrl)) return false;
    return true;
};

module.exports = {
    validateSignupData,
    validateEditProfileData,
};
