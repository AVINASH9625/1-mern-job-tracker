# NextRole 3D — Full-Stack MERN Job Application Tracker

An interactive 3D career cockpit built with **MongoDB, Express.js, React.js, Node.js, JWT, and Three.js** — engineered to work **both** as a full-stack MERN server and seamlessly on **GitHub Pages** so recruiters can test every single interactive feature right from your GitHub profile.

## Key Features

- **Interactive 3D Pipeline Constellation (Three.js):** Every stage (`Wishlist`, `Applied`, `Screening`, `Interview`, `Offer`) sits along an ascending 3D career trajectory. Drag to orbit, hover for live role + resume fit tooltips, and click any 3D token to inspect notes and activity history.
- **Tactile 3D Kanban Board & Table View:** Pointer-tracked 3D perspective tilt cards with drag-and-drop stage movement, quick stage steppers (`←`/`→`), search (`/` shortcut), and filters by work mode and stage.
- **Live Resume-to-JD Skill Matching:** Compares your resume skill set against each role's required skills in real time and visualizes skill demand vs. readiness on an interactive **3D Geodesic Skill Sphere**.
- **Humanized Follow-Up Composer:** Flags overdue follow-ups and drafts personalized Email or LinkedIn DM messages tailored to the recruiter, your college background, and matched skills.
- **JWT + bcrypt Authentication:** Full registration, login, and profile persistence with `bcryptjs` password hashing, `helmet` security headers, `express-rate-limit`, NoSQL-safe input sanitization, plus a **1-click Demo Workspace** pre-seeded with Avinash Sahani's resume profile.
- **Works Everywhere After Uploading to GitHub:**
  - **Full-Stack Mode (`npm run dev` / Render + MongoDB Atlas):** Uses real Express REST APIs, JWT auth, and MongoDB persistence (auto-boots embedded local MongoDB if `MONGO_URI` is unset).
  - **GitHub Pages Static Mode:** Automatically activates browser persistence (`localStorage`) when no backend server is detected, so 100% of sections, 3D views, login/signup, Kanban moves, and insights work directly on GitHub Pages.

## Running Locally

```bash
# 1. Install dependencies (from 1-mern-job-tracker/)
npm run install:all

# 2. Start both Express API (:5000) and Vite React Client (:5173)
npm run dev
```

Or run the unified production server (`http://localhost:5000`):

```bash
npm run build
npm start
```

## Deploying Live from Your GitHub Profile

### Option A: Instant GitHub Pages Live Demo (Free, 1-Click)
1. Upload the `1-mern-job-tracker` folder as a GitHub repository (make sure `.github/workflows/deploy-pages.yml` is at the repository root).
2. In your GitHub repo go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Every push to `main` automatically builds and publishes your live interactive 3D app!

### Option B: Full-Stack Deployment on Render + MongoDB Atlas (Free Tier)
1. Create a free MongoDB Atlas cluster and copy your `MONGO_URI`.
2. Connect your GitHub repo on Render (uses the included `render.yaml`), add `MONGO_URI` in Environment Variables, and deploy!

## Resume Bullet Points (Ready to Copy)

- Built **NextRole 3D**, a full-stack MERN job tracking platform (`React`, `Node.js`, `Express`, `MongoDB`, `Three.js`) featuring an interactive 3D WebGL application pipeline, drag-and-drop Kanban board, and real-time analytics.
- Engineered secure **JWT authentication** (`bcryptjs`, `helmet`, rate limiting, and NoSQL operator sanitization) with user-isolated CRUD REST APIs and live resume-to-job skill matching.
- Configured automated CI/CD deployment to GitHub Pages and Render with graceful offline/static fallback so every feature remains interactive in live recruiter demos.
