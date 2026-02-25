const express = require("express");
const router = express.Router();
const Reservation = require("../models/reservation");
const SendEmail = require("../utils/sendEmail");
const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/reservation", async (req, res) => {
    const {name, phone, email, date, time, guestCount, guestDetails} = req.body;
    try {
        const newReservation = new Reservation({
            name,
            phone,
            email,
            date,
            time,
            guestCount,
            guestDetails,
        });
        await newReservation.save();
        
        const subject = "Booking Confirmation";
        const message = `Hello ${name}, your reservation is confirmed for ${date} at ${time}.`;
        await SendEmail (email,subject,message);
        res.status(201).json(newReservation);
    } catch (error) {
        res.status(400).json({message: error.message})
    }
});

router.get("/reservation", protect, authorize("admin", "receptionist"), async (req, res) => {
    try {
        const reservations = await Reservation.find();
        res.status(200).json(reservations);
    } catch (error) {
        res.status(400).json({message: error.message})
    }
});

router.delete("/reservation/:id", protect, authorize("admin", "receptionist"), async (req, res) => {
    try {
        const deletedReservation = await Reservation.findByIdAndDelete(req.params.id);
        if (!deletedReservation) {
            return res.status(404).json({message: "Reservation not found"});
        }
        res.status(200).json(deletedReservation);
    } catch (error) {
        res.status(400).json({message: error.message})
    }
});

module.exports = router;