const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const connectDB = require("./config/db");
const reservationRoutes = require("./routes/reservationroute");
const accountRoutes = require("./routes/accountRoutes");

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5172', 'http://localhost:5173' ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));

// Database Connection
connectDB();

// Routes
app.use("/api", reservationRoutes);
app.use("/api/accounts", accountRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});