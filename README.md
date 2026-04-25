# 🔭 SPECTRA
### Exoplanetary Biosignature Spectral Analysis Registry

**SPECTRA** is a production-grade repository for managing, analyzing, and visualizing exoplanetary atmospheric data. Built for astrophysicists and mission control teams, it provides a centralized platform to log spectral observations, track potential biosignatures, and generate analytical reports on distant worlds.

---

## 🚀 Features

- **Mission Dashboard**: Real-time overview of total observations, priority alerts, and top biosignature candidates.
- **Spectral Registry**: Full CRUD management of exoplanet data with advanced filtering, sorting, and search capabilities.
- **Analytical Reports**: High-impact visualizations using Recharts (Radar, Bar, and Pie charts) for telescope coverage and data quality distribution.
- **Bio-Score Engine**: Automated biosignature characterization with visual confidence indicators.
- **Space-Themed UI**: A premium, dark-mode "Nova" design system featuring glassmorphism, responsive layouts, and subtle micro-animations.

## 🛠️ Technology Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router & Turbopack)
- **Database**: [Prisma](https://www.prisma.io/) (ORM with SQLite default, easily switchable to PostgreSQL/SQL Server)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom space-theming
- **Validation**: [Zod](https://zod.dev/) + [React Hook Form](https://react-hook-form.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 📦 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/your-username/spectra.git
cd spectra
npm install
```

### 2. Environment Setup
Create a `.env` file from the example:
```bash
cp .env.example .env
```

### 3. Database Initialization
Synchronize your schema and generate the Prisma Client:
```bash
npx prisma db push
npx prisma generate
```

### 4. Run Development Server
```bash
npm run dev
```
Navigate to `http://localhost:3000` to access the registry.

---

## ⚡ One-Click Sample Data
New to the registry? Click the **"⚡ Load Sample Data"** button on the dashboard to instantly populate your local database with high-confidence exoplanet observations (e.g., Kepler-452b, TRAPPIST-1e).

## 🔭 Project Architecture
```text
src/
├── app/              # Next.js App Router (Pages & API)
├── components/       # Reusable UI components & Layouts
├── lib/              # Utils, Prisma Singleton, Validations, Mock Data
└── prisma/           # Database Schema & Migrations
```

---

## 🌌 License
Distributed under the MIT License. See `LICENSE` for more information.

## ✍️ Author
Built by Antigravity — Powered by Next.js & Prisma.
