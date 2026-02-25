const mongoose = require("mongoose");
 const ReservationSchema = new mongoose.Schema({
        name:{type:String, required:true},
        phone:{type:Number ,required:true},
        email:{type:String ,required:true},
        date:{type:String ,required:true},
        time:{type:String ,required:true},
        guestCount:{type:Number, required:true, min:1},
        guestDetails:{type:String, default:''}
 });

 const Reservation = mongoose.model('Reservation' ,ReservationSchema);
 module.exports=Reservation;