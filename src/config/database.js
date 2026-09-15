const mongoose=require("mongoose");

const connectDB = async()=>{
    await mongoose.connect("mongodb+srv://kurhaderupali224_db_user:M5zFxWHjvTFofN3A@namastenode.8elva75.mongodb.net/devTinder");

};

module.exports=connectDB;

