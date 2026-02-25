const jwt = require("jsonwebtoken");
const Account = require("../models/account");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || "";
        const [scheme, token] = authHeader.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ message: "JWT configuration is missing" });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const account = await Account.findById(payload.id);

        if (!account) {
            return res.status(401).json({ message: "Invalid token" });
        }

        if (!account.isActive) {
            return res.status(403).json({ message: "Your account has been deactivated" });
        }

        req.user = account;
        return next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

const authorize = (...roles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
    }

    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "You are not allowed to access this resource" });
    }

    return next();
};

module.exports = { protect, authorize };
