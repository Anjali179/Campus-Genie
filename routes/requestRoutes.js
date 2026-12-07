
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Request = require("../models/Request");

// ======================================
// ROLE CHECKING MIDDLEWARE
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
// 1. STUDENT SUBMITS A REQUEST
// POST /api/requests
// ======================================

router.post(
    "/",
    checkRole("student", "due"),
    async (req, res) => {
        try {
            const User = mongoose.model("User");

            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    message: "Student account not found"
                });
            }

            const {
                studentName,
                course,
                branch,
                university,
                registrationNo,
                collegeAdmissionNo,
                semester,
                requestType,
                reason,
                hostelDetails,
                tcNo,
                phone,
                contactAddress
            } = req.body;

            if (!requestType || !reason) {
                return res.status(400).json({
                    message: "Request type and reason are required"
                });
            }

            const newRequest = new Request({
                studentName: studentName || user.username,

                studentId:
                    user.userId ||
                    user.registrationNo ||
                    user._id.toString(),

                course: course || user.course,
                branch: branch || user.branch,
                university,
                registrationNo:
                    registrationNo || user.registrationNo,
                collegeAdmissionNo,
                semester:
                    semester ? Number(semester) : user.semester,
                requestType,
                reason,
                hostelDetails,
                tcNo,
                phone,
                contactAddress,

                status: "Pending",
                forwardedTo: "None"
            });

            const savedRequest = await newRequest.save();

            res.status(201).json({
                message: "Request submitted successfully",
                request: savedRequest
            });

        } catch (error) {
            console.error("Request submission error:", error);

            res.status(500).json({
                message: "Failed to submit request"
            });
        }
    }
);

// ======================================
// 2. FACULTY VIEWS PENDING REQUESTS
// GET /api/requests
// ======================================

router.get(
    "/",
    checkRole("staffAdvisor"),
    async (req, res) => {
        try {
            const requests = await Request.find({
                status: "Pending"
            }).sort({ submittedAt: -1 });

            res.status(200).json(requests);

        } catch (error) {
            console.error("Fetch requests error:", error);

            res.status(500).json({
                message: "Failed to fetch requests"
            });
        }
    }
);

// ======================================
// 3. FACULTY APPROVES OR REJECTS
// PUT /api/requests/:id
// ======================================

router.put(
    "/:id",
    checkRole("staffAdvisor"),
    async (req, res) => {
        try {
            const { status } = req.body;

            if (!["Approved", "Rejected"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid request status"
                });
            }

            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid request ID"
                });
            }

            const request = await Request.findById(req.params.id);

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            if (request.status !== "Pending") {
                return res.status(400).json({
                    message: "This request has already been processed"
                });
            }

            request.status =
                status === "Approved"
                    ? "Approved by Faculty"
                    : "Rejected";

            request.updatedBy = "staffAdvisor";

            await request.save();

            res.status(200).json({
                message: `Request ${status.toLowerCase()} by Faculty`,
                request
            });

        } catch (error) {
            console.error("Faculty update error:", error);

            res.status(500).json({
                message: "Failed to update request"
            });
        }
    }
);

// ======================================
// 4. HOD VIEWS FACULTY-APPROVED REQUESTS
// GET /api/requests/approved
// ======================================

router.get(
    "/approved",
    checkRole("hod"),
    async (req, res) => {
        try {
            const approvedRequests = await Request.find({
                status: "Approved by Faculty"
            }).sort({ submittedAt: -1 });

            res.status(200).json(approvedRequests);

        } catch (error) {
            console.error("HOD fetch error:", error);

            res.status(500).json({
                message: "Failed to fetch approved requests"
            });
        }
    }
);

// ======================================
// 5. HOD APPROVES AND FORWARDS TO OFFICE
// PUT /api/requests/:id/approve
// ======================================

router.put(
    "/:id/approve",
    checkRole("hod"),
    async (req, res) => {
        try {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid request ID"
                });
            }

            const request = await Request.findById(req.params.id);

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            if (request.status !== "Approved by Faculty") {
                return res.status(400).json({
                    message: "Request must be approved by Faculty first"
                });
            }

            request.status = "Approved by HOD";
            request.forwardedTo = "Office";
            request.updatedBy = "hod";

            await request.save();

            res.status(200).json({
                message: "Request approved by HOD and forwarded to Office",
                request
            });

        } catch (error) {
            console.error("HOD approval error:", error);

            res.status(500).json({
                message: "Failed to approve request"
            });
        }
    }
);

// ======================================
// 6. HOD REJECTS A REQUEST
// PUT /api/requests/:id/reject
// ======================================

router.put(
    "/:id/reject",
    checkRole("hod"),
    async (req, res) => {
        try {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid request ID"
                });
            }

            const request = await Request.findById(req.params.id);

            if (!request) {
                return res.status(404).json({
                    message: "Request not found"
                });
            }

            if (request.status !== "Approved by Faculty") {
                return res.status(400).json({
                    message: "Only faculty-approved requests can be rejected here"
                });
            }

            request.status = "Rejected";
            request.updatedBy = "hod";

            await request.save();

            res.status(200).json({
                message: "Request rejected by HOD",
                request
            });

        } catch (error) {
            console.error("HOD rejection error:", error);

            res.status(500).json({
                message: "Failed to reject request"
            });
        }
    }
);

// ======================================
// 7. OFFICE VIEWS HOD-APPROVED REQUESTS
// GET /api/requests/office/approved
// ======================================

router.get(
    "/office/approved",
    checkRole("admin"),
    async (req, res) => {
        try {
            const approvedRequests = await Request.find({
                status: "Approved by HOD",
                forwardedTo: "Office"
            }).sort({ submittedAt: -1 });

            res.status(200).json(approvedRequests);

        } catch (error) {
            console.error("Office fetch error:", error);

            res.status(500).json({
                message: "Failed to fetch office requests"
            });
        }
    }
);

module.exports = router;
