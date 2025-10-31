const jwt = require('jsonwebtoken')
const cookieParser = require("cookie-parser");


// let jwt_secret = "https://jwt.io/#debugger-io?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.cThIIoDvwdueQB468K5xDc5633seEFoqwxjF_xSJyQQ"
let jwt_secret = "hello";
exports.requireSignin = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "No token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.role = decoded.role;
        next();
    } catch (err) {
        console.error("Auth error:", err);
        return res.status(401).json({ message: "Invalid token" });
    }
}

exports.userMiddleware = (req, res, next) => {
    if (req.role !== "farmer") {
        return res.status(403).json({ message: "Access Denied" });
    }
    next();
}

