const jwt = require('jsonwebtoken');
const UserRegister = require('../models/userRegister');
const FarmerRegister = require('../models/farmerRegister');

exports.requireSignin = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({
                status: 'error',
                message: 'No token provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Decoded token:', decoded);

        // Find user based on role
        let user;
        if (decoded.role === 'farmer') {
            user = await FarmerRegister.findById(decoded._id);
            console.log('Found farmer:', user);
        } else {
            user = await UserRegister.findById(decoded._id);
            console.log('Found user:', user);
        }

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'User not found'
            });
        }

        // Add user to request
        req.user = user;
        req.role = decoded.role;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            status: 'error',
            message: 'Invalid token'
        });
    }
};

exports.isFarmer = (req, res, next) => {
    if (req.role === 'farmer') {
        next();
    } else {
        return res.status(403).json({
            status: 'error',
            message: 'Access denied. Farmers only.'
        });
    }
};

const signJwt = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES,
    });
}; 