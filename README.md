# ✅ Taskflow — Task Management System

## 📌 Description

A responsive full-stack **Task Management System** built using **React 19, Vite, Node.js, Express, TypeORM, and PostgreSQL**. It gives each user one place to manage tasks, deadlines, and priorities, with a dashboard that shows progress at a glance.

The system features JWT authentication, a REST API, search and filtering, pagination, and account management.

---

## ✨ Features

- 🔐 **Authentication** — Register and log in with JWT-based sessions.
- 📊 **Dashboard** — Task statistics, completion progress, overdue count, and upcoming deadlines.
- 📝 **Task Management** — Create, view, edit, and delete tasks.
- 🚦 **Priority & Status** — Low, Medium, High priority and Pending, In Progress, Completed status.
- 🔍 **Search & Filters** — Search by title and filter by status, priority, or due date.
- ↕️ **Sorting** — Sort by newest, oldest, due date, or priority.
- 📄 **Pagination** — Browse long task lists page by page.
- 👤 **Profile Management** — Update profile, change password, or delete the account.
- 🛡️ **Login Protection** — Temporary lock after 5 failed attempts.
- ⏳ **Skeleton Loaders** — Loading placeholders while data is fetched.
- 🔔 **Toast Notifications** — Feedback after user actions.
- ⚠️ **Confirmation Dialog** — Confirm before deleting a task.
- 📱 **Responsive Design** — Sidebar on desktop, drawer menu on smaller screens.

---

## 🖼️ Project Preview

### Login
![Login](screenshots/login.png)

### Registration
![Registration](screenshots/register.png)

### Forgot Password
![Forgot Password](screenshots/forgot-password.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Task Management
![Task Management](screenshots/tasks.png)

### Create Task
![Create Task](screenshots/create-task.png)

### Profile
![Profile](screenshots/profile.png)

### Change Password
![Change Password](screenshots/change-password.png)

### Delete Account
![Delete Account](screenshots/delete-account.png)

---

## 🛠️ Technologies Used

- **React 19** — Frontend library
- **Vite** — Development server and build tool
- **React Router** — Application navigation
- **Axios** — HTTP requests
- **CSS3** — Custom responsive styling
- **Node.js & Express** — Backend REST API
- **PostgreSQL** — Database
- **TypeORM** — Object-relational mapping
- **JSON Web Token** — Authentication
- **bcryptjs** — Password hashing
- **Git & GitHub** — Version control

---

## 🏗️ Application Modules

| Module | Description |
|---|---|
| Auth | Registration and login |
| Dashboard | Task statistics and upcoming deadlines |
| My Tasks | Task listing, search, filters, and CRUD |
| Profile | Account settings and password |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET / PUT / DELETE | `/api/auth/me` | View, update, or delete account |
| PUT | `/api/auth/me/password` | Change password |
| GET / POST | `/api/tasks` | List or create tasks |
| GET | `/api/tasks/stats` | Task statistics |
| GET / PUT / DELETE | `/api/tasks/:id` | View, update, or delete a task |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS version)
- npm
- PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/Ridwan2024-P/Task-Management-System.git
cd Task-Management-System
```

### 2. Set Up the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=replace-with-a-long-random-string
CLIENT_ORIGIN=http://localhost:5173
DB_SYNC=true
DB_SSL=true

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=example@gmail.com
SMTP_PASS=your_gmail_app_password
MAIL_FROM=Task Management System <example@gmail.com>
```

For a local database without SSL, set `DB_SSL=false` and remove `?sslmode=require`.

```bash
npm run dev
```

### 3. Set Up the Frontend

Open a new terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Build for Production

```bash
npm run build
```

Set `VITE_API_URL` to your deployed API URL before building.

---

## 📁 Project Structure

```text
├── backend/
│   └── src/
│       ├── entities/
│       ├── routes/
│       ├── auth.js
│       ├── data-source.js
│       └── server.js
└── frontend/
    └── src/
        ├── pages/
        ├── App.jsx
        ├── api.js
        ├── components.jsx
        ├── context.jsx
        └── ProfileModal.jsx
```

---

## 🧠 Concepts Used

- Component-Based Architecture
- React Hooks and Context API
- Protected Routes
- REST API Design
- Express Middleware
- JWT Authentication
- Entity Relationships and Database Indexing
- Form Validation and Error Handling

---

## 🎯 Learning Outcomes

Through this project, I improved my skills in:

- Building full-stack applications with React and Node.js
- Designing REST APIs with Express
- Working with PostgreSQL and TypeORM
- Implementing authentication and password security
- Creating responsive user interfaces
- Handling loading and error states

---

## 📄 License

This project is available for educational and portfolio purposes. Add a `LICENSE` file if you intend to distribute it under a specific open-source license.

---

## 👨‍💻 Author

**Ridwan Bin Ahsan**

*Software Engineer*

- **GitHub:** [Ridwan2024-P](https://github.com/Ridwan2024-P)
- **LinkedIn:** [Md. Ridwan Bin Ahsan](https://www.linkedin.com/in/md-ridwan-bin-ahsan-693a17285/)

---

⭐ If you find this project interesting, consider giving the repository a star!