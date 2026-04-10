# 🧑‍💼 JobPortal – Full-Stack MERN Job Listing Platform

A production-ready Job Listing Portal built with **MongoDB, Express, React, Node.js** + **Tailwind CSS**, featuring real-time notifications, resume uploads, and a full admin panel.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT-based login/register for Job Seekers, Employers & Admins |
| 👤 Profiles | Seeker profiles with resume upload; Employer company profiles |
| 💼 Job Listings | Full CRUD – post, edit, delete, filter, search jobs |
| 📩 Applications | Apply with cover letter; employers manage candidate pipeline |
| 🔔 Notifications | Real-time Socket.io + email via Nodemailer |
| 📁 File Uploads | Resume & avatar uploads via Cloudinary |
| 🛡️ Admin Panel | Manage all users, jobs, toggle active status, feature jobs |
| 🔍 Search & Filter | By keyword, location, type, category, experience, salary |

---

## 🗂️ Project Structure

```
jobportal/
├── server/                  # Node.js + Express Backend
│   ├── config/
│   │   ├── db.js            # MongoDB connection
│   │   └── cloudinary.js    # File upload config
│   ├── controllers/         # Route logic
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── applicationController.js
│   │   ├── profileController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── auth.js          # JWT protect + role guard
│   ├── models/
│   │   ├── User.js
│   │   ├── Job.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── jobs.js
│   │   ├── projects.js      # Applications routes
│   │   ├── profile.js
│   │   └── admin.js
│   ├── utils/
│   │   └── email.js         # Nodemailer templates
│   ├── seed.js              # Demo data seeder
│   ├── index.js             # Server entry point
│   └── .env                 # Environment variables
│
└── client/                  # React + Vite Frontend
    ├── src/
    │   ├── components/
    │   │   ├── layout/      # Navbar, Footer
    │   │   └── shared/      # JobCard, ProtectedRoute
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── NotificationContext.jsx
    │   ├── pages/
    │   │   ├── HomePage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── JobsPage.jsx
    │   │   ├── JobDetailPage.jsx
    │   │   ├── SeekerDashboard.jsx
    │   │   ├── EmployerDashboard.jsx
    │   │   └── AdminDashboard.jsx
    │   ├── utils/
    │   │   └── api.js       # Axios instance
    │   ├── App.jsx
    │   └── main.jsx
    └── index.html
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account (free tier)
- Gmail account (for email notifications)

---

### 1. Clone & Install

```bash
git clone <your-repo-url> jobportal
cd jobportal
npm run install-all
```

---

### 2. Configure Environment Variables

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/jobportal   # or your MongoDB Atlas URI
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Cloudinary (https://cloudinary.com — free tier)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gmail SMTP (use App Password, not your real Gmail password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=JobPortal <your_email@gmail.com>
```

> **Gmail App Password:** Go to Google Account → Security → 2-Step Verification → App passwords → Generate one for "Mail"

---

### 3. Seed Demo Data

```bash
cd server
node seed.js
```

This creates demo accounts:
| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.com | admin123 |
| Employer | employer@demo.com | employer123 |
| Job Seeker | seeker@demo.com | seeker123 |

---

### 4. Run the App

```bash
# From root directory — runs both server & client simultaneously
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **API Health:** http://localhost:5000/api/health

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET  | /api/auth/me | Get current user |
| PUT  | /api/auth/password | Update password |

### Jobs
| Method | Endpoint | Description |
|---|---|---|
| GET    | /api/jobs | Get all jobs (with filters) |
| GET    | /api/jobs/:id | Get single job |
| POST   | /api/jobs | Create job (employer) |
| PUT    | /api/jobs/:id | Update job (employer) |
| DELETE | /api/jobs/:id | Delete job (employer) |
| GET    | /api/jobs/employer/myjobs | Get employer's jobs |

### Applications
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/applications/:jobId | Apply for job |
| GET  | /api/applications/my | Get seeker's applications |
| GET  | /api/applications/employer | Get employer's applications |
| GET  | /api/applications/job/:jobId | Get applications for job |
| PUT  | /api/applications/:id/status | Update status |

### Profile
| Method | Endpoint | Description |
|---|---|---|
| PUT  | /api/profile/seeker | Update seeker profile |
| PUT  | /api/profile/employer | Update employer profile |
| POST | /api/profile/resume | Upload resume |
| POST | /api/profile/avatar | Upload avatar |
| GET  | /api/profile/notifications | Get notifications |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET    | /api/admin/stats | Dashboard stats |
| GET    | /api/admin/users | All users |
| PUT    | /api/admin/users/:id/toggle | Toggle active |
| DELETE | /api/admin/users/:id | Delete user |
| GET    | /api/admin/jobs | All jobs |
| PUT    | /api/admin/jobs/:id/feature | Feature/unfeature |

---

## 🛠️ Tech Stack

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Bcrypt password hashing
- Socket.io (real-time)
- Nodemailer (email)
- Cloudinary + Multer (file uploads)

**Frontend**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios
- Socket.io-client
- React Hot Toast
- Lucide Icons
- Google Fonts (Syne + DM Sans)

---

## 🚢 Deployment

### Backend (Railway / Render)
1. Push code to GitHub
2. Create new service, connect repo
3. Set environment variables
4. Deploy

### Frontend (Vercel / Netlify)
1. Build: `cd client && npm run build`
2. Deploy `client/dist` folder
3. Set `VITE_API_URL` env var if using different domain

### MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Update `MONGO_URI` in your .env

---

## 📝 License

MIT
