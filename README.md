# ALAM Academy Performance Portal

<div align="center">
  <img src="public/alam-logo.png" width="120" alt="ALAM Logo" />
  <h3>Academic Workspace & Syllabus Compliance Management System</h3>
  <p><strong>ALAM Group of Institutions</strong></p>
</div>

---

The **ALAM Academy Performance Portal** is a fullstack web application designed for students, teachers, and administrators to streamline syllabus compliance, student performance monitoring, and secure evaluations. It features a modern, responsive UI integrated with high-level system algorithms and optional Gemini AI evaluation suggestions.

## 🌟 Key Features

### 👨‍🎓 Student Workspace
- **Secure Access Control**: Separate **Sign In** and **Register** panels.
- **Mandatory Password Reset**: Enforces immediate credentials customization for first-time student registrants.
- **Academic Progress Dashboard**: Track performance, attendance indicators, grade trajectories, and submission deadlines.
- **Pending Evaluations**: Clearly view submitted assignments labeled as `Pending Evaluation` before grades are approved.

### 👩‍🏫 Teacher Workspace
- **Evaluation Console**: Directly review student submissions, auto-calculate grade standings (BEST, AVERAGE, WORST), and add custom evaluation remarks.
- **Curriculum Builder**: Dynamic **Syllabus Structure Explorer** mapping subjects, chapters/units, and individual exercises for different grade levels (Grade 9, Grade 10, Grade 11).
- **Spreadsheet Integrations**: Bulk import student records, scores, and attendance rates directly via CSV templates.

### 🔑 Security & Architecture
- **Race Condition Prevention**: Sequential promise queue (`pgQueue`) for database writes to guarantee referential integrity in Postgres.
- **Dynamic Database Seeding**: Automatic synchronization of subjects, units, and class parameters on server startup.

---

## 🛠️ Technology Stack

- **Frontend**: React (TypeScript), Tailwind CSS, Lucide Icons, Recharts
- **Backend**: Node.js, Express, tsx (TypeScript execute)
- **Database**: PostgreSQL (using `pg` pool) & local JSON file caching
- **Build Tool**: Vite

---

## 💻 Local Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Optional, fallback local JSON active)

### Step-by-Step Guide

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/muhammadabdullah-devpk/Alam.git
   cd Alam
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   DATABASE_URL="your-postgresql-connection-string"
   GEMINI_API_KEY="your-gemini-api-key"
   ```

4. **Launch Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Live Hosting Deployment

### Render (Recommended for Fullstack Node.js)
1. Sign up on [Render.com](https://render.com).
2. Click **New +** -> **Web Service**.
3. Link your GitHub repository.
4. Set:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. In **Environment Variables**, add:
   - `DATABASE_URL` (your database connection string)
   - `GEMINI_API_KEY` (your API key)
