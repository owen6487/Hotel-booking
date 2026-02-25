const jwt = require("jsonwebtoken");
const Account = require("../models/account");

const allowedRoles = ["admin", "receptionist", "user"];

const validatePasswordStrength = (password) => {
    const hasMinLength = password && password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);

    return hasMinLength && hasUppercase && hasLowercase && hasDigit && hasSymbol;
};

const signToken = (account) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        { id: account._id.toString(), role: account.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
};

const sanitizeEmail = (email) => String(email || "").trim().toLowerCase();

const bootstrapAdmin = async (req, res) => {
    try {
        const existingAdminCount = await Account.countDocuments({ role: "admin" });
        if (existingAdminCount > 0) {
            return res.status(403).json({
                message: "Bootstrap is disabled because an admin account already exists.",
            });
        }

        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "name, email and password are required" });
        }

        if (!validatePasswordStrength(password)) {
            return res.status(400).json({
                message:
                    "Password must be at least 8 characters and include uppercase, lowercase, number and symbol",
            });
        }

        const normalizedEmail = sanitizeEmail(email);
        const existingUser = await Account.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: "Email is already in use" });
        }

        const admin = await Account.create({
            name,
            email: normalizedEmail,
            password,
            role: "admin",
        });

        return res.status(201).json({
            message: "Admin account created successfully",
            account: admin,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to bootstrap admin" });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "email and password are required" });
        }

        const normalizedEmail = sanitizeEmail(email);
        const account = await Account.findOne({ email: normalizedEmail }).select("+password");

        if (!account) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!account.isActive) {
            return res.status(403).json({ message: "This account has been deactivated by admin" });
        }

        if (account.isLocked) {
            return res.status(423).json({
                message: "Account is temporarily locked due to many failed login attempts",
            });
        }

        const isPasswordValid = await account.comparePassword(password);
        if (!isPasswordValid) {
            await account.incrementLoginAttempts();
            return res.status(401).json({ message: "Invalid credentials" });
        }

        account.loginAttempts = 0;
        account.lockUntil = undefined;
        account.lastLoginAt = new Date();
        await account.save();

        const token = signToken(account);
        return res.status(200).json({ token, account });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Login failed" });
    }
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "name, email and password are required" });
        }

        if (!validatePasswordStrength(password)) {
            return res.status(400).json({
                message:
                    "Password must be at least 8 characters and include uppercase, lowercase, number and symbol",
            });
        }

        const normalizedEmail = sanitizeEmail(email);
        const existingUser = await Account.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: "Email is already in use" });
        }

        const account = await Account.create({
            name,
            email: normalizedEmail,
            password,
            role: "user",
        });

        return res.status(201).json({ message: "User registered successfully", account });
    } catch (error) {
        return res.status(500).json({ message: error.message || "Registration failed" });
    }
};


const getMe = async (req, res) => {
    return res.status(200).json({ account: req.user });
};

const listAccounts = async (_req, res) => {
    try {
        const accounts = await Account.find().sort({ createdAt: -1 });
        return res.status(200).json(accounts);
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to fetch accounts" });
    }
};

const setAccountStatus = async (req, res, isActive) => {
    const { id } = req.params;

    const targetAccount = await Account.findById(id);
    if (!targetAccount) {
        return res.status(404).json({ message: "Account not found" });
    }

    if (req.user._id.toString() === targetAccount._id.toString() && !isActive) {
        return res.status(400).json({ message: "You cannot deactivate your own account" });
    }

    if (!isActive && targetAccount.role === "admin" && targetAccount.isActive) {
        const activeAdminCount = await Account.countDocuments({ role: "admin", isActive: true });
        if (activeAdminCount <= 1) {
            return res.status(400).json({
                message: "Cannot deactivate the last active admin account",
            });
        }
    }

    targetAccount.isActive = isActive;
    await targetAccount.save();

    return res.status(200).json({
        message: isActive ? "Account activated successfully" : "Account deactivated successfully",
        account: targetAccount,
    });
};

const deactivateAccount = async (req, res) => {
    try {
        return await setAccountStatus(req, res, false);
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to deactivate account" });
    }
};

const activateAccount = async (req, res) => {
    try {
        return await setAccountStatus(req, res, true);
    } catch (error) {
        return res.status(500).json({ message: error.message || "Failed to activate account" });
    }
};

module.exports = {
    login,
    registerUser,
    
    getMe,
    listAccounts,
    deactivateAccount,
    activateAccount,
};
