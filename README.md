# PaperVault – AI-Powered Exam Preparation Platform

✨ **PaperVault** is a comprehensive web application designed to revolutionize exam preparation. It combines past paper access, AI-powered analysis, interactive flashcards, and intelligent practice simulations. Students can solve past papers, receive AI-generated feedback from virtual examiners, compare performance with peers, and master topics through gamified learning—all from an intuitive, modern interface.

## Project Overview

The aim of PaperVault is to empower students with intelligent, accessible exam preparation tools. Whether revising for board exams or competitive tests, PaperVault provides comprehensive resources including past papers, topical practice, AI-generated examiner reports, interactive flashcards, and performance analytics—enabling data-driven learning strategies.

## 📸 Screenshots

<div align="center">
  <img src="assets/screenshot1.png" alt="Dashboard" width="800" />
  <p><em>Dashboard</em></p>

  <img src="assets/screenshot2.png" alt="Past Paper Solver" width="800" />
  <p><em>Past Paper Solver</em></p>

  <img src="assets/screenshot3.png" alt="AI Examiner Analysis" width="800" />
  <p><em>AI Examiner Analysis</em></p>

  <img src="assets/screenshot4.png" alt="Flashcards" width="800" />
  <p><em>Flashcards</em></p>
</div>

## Key Features

- **Past Paper Database** – Access comprehensive collection of past exam papers organized by subject and level
- **AI Examiner Analysis** – Get AI-generated detailed feedback and reports analyzing your answers like a real examiner
- **Topical Filtering** – Practice specific topics with smart paper filtering system
- **Interactive Flashcards** – Create and study flashcard sets for quick topic revision
- **Paper Roulette** – Gamified random paper selector for varied practice sessions
- **Performance Leaderboard** – Compare scores and progress with other students
- **Practice Simulations** – Full mock exams with realistic timing and scoring
- **AI Answer Checker** – Instant evaluation and feedback on short answers
- **User Authentication** – Secure sign-up, login, and personalized profiles
- **Progress Tracking** – Detailed analytics and history of solved papers
- **Responsive Interface** – Seamless experience across all devices

## Problem Statement

Students struggle with scattered exam preparation resources, lack intelligent feedback on practice attempts, and miss opportunities to understand their performance patterns. **PaperVault** provides a **centralized, AI-enhanced learning ecosystem**, transforming how students prepare for exams through guided practice, intelligent analysis, and gamified engagement.

## Tech Stack

**Backend:**
- Django (REST API)
- SQLite Database
- Python

**Frontend:**
- React (Vite)
- Tailwind CSS
- Modern JavaScript

**Features:**
- AI-powered examiner report generation
- PDF file handling for papers and reports
- User authentication and profile management
- Real-time progress analytics

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd papervault
```

### 2. Backend Setup
```bash
cd Backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Apply migrations
python manage.py migrate

# Create superuser (for admin panel)
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### 3. Frontend Setup
```bash
cd Frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Then visit: `http://127.0.0.1:5173/` (or the port shown in terminal)

## Key Pages & Features

| Page | Purpose |
|------|---------|
| **Dashboard** | Home with quick access to all features |
| **Past Paper Solver** | Browse and solve past papers with analysis |
| **Examiner Analysis** | View detailed AI-generated feedback on your answers |
| **Paper Roulette** | Random paper selector for varied practice |
| **Flashcards** | Create and study topic-based flashcards |
| **AI Checker** | Get instant feedback on short answers |
| **Simulations** | Full mock exams with timing |
| **Leaderboard** | Compare performance with peers |

## API Endpoints (Backend)

- `/api/users/` – User authentication & management
- `/api/papers/` – Past papers listing and filtering
- `/api/flashcards/` – Flashcard CRUD operations
- `/api/examiner/` – Examiner reports generation
- `/api/topical-filter/` – Topical paper filtering

## 🌱 Future Enhancements

1. **Cloud Deployment** – Deploy to AWS, Heroku, or DigitalOcean
2. **Mobile App** – React Native mobile version
3. **Advanced Analytics** – Predictive performance insights using ML
4. **Real-time Collaboration** – Study groups and peer discussion forums
5. **Video Solutions** – Step-by-step video explanations
6. **Batch Paper Processing** – Automated paper upload and parsing
7. **Payment Integration** – Premium features and subscriptions

## 🙌 Acknowledgements

- Django community for powerful backend framework
- React ecosystem for modern frontend development
- Vite for fast development experience
- Tailwind CSS for utility-first styling

## 📬 Contact & Support

🔗 **GitHub:** [DanishAjmal04](https://github.com/DanishAjmal04)
📧 **Email:** danishajmal56da@gmail.com

⭐ If you like this project, consider giving it a star on GitHub! ⭐

---

**Happy Learning with PaperVault!** 🎓
