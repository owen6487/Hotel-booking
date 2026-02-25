const mongoose = require("mongoose");
require("dotenv").config();
const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("mongodb connected")

    }
    catch (error){
        console.log("connection failed", error)
        process.exit(1);
    }
}
module.exports=connectDB;