# Campus Genie – College Enquiry and Request Management System

Campus Genie is a web-based college enquiry and request management system designed to simplify communication between students, faculty advisors, HODs, and college office staff.

The system allows students to submit requests and track them through an approval workflow. It also provides a real-time chat feature for communication.

## Features

- **Student Portal:** Student login and request submission.
- **Faculty Dashboard:** View and approve or reject student requests.
- **HOD Dashboard:** Review faculty-approved requests and provide final approval.
- **Office Dashboard:** View requests approved by the HOD.
- **Real-Time Chat:** Chat functionality using Socket.IO.
- **Authentication:** User login with password hashing and JWT-based authentication.
- **Role-Based Access:** Different dashboards and permissions for different user roles.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JSON Web Token (JWT), bcryptjs
- **Real-Time Communication:** Socket.IO

## Project Structure

```text
Campus-Genie/
│
├── Login/
├── models/
├── public/
├── routes/
├── chat-room/
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Community Server

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Campus-Genie
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory using `.env.example` as a reference.

Configure your MongoDB connection and JWT secret.

### 4. Start the main application

```bash
npm start
```

The main application runs at:

`http://localhost:4000`

Open the login page:

`http://localhost:4000/Login/login.html`

### 5. Start the Chat Room

Open another terminal:

```bash
cd chat-room
npm install
node server.js
```

The Chat Room runs at:

`http://localhost:5002`

## Request Approval Workflow

1. Student submits a request.
2. Faculty Advisor reviews and approves or rejects it.
3. HOD reviews faculty-approved requests and makes a decision.
4. Office staff can view requests approved by the HOD.

## Project Purpose

Campus Genie aims to make college enquiry and request management more organized by providing a centralized platform for communication and request processing.