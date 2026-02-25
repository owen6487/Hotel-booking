const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

const accountSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },
        role: {
            type: String,
            enum: ["admin", "user", "receptionist"],
            default: "user",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            default: null,
        },
        lastLoginAt: {
            type: Date,
        },
        loginAttempts: {
            type: Number,
            default: 0,
        },
        lockUntil: {
            type: Date,
        },
    },
    { timestamps: true }
);

// Pre-save middleware to hash password
accountSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        
    } catch (error) {
        (error);
    }
});

accountSchema.virtual("isLocked").get(function isLocked() {
    return !!(this.lockUntil && this.lockUntil.getTime() > Date.now());
});


accountSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

accountSchema.methods.incrementLoginAttempts = async function incrementLoginAttempts() {
    const updates = {};

    if (this.lockUntil && this.lockUntil.getTime() < Date.now()) {
        updates.$set = { loginAttempts: 1 };
        updates.$unset = { lockUntil: 1 };
    } else {
        updates.$inc = { loginAttempts: 1 };

        if (this.loginAttempts + 1 >= MAX_LOGIN_ATTEMPTS && !this.isLocked) {
            updates.$set = {
                ...(updates.$set || {}),
                lockUntil: new Date(Date.now() + LOCK_TIME_MS),
            };
        }
    }

    await this.updateOne(updates);
};

accountSchema.methods.resetLoginAttempts = async function resetLoginAttempts() {
    await this.updateOne({
        $set: { loginAttempts: 0 },
        $unset: { lockUntil: 1 },
    });
};

accountSchema.set("toJSON", {
    transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    },
});

module.exports = mongoose.model("Account", accountSchema);
