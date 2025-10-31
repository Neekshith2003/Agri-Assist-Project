require("dotenv").config(); // Load .env file

const express = require("express");
const app = express();
const cors = require("cors");
const cookie_parser = require("cookie-parser");
const mongoose = require("mongoose");
const path = require("path");
const routes = require("./routes/auth");
const category = require("./routes/category");
const uploadRoute = require('./routes/upload');
const itemsRoute = require('./routes/items');
const cloudinary = require('./config/cloudinary').cloudinary;

const port = process.env.PORT || 5001;
const mongourl = process.env.MONGO_URI || 'mongodb://localhost:27017/agriassist';

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.enable("trust proxy");
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cookie_parser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount routes with /api prefix
app.use('/api', routes);
app.use('/api', category);
app.use('/api', uploadRoute);
app.use('/api', itemsRoute);

// Connect to MongoDB
mongoose.connect(mongourl)
    .then(() => {
        console.log("✅ Connected to MongoDB");
        console.log("Database name: agriassist");
        console.log("Host: localhost");
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err);
    });

// Add mongoose connection event listeners
mongoose.connection.on('error', err => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

// Start server
app.listen(port, () => {
    console.log(`✅ Server running on http://localhost:${port}`);
    console.log("Available routes:");
    console.log("- POST /api/postitem");
    console.log("- GET /api/getitem");
});
