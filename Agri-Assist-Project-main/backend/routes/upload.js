const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');

// Upload route
router.post('/upload-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Cloudinary automatically uploads the file and provides the URL
        const imageUrl = req.file.path;

        res.json({
            success: true,
            imageUrl: imageUrl,
            publicId: req.file.filename
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Upload failed'
        });
    }
});

module.exports = router;
