# 🛡️ KhojX AI (NyayaTrace AI) — Digital Forensics Framework

An AI-powered digital forensics investigation framework designed for automated log ingestion, cryptographic integrity verification (Section 65B Indian Evidence Act compliant), NLP threat extraction, ML anomaly detection, interactive incident graph reconstruction, and Gemini-powered forensic analysis.

---

## 🚀 Instant Deployment on Vercel (Frontend + Backend)

Both the React Vite frontend and FastAPI backend are pre-configured to deploy together as a single full-stack app on Vercel:

1. Import your GitHub repository [**Vaibhav21072006/khojx-ai**](https://github.com/Vaibhav21072006/khojx-ai) on [Vercel](https://vercel.com/new).
2. Under **Environment Variables**, add:
   - `GEMINI_API_KEY`: Your Google Gemini API Key
   - `SECRET_KEY`: A secure random secret string
3. Click **Deploy**.
4. Vercel automatically builds the Vite frontend and deploys the FastAPI backend as Serverless Functions via `vercel.json` and `api/index.py`.

---

## ⚡ Quick Start with Docker (Recommended)

Running the entire stack with Docker Compose:

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/nyayatrace-ai.git
cd nyayatrace-ai
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Edit `.env` to provide your Google Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
SECRET_KEY=generate_a_secure_random_key
```

### 3. Build & Run
```bash
docker compose up --build
```

- **Frontend Application (Web UI):** [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
- **Backend API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc Documentation:** [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 💻 Local Development Setup (Without Docker)

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- Git

### Backend Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux/macOS
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Windows One-Click Launcher
Run `start.bat` located in the root directory to automatically launch both the Backend and Frontend servers.

---

## 🏗️ System Architecture

- **Backend:** FastAPI (Python 3.11), SQLAlchemy Async (SQLite/PostgreSQL), spaCy NLP, Scikit-learn Anomaly Detection, ReportLab PDF Generator, Google Gemini AI.
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Cytoscape.js (Interactive Graph View), Framer Motion, GSAP, Recharts.
- **Containerization:** Multi-stage Docker builds with Nginx reverse proxy and Docker Compose orchestration.
- **Security:** Immutable SHA-256 Merkle tree hashing, Section 65B legal certificates, and zero committed credentials.

---

## 📜 License
MIT License. Developed for Smart India Hackathon (SIH).
