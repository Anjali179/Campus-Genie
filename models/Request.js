
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
    studentName: {
        type: String,
        trim: true
    },
    studentId: {
        type: String,
        trim: true
    },
    course: {
        type: String,
        trim: true
    },
    branch: {
        type: String,
        trim: true
    },
    university: {
        type: String,
        trim: true
    },
    registrationNo: {
        type: String,
        trim: true
    },
    collegeAdmissionNo: {
        type: String,
        trim: true
    },
    semester: {
        type: Number
    },
    requestType: {
        type: String,
        trim: true
    },
    reason: {
        type: String,
        trim: true
    },
    hostelDetails: String,
    tcNo: String,
    phone: String,
    contactAddress: String,

    status: {
        type: String,
        default: "Pending"
    },

    forwardedTo: {
        type: String,
        default: "None"
    },

    updatedBy: {
        type: String,
        default: ""
    },

    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Request", requestSchema);
