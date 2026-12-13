# Zuolingo

**Live Demo:** [https://zuolingo-web.onrender.com/](https://zuolingo-web.onrender.com/)

A full-stack Duolingo-inspired Spanish learning application built with **Next.js (TypeScript)**, **Python (FastAPI)**, and **SQLite**.

Start at the landing page (`/`), explore the interactive language carousel and multi-language site switcher, click **Get started** for the onboarding flow (`/welcome`), or open `/login` / `/signup` and choose **Start as Sample / Guest Learner** for instant access.

## Features Implemented

- **Landing & 14-Language Site Switcher (`/`)**: Duolingo-style landing experience with interactive course flag carousel, scroll-linked animations, and live site-wide language switching across 14 languages (`en`, `es`, `fr`, `de`, `it`, `ja`, `hi`, `ar`, `bn`, `cs`, `el`, `hu`, `id`, `kn`) including all popups, forms, and dashboard views.
- **Guided Onboarding (`/welcome`)**: Course picker + multi-step interactive onboarding flow (`WelcomeFlow.tsx`) with animated Duo/character prompts, goal selection, placement vs. scratch mini-quiz, TTS audio, and profile creation gate.
- **Authentication (`/login`, `/signup`)**: Age gate, email/username + password signup with confirmation, PBKDF2-SHA256 password hashing, forgot-password reset, HTTP-only session cookies, social OAuth `"Coming soon"` placeholders, and highlighted **Start as Sample / Guest Learner** instant access.
- **Learning Path & Sections (`/learn`, `/sections`, `/guidebook/<unit>`)**: 10 Section 1 units + Sections 2–8, 3D skill nodes with progress rings, unit jump-ahead (`JUMP HERE?`), dynamic treasure chests (`+50` gems), and Duolingo-style Unit Guidebooks with key-phrase TTS audio and grammar tip tables.
- **Lesson Player (`/lesson/<skill>`)**: All 5 exercise types (`choice`, `bank`, `pairs`, `blank`, `type`), immediate feedback bar, heart deduction & refill, XP/streak updates, Web Speech API TTS + Web Audio chimes, and **Timed (`+25 XP`)** & **Legendary (`+40 XP`)** challenge modes.
- **Gamification, Shop, Profile & Preferences (`/leaderboards`, `/quests`, `/shop`, `/profile`, `/settings`)**: Live peer leaderboard, daily XP quests, Streak Freeze (`600` gems, max `2`) & heart refills, dynamic achievement badges, and Duolingo-style Preferences (**Sound effects**, **Animations**, **Motivational messages**, **Listening exercises**, **System / Dark / Light** theme, and **Privacy settings**).

## Tech Stack

- **Frontend:** Next.js 15 (App Router, React 19, TypeScript)
- **Backend:** Python 3.11+ with FastAPI & Pydantic
- **Database:** SQLite (`backend/zuolingo.sqlite3`, auto-created and seeded on startup)

## Run Locally

Run the backend and frontend in separate terminals from the repository root (`Zuolingo/`):

### 1. Backend (FastAPI + SQLite)

```sh
python -m venv .venv
# Windows PowerShell
.venv/Scripts/python -m pip install -r backend/requirements.txt
.venv/Scripts/python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8013
```

On macOS/Linux use `.venv/bin/python`. SQLite tables, Sections 1–8 course content, and seeded leaderboard peers are initialized automatically on startup.

### 2. Frontend (Next.js)

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Next.js proxies `/api/*` requests to `http://127.0.0.1:8013` (configurable via `API_ORIGIN`).

## Architecture Overview

- **Frontend (`frontend/app/`)**:
  - `Entry.tsx`: Landing page (`/`), language selector (`/welcome`), and authentication (`/login`, `/signup` with age step, email/password + confirm password, forgot-password reset, "Coming soon" social OAuth placeholders, and highlighted Sample/Guest Learner access).
  - `WelcomeFlow.tsx`: Interactive Duolingo onboarding (Duo intro animations, survey stages, dynamic proficiency & word-goal bubbles, placement vs. scratch quiz with TTS audio, celebration, score, daily quest, and profile gate).
  - `Dashboard.tsx`: App shell (`/learn`, `/sections`, `/guidebook/<unit>`, `/practice`, `/leaderboards`, `/quests`, `/shop`, `/profile`, `/settings`) with 10 Section 1 units, Sections 2–8, dynamic treasure chests, `JUMP HERE?` nodes, unit Guidebooks with TTS phrases & grammar tips, live leaderboard, achievements/badges, Streak Freeze & heart refills, and Preferences (Sound, Animations, Motivational messages, Listening exercises, System/Dark/Light theme).
  - `Lesson.tsx`: Core lesson player supporting all 5 exercise types (`choice`, `bank`, `pairs`, `blank`, `type`), immediate feedback bars, hearts, Web Speech API TTS + Web Audio chimes, Timed (`+25 XP`) & Legendary (`+40 XP`) countdown modes, and completion/out-of-hearts modals.
  - `i18n.ts` / `i18n-extra.ts` / `guidebooks.ts` / `common.tsx`: 14-language site-wide translation system, guidebook content modules, and shared UI/audio/theme/preference hooks (`Modal`, `ComingSoonModal`, `useAppTheme`, `usePreferences`, `api`).
- **Backend (`backend/`)**:
  - `db.py`: SQLite schema, connection context manager, incremental migrations, seeded Sections 1–8 course content, and seeded leaderboard peers (`Lily`, `Bea`, `Oscar`, `Lin`, `Zari`, `Vikram`).
  - `main.py`: FastAPI REST API for auth (PBKDF2-SHA256 password hashing, HTTP-only device/session cookies, password reset), learner state & badges, lesson start/grading, chests, Streak Freeze, section/unit jumps, and live leaderboard.

## SQLite Schema

| Table | Purpose & Relationships |
| --- | --- |
| `units` | Course units (`id`, `title`, `section` `1`–`8`) |
| `skills` | Ordered skills belonging to a `unit` |
| `lessons` | Two lesson variants per `skill` |
| `exercises` | Lesson exercises (`kind`, `prompt`, `options`, server-side `answer`) |
| `learners` | Profile (`device`, `name`, `email`, `age`, `password_hash`, `goal`, `hearts`, `gems`, `freezes`, `joined`) |
| `sessions` | SHA-256 digest of opaque session token mapped to `learner` |
| `attempts` | Active/completed/failed lesson attempts (`step`, `status`, `mode`, `last_reply`) |
| `completed` | Completed `(learner, lesson)` pairs |
| `activity` | Daily XP earned per `(learner, day)` for streak & leaderboard calculation |
| `legendary` | Mastered Legendary `(learner, skill)` pairs |
| `chests` | Claimed treasure chests per `(learner, unit)` |

## API Endpoints

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/profiles` | Saved learner profiles on the current device |
| `POST` | `/api/profile/{action}` | `signup` (name, email, age, password), `login` (password verified), or `demo` |
| `POST` | `/api/reset-password` | Reset password by username or email |
| `POST` | `/api/logout` | Revoke current session cookie |
| `GET` | `/api/state` | Learner stats, streak, gems, freezes, units, skills, badges, and opened chests |
| `GET` | `/api/leaderboard` | Live XP-ranked leaderboard across seeded peers and active learner |
| `POST` | `/api/start/{skill}` | Start or resume a lesson (`?mode=standard\|timed\|legendary`) |
| `POST` | `/api/answer/{attempt}` | Grade exercise step, update hearts/XP/completion, return feedback |
| `POST` | `/api/refill` | Restore hearts to `5` |
| `POST` | `/api/freeze` | Purchase & equip a Streak Freeze (`-600` gems, max `2`) |
| `POST` | `/api/chest/{unit}` | Claim unlocked unit treasure chest (`+50` gems) |
| `POST` | `/api/goal` | Update daily XP goal (`10`–`100`) |
| `POST` | `/api/jump/{unit}` | Jump ahead to unlock a unit or section (`?section=N`) |

Interactive OpenAPI docs are available at [http://127.0.0.1:8013/docs](http://127.0.0.1:8013/docs).

## Deployment (Render Blueprint)

**Live URL:** [https://zuolingo-web.onrender.com/](https://zuolingo-web.onrender.com/)

The repository includes a [render.yaml](render.yaml) Blueprint defining both services:

1. **`zuolingo-api`**: Python FastAPI + SQLite web service (`rootDir: backend`, `uvicorn main:app --host 0.0.0.0 --port $PORT`, `COOKIE_SECURE=1`).
2. **`zuolingo-web`**: Next.js web service (`rootDir: frontend`, `npm ci && npm run build`, `npm run start -- -p $PORT`), with `API_ORIGIN` automatically wired to `zuolingo-api`.

To deploy on Render:
1. Open [dashboard.render.com](https://dashboard.render.com/) -> **New +** -> **Blueprint**.
2. Connect `neelabh16/Zuolingo-Arcfront` and click **Apply**.
3. *(Optional)* To persist SQLite across restarts on a paid Render Starter plan, mount a Persistent Disk at `/data` on `zuolingo-api` and set `ZUOLINGO_DB=/data/zuolingo.sqlite3`.

## Assumptions & Notes

- **Auth & Sessions:** Profiles are scoped per browser via HTTP-only `zu_device` and `zu_session` cookies; social OAuth buttons (Google, Facebook, Apple) are `"Coming soon"` placeholders.
- **Audio:** Exercise pronunciation uses the browser's Web Speech API (`window.speechSynthesis`) alongside Web Audio API chimes; microphone speech-recognition grading is mocked.
- **Content & Monetization:** Spanish is the active seeded course across Sections 1–8; other course flags and Super Zuolingo subscriptions are placeholders.
- **Timezone:** Streaks use `ZUOLINGO_TZ` (default `UTC`). Set `ZUOLINGO_DB` and `COOKIE_SECURE=1` for production deployments.
