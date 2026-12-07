
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// ======================================
// 1. CONFIGURATION
// ======================================

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

if (!MONGO_URI || !JWT_SECRET) {
    console.error("Missing MONGO_URI or JWT_SECRET in .env");
    process.exit(1);
}

// ======================================
// 2. MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static("public"));
app.use("/public", express.static("public"));
app.use("/Login", express.static("Login"));

// ======================================
// 3. USER MODEL
// ======================================

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        required: true,
        enum: ["student", "staffAdvisor", "hod", "admin", "due"]
    },

    email: {
        type: String,
        trim: true,
        lowercase: true
    },

    userId: {
        type: String,
        trim: true
    },

    registrationNo: {
        type: String,
        trim: true
    },

    department: String,
    year: String,
    course: String,
    branch: String,
    semester: String
});

const User = mongoose.model("User", userSchema);

// ======================================
// 4. USER REGISTRATION
// ======================================

 // ======================================
 // 4. USER REGISTRATION
 // ======================================

app.post("/api/register", async (req, res) => {
    try {
        const {
            username,
            password,
            role,
            email,
            userId,
            registrationNo,
            department,
            year,
            course,
            branch,
            semester
        } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({
                message: "Username, password and role are required"
            });
        }

        // Only student and due accounts can register publicly
        const allowedRoles = ["student", "due"];

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                message: "Registration for this role is not allowed"
            });
        }

        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(409).json({
                message: "Username already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            password: hashedPassword,
            role,
            email,
            userId,
            registrationNo,
            department,
            year,
            course,
            branch,
            semester
        });

        res.status(201).json({
            message: "Registration successful",
            userId: user.userId
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// ======================================
// 5. USER LOGIN
// ======================================

app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        const user = await User.findOne({ username });

        if (!user) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.json({
            message: "Login successful",
            token,

            username: user.username,
            email: user.email,
            userId: user.userId,
            role: user.role,

            department: user.department,
            year: user.year,
            course: user.course,
            branch: user.branch,
            semester: user.semester,
            registrationNo: user.registrationNo
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// ======================================
// 6. AUTHENTICATION MIDDLEWARE
// ======================================

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}

// ======================================
// 7. ROLE AUTHORIZATION MIDDLEWARE
// ======================================

function checkRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        next();
    };
}

// ======================================
// 8. USER PROFILE
// ======================================

app.get(
    "/api/profile",
    authenticateToken,
    async (req, res) => {
        try {
            const user = await User.findById(req.user.id)
                .select("-password");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.json(user);

        } catch (error) {
            console.error("Profile error:", error);

            res.status(500).json({
                message: "Could not fetch profile"
            });
        }
    }
);

// Student dashboard data
app.get(
    "/api/student-dashboard",
    authenticateToken,
    checkRole("student", "due"),
    async (req, res) => {
        try {
            const user = await User.findById(req.user.id)
                .select("-password");

            if (!user) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            res.json(user);

        } catch (error) {
            console.error("Student dashboard error:", error);

            res.status(500).json({
                message: "Could not fetch student details"
            });
        }
    }
);

// ======================================
// 9. REQUEST ROUTES
// ======================================

const requestRoutes = require("./routes/requestRoutes");

app.use(
    "/api/requests",
    authenticate,
    requestRoutes
);

// ======================================
// 10. SERVER START
// ======================================

async function startServer() {
    try {
        await mongoose.connect(MONGO_URI);

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Campus Genie server running on port ${PORT}`);
        });

    } catch (error) {
        console.error(
            "MongoDB connection failed:",
            error.message
        );
    }
}

startServer();
