
// Show notification
function showNotification(message, type) {
    const notification = document.getElementById("notification");

    if (!notification) return;

    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}


// Clear error messages
function clearErrors() {
    document.getElementById("usernameError").textContent = "";
    document.getElementById("passwordError").textContent = "";
}


// Validate login inputs
function validateInput(username, password) {
    let isValid = true;

    clearErrors();

    if (username.length < 3) {
        document.getElementById("usernameError").textContent =
            "Username must be at least 3 characters long";

        isValid = false;
    }

    if (password.length < 6) {
        document.getElementById("passwordError").textContent =
            "Password must be at least 6 characters long";

        isValid = false;
    }

    return isValid;
}


// Login function
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!validateInput(username, password)) return;

    const loginButton = document.querySelector(".login-btn");

    try {
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showNotification(data.message || "Invalid username or password", "error");
            return;
        }

        // Save login information
        localStorage.setItem("token", data.token);
        localStorage.setItem("username", data.username);
        localStorage.setItem("email", data.email || "");
        localStorage.setItem("userId", data.userId || "");
        localStorage.setItem("department", data.department || "");
        localStorage.setItem("year", data.year || "");
        localStorage.setItem("course", data.course || "");
        localStorage.setItem("branch", data.branch || "");
        localStorage.setItem("semester", data.semester || "");
        localStorage.setItem("registrationNo", data.registrationNo || "");
        localStorage.setItem("role", data.role);

        showNotification("Login successful!", "success");

        // Redirect based on role
        const dashboardPages = {
            student: "/public/studentdashboard.html",
            staffAdvisor: "/public/facultydashboard.html",
            hod: "/public/hoddashboard.html",
            admin: "/public/office.html",
            due: "/public/student.html"
        };

        const dashboard = dashboardPages[data.role];

        if (!dashboard) {
            showNotification("Unknown user role", "error");
            return;
        }

        setTimeout(() => {
            window.location.href = dashboard;
        }, 1000);

    } catch (error) {
        console.error("Login error:", error);
        showNotification("Error connecting to server", "error");

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
}


// Fetch student profile
async function fetchStudentData() {
    try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const response = await fetch("/api/student-dashboard", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            populateProfile(data);
        } else {
            console.error("Failed to fetch student data:", data.message);
        }

    } catch (error) {
        console.error("Error fetching student data:", error);
    }
}


// Populate student profile
function populateProfile(student) {
    const studentNameElement = document.getElementById("studentName");

    if (studentNameElement) {
        studentNameElement.textContent =
            student.name || student.username || "Student Name Not Found";
    }
}


// Forgot  interface
function handleForgotPassword(event) {
    event.preventDefault();

    const modal = document.createElement("div");
    modal.className = "modal";

    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>

            <h2 style="margin-bottom: 20px;">Reset Password</h2>

            <form id="resetForm">
                <div class="form-group">
                    <label for="resetEmail">Enter your email address</label>
                    <input type="email" id="resetEmail" required>
                    <span class="error-message" id="emailError"></span>
                </div>

                <button type="submit" class="login-btn">
                    Send Reset Link
                </button>
            </form>
        </div>
    `;

    document.body.appendChild(modal);
    modal.style.display = "block";

    modal.querySelector(".close-modal").onclick = () => modal.remove();

    modal.onclick = (event) => {
        if (event.target === modal) {
            modal.remove();
        }
    };

    modal.querySelector("#resetForm").addEventListener("submit", handleResetPassword);
}


// Reset password submission
function handleResetPassword(event) {
    event.preventDefault();

    const email = document.getElementById("resetEmail").value.trim();
    const emailError = document.getElementById("emailError");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        emailError.textContent = "Please enter a valid email address";
        return;
    }

    showNotification("Password reset is not configured yet.", "error");

    document.querySelector(".modal")?.remove();
}


// Initialize page
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }

    const forgotPasswordLink = document.getElementById("forgotPassword");

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener("click", handleForgotPassword);
    }

    if (document.getElementById("studentName")) {
        fetchStudentData();
    }

});
