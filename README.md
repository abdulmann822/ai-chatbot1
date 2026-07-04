# 🤖 AI Chatbot — Hex Softwares Project 1

A full-stack AI chatbot powered by **Claude (Anthropic)**, built with FastAPI, React, SQLite, JWT authentication, and Docker.

---

## ✨ Features

- 🔐 **User Authentication** — Register & login with JWT tokens
- 💬 **AI Chat** — Real conversations powered by Claude claude-sonnet-4-6
- 🕓 **Chat History** — Every session saved per user in SQLite
- 📱 **Responsive UI** — Clean dark interface built with React + Tailwind
- 🐳 **Docker Ready** — One command to run the full stack
- 🚀 **CI/CD** — GitHub Actions pipeline for automated testing

---

## 🗂️ Project Structure

```
ai-chatbot/
├── backend/
│   ├── main.py               # FastAPI app entry point
│   ├── config.py             # Settings from .env
│   ├── database.py           # SQLite connection
│   ├── models.py             # DB tables (User, Session, Message)
│   ├── schemas.py            # Pydantic schemas
│   ├── auth.py               # JWT + password hashing
│   ├── init_db.py            # DB reset script
│   ├── requirements.txt      # Python dependencies
│   ├── routers/
│   │   ├── auth_router.py    # /api/auth/register, /login, /me
│   │   └── chat_router.py    # /api/chat/send, /sessions
│   └── services/
│       └── claude_service.py # Anthropic API integration
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Routing + auth guards
│   │   ├── main.jsx          # React entry point
│   │   ├── index.css         # Design tokens + Tailwind
│   │   ├── api/
│   │   │   └── axiosClient.js
│   │   ├── components/
│   │   │   ├── ChatBubble.jsx
│   │   │   ├── ChatInput.jsx
│   │   │   └── Sidebar.jsx
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       └── ChatPage.jsx
│   ├── package.json
│   └── vite.config.js
│
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── nginx.conf
├── .env.example
├── .gitignore
└── .github/
    └── workflows/
        └── ci.yml
```

---

## 🚀 Quick Start

### Option 1 — Docker (Recommended)

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/ai-chatbot.git
cd ai-chatbot

# 2. Set up environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 3. Run everything
docker compose up --build

# 4. Open the app
# http://localhost
```

---

### Option 2 — Local Development

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Mac/Linux

pip install -r requirements.txt

# Add your key to .env
cp ../.env.example .env

uvicorn main:app --reload
# API running at http://localhost:8000
# Docs at     http://localhost:8000/docs
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

---

## 🔑 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create account | ❌ |
| POST | `/api/auth/login` | Login, get token | ❌ |
| GET  | `/api/auth/me` | Get my profile | ✅ |
| POST | `/api/chat/send` | Send message | ✅ |
| GET  | `/api/chat/sessions` | List my chats | ✅ |
| GET  | `/api/chat/sessions/{id}` | Get chat + messages | ✅ |
| DELETE | `/api/chat/sessions/{id}` | Delete a chat | ✅ |

---

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Your Claude API key | `sk-ant-...` |
| `SECRET_KEY` | JWT signing secret | `random-string` |
| `DATABASE_URL` | SQLite DB path | `sqlite:///./chatbot.db` |
| `CLAUDE_MODEL` | Model to use | `claude-sonnet-4-6` |
| `MAX_TOKENS` | Max response length | `1024` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python 3.11 |
| AI | Anthropic Claude API |
| Database | SQLite + SQLAlchemy |
| Auth | JWT (python-jose) + bcrypt |
| Frontend | React 18, Vite, Tailwind CSS |
| Proxy | Nginx |
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 👤 Author

Built by **Amun** as Project 1 for **Hex Softwares** internship.

---

## 📄 License

MIT License — free to use and modify.
