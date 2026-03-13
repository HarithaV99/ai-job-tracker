# 🎯 AI-Powered Job Application Tracker

> A full-stack web application that uses OpenAI to analyze job descriptions, calculate resume match scores, identify skill gaps, and generate personalized cover letters automatically.

**Live Demo:** [Coming Soon] &nbsp;|&nbsp; **Author:** [Haritha Vankayalapati](https://HarithaV99.github.io)

---

## 🖥️ Screenshots

| Dashboard | Applications | AI Analyzer |
|---|---|---|
| Stats, charts, recent apps | Filter by status, search | Paste JD → instant AI analysis |

---

## ✨ Features

- **🤖 AI Job Analysis** — Paste any job description and get an instant match score (0–100), missing skill list, and actionable recommendations powered by OpenAI GPT-4
- **📝 Auto Cover Letter** — AI generates a personalized cover letter for every application based on your resume and the job description
- **📊 Dashboard** — Visual charts showing application pipeline, match score trends, and key stats
- **💼 Application Tracker** — Track every application with status pipeline (Wishlist → Applied → Interview → Offer)
- **🔐 JWT Authentication** — Secure user accounts with Spring Security and JWT tokens
- **📱 Fully Responsive** — Works on desktop, tablet, and mobile

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Java 17 | Core language |
| Spring Boot 3.2 | REST API framework |
| Spring Security + JWT | Authentication & authorization |
| Spring Data JPA + Hibernate | ORM & database access |
| OpenAI API (GPT-4) | AI analysis & cover letter generation |
| PostgreSQL | Relational database |
| Spring WebFlux | Non-blocking HTTP client for OpenAI |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| React Router v6 | Client-side routing |
| Recharts | Dashboard charts |
| Axios | HTTP client |
| CSS3 (custom) | Responsive styling |

### DevOps
| Technology | Purpose |
|---|---|
| Docker + Docker Compose | Containerization |
| Multi-stage Docker builds | Optimized images |
| AWS EC2 | Cloud deployment |

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Git

### Run with Docker (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/HarithaV99/ai-job-tracker.git
cd ai-job-tracker

# 2. Copy environment file
cp .env.example .env

# 3. (Optional) Add your OpenAI API key to .env
# OPENAI_API_KEY=sk-your-key-here
# Without a key, the app runs in demo mode with mock AI analysis

# 4. Start everything with one command
docker-compose up --build

# 5. Open your browser
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8080
# Demo login: demo@haritha.com / demo123
```

### Run Locally (Without Docker)

**Backend:**
```bash
cd backend
# Update src/main/resources/application.yml with your PostgreSQL credentials
mvn spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

---

## 🤖 How AI Analysis Works

```
User pastes Job Description
         │
         ▼
Spring Boot sends JD + Resume to OpenAI GPT-4
         │
         ▼
GPT-4 returns structured JSON:
  - matchScore (0-100)
  - matchAnalysis (2-3 sentences)
  - missingSkills (comma-separated)
  - recommendations (3 tips)
         │
         ▼
Cover letter generated separately using same context
         │
         ▼
All results saved to PostgreSQL + displayed in UI
```

**Demo Mode:** When no OpenAI API key is configured, the app uses intelligent keyword-matching analysis to calculate scores and generate mock results — fully functional for demos!

---

## 📁 Project Structure

```
ai-job-tracker/
├── backend/
│   ├── src/main/java/com/haritha/jobtracker/
│   │   ├── controller/        # REST API endpoints
│   │   ├── service/           # Business logic + AI integration
│   │   ├── model/             # JPA entities
│   │   ├── repository/        # Data access layer
│   │   ├── dto/               # Request/Response DTOs
│   │   └── config/            # Security config + JWT filter
│   ├── src/main/resources/
│   │   └── application.yml    # App configuration
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/             # Dashboard, Applications, AI Analyzer
│   │   ├── components/        # Navbar, shared components
│   │   ├── services/          # Axios API client
│   │   └── context/           # Auth context (React Context API)
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT token |
| GET | `/api/applications` | Get all user's applications |
| POST | `/api/applications` | Create application (triggers AI analysis) |
| PUT | `/api/applications/{id}/status` | Update application status |
| DELETE | `/api/applications/{id}` | Delete application |
| GET | `/api/applications/dashboard` | Dashboard statistics |
| POST | `/api/user/analyze` | Standalone AI job analysis |
| PUT | `/api/user/resume` | Save resume text for AI matching |

---

## 🌩️ AWS Deployment

```bash
# On AWS EC2 (Ubuntu 22.04)
sudo apt update && sudo apt install -y docker.io docker-compose git
git clone https://github.com/HarithaV99/ai-job-tracker.git
cd ai-job-tracker
echo "OPENAI_API_KEY=your-key" > .env
docker-compose up -d --build
```

---

## 👩‍💻 Author

**Haritha Vankayalapati**
- 🌐 Portfolio: [HarithaV99.github.io](https://HarithaV99.github.io)
- 💻 GitHub: [@HarithaV99](https://github.com/HarithaV99)
- 🔗 LinkedIn: [linkedin.com/in/harithaneha](https://linkedin.com/in/harithaneha)
- 📧 Email: harithavankayalapati09@gmail.com

---

## 📄 License

MIT License — feel free to use this project as a reference!
