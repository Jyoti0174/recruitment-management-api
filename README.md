# 🚀 Internship & Recruitment Management Backend

## 🚀 Live Demo

- Demo Video: https://youtu.be/kjLlQiSWyMw
- Live API: https://recruitment-management-api.onrender.com
- Swagger Documentation: https://recruitment-management-api.onrender.com/api-docs
- Health Check: https://recruitment-management-api.onrender.com/health
- GitHub Repository: https://github.com/Jyoti0174/recruitment-management-api

---

A production-ready REST API backend for managing internships, candidates, and recruiters.

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| Node.js + Express | Server & API |
| PostgreSQL | Primary Database |
| Prisma ORM | Database Queries |
| JWT | Authentication |
| Redis | Caching |
| Nodemailer | Email Notifications |
| Swagger/OpenAPI | API Documentation |
| Winston | Logging |
| Docker | Containerization |

---

## 📁 Folder Structure

```
internship-backend/
├── src/
│   ├── config/          # DB & Redis config
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth, error, rate limiter
│   ├── models/          # (via Prisma schema)
│   ├── routes/          # API routes
│   ├── utils/           # JWT, logger, email, response
│   ├── validations/     # Input validation rules
│   ├── app.js           # Express app setup
│   └── index.js         # Entry point
├── prisma/
│   └── schema.prisma    # Database schema
├── logs/                # Log files
├── swagger.yaml         # API docs
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (optional)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd internship-backend
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Database Setup
```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Server
```bash
npm run dev     # Development
npm start       # Production
```

### 5. Access API Docs
```
http://localhost:5000/api-docs
```

---

## 🐳 Docker Setup

```bash
docker-compose up --build
```
That's it! Everything runs automatically.

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/profile` | Private | Get profile |
| PUT | `/api/auth/profile` | Private | Update profile |

### Internships
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/internships` | Public | List with filters |
| GET | `/api/internships/:id` | Public | Get by ID |
| POST | `/api/internships` | Recruiter | Create |
| PUT | `/api/internships/:id` | Recruiter | Update |
| DELETE | `/api/internships/:id` | Recruiter | Delete |
| GET | `/api/internships/:id/applicants` | Recruiter | View applicants |

### Applications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/applications` | Candidate | Apply |
| GET | `/api/applications/my` | Candidate | My applications |
| GET | `/api/applications/:id` | Private | Get by ID |
| PATCH | `/api/applications/:id/status` | Recruiter | Update status |
| DELETE | `/api/applications/:id/withdraw` | Candidate | Withdraw |

### Dashboard
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard/recruiter` | Recruiter | Stats |
| GET | `/api/dashboard/admin` | Admin | Stats |
| GET | `/api/dashboard/admin/users` | Admin | All users |

---

## 🔍 Search & Filter

```
GET /api/internships?location=remote&skills=nodejs,react&status=OPEN&page=1&limit=10&sortBy=stipend&order=desc&search=frontend
```

---

## 🔐 Authentication

All protected routes need:
```
Authorization: Bearer <jwt_token>
```

---

## 📊 Application Status Flow

```
APPLIED → SHORTLISTED → INTERVIEW_SCHEDULED → SELECTED
                      ↘ REJECTED
```

---

## ✨ Bonus Features Implemented

- ✅ **Email Notifications** - On apply, shortlist, interview scheduled
- ✅ **Redis Caching** - Internship listings & dashboard
- ✅ **Docker** - Full docker-compose setup
- ✅ **Rate Limiting** - 100 req/min general, 10/15min for auth
- ✅ **Swagger Docs** - Full OpenAPI documentation
- ✅ **Structured Logging** - Winston with file + console output

---

## 🗂 ER Diagram

```
Users ──────────────── Internships
  |  (1 recruiter      |
  |   creates many)    |
  |                    |
  └──── Applications ──┘
        (candidate + internship)
```

**Users**: id, name, email, password, role, phone, bio  
**Internships**: id, title, description, stipend, location, skillsRequired[], deadline, status, recruiterId  
**Applications**: id, candidateId, internshipId, resumeUrl, coverLetter, status  

---

## 🚢 Deployment (Render)

1. Create PostgreSQL on Render
2. Create Web Service from GitHub repo
3. Set environment variables
4. Deploy!

---

## 📝 Error Response Format

```json
{
  "success": false,
  "message": "Invalid email format",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```
