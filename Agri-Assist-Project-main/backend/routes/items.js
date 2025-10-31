const express = require("express");
const router = express.Router();
const PostItem = require("../models/postItem");
const { requireSignin, userMiddleware } = require("../middleware");
const { upload } = require('../config/cloudinary');

// Get all items
router.get("/getitem", async (req, res) => {
    try {
        console.log("Fetching items...");
        const items = await PostItem.find().sort({ createdAt: -1 });
        console.log(`Found ${items.length} items`);
        res.json({ response: items });
    } catch (error) {
        console.error("Error fetching items:", {
            message: error.message,
            stack: error.stack
        });
        res.status(500).json({ error: "Error fetching items" });
    }
});

// Post a new item
router.post("/postitem", requireSignin, userMiddleware, upload.array('itemPictures', 5), async (req, res) => {
    try {
        console.log("Received post item request:", {
            body: req.body,
            files: req.files ? req.files.map(f => ({ filename: f.filename, path: f.path })) : []
        });

        const { name, yieldType, price, unit, availableStock, description } = req.body;
        
        // Validate required fields
        if (!name || !yieldType || !price || !availableStock) {
            console.log("Missing required fields:", { name, yieldType, price, availableStock });
            return res.status(400).json({ error: "Missing required fields" });
        }
        
        if (!req.files || req.files.length === 0) {
            console.log("No files uploaded");
            return res.status(400).json({ error: "No files uploaded" });
        }

        // Cloudinary automatically uploads the files and provides URLs
        const itemPictures = req.files.map(file => {
            console.log("Processing file:", {
                filename: file.filename,
                path: file.path,
                originalname: file.originalname
            });
                return {
                url: file.path,
                publicId: file.filename
                };
        });

        console.log("Creating new item with pictures:", itemPictures);

        const newItem = new PostItem({
            name,
            yieldType,
            price: Number(price),
            unit: unit || 'KG',
            availableStock: Number(availableStock),
            description: description || '',
            itemPictures,
            createdBy: req.user._id,
            status: true
        });

        const savedItem = await newItem.save();
        console.log("Item saved successfully:", savedItem._id);
        
        res.status(201).json({ 
            message: "Item posted successfully", 
            item: savedItem 
        });
    } catch (error) {
        console.error("Error posting item:", {
            message: error.message,
            stack: error.stack,
            details: error
        });
        res.status(500).json({ 
            error: "Error posting item",
            details: error.message 
        });
    }
});

module.exports = router; 