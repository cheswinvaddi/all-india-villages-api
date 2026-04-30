# All India Villages API

A comprehensive, fast, and scalable full-stack web application for exploring demographic data (States, Districts, Villages) across India. Built for a capstone project.

## Project Structure

This is a monorepo setup:

- `apps/api/` - The backend Express.js application (Node.js + Prisma ORM + PostgreSQL)
- `apps/web/` - The frontend Vite + React application
- `etl/` - Python data pipeline scripts for cleaning and loading data from Excel.

## Tech Stack

- **Backend**: Node.js, Express.js, Prisma, PostgreSQL (NeonDB)
- **Frontend**: React.js, Vite, Vanilla CSS (Modern aesthetic)
- **ETL/Data**: Python, Pandas, SQLAlchemy

## Quick Start (Local Setup)

Follow these steps to run the complete project locally.

### 1. Database & ETL (Data Seeding)

Make sure you have your dataset placed at `etl/data/andhra_pradesh.xls`.

```bash
# 1. Navigate to the ETL directory
cd etl

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Run the script to seed your PostgreSQL database
python seed_ap_villages.py
```

### 2. Start the Backend API

```bash
# 1. Navigate to the API directory
cd apps/api

# 2. Install dependencies
npm install

# 3. Start the Express server
node src/server.js
# The API will run on http://localhost:3000
```

### 3. Start the Frontend App

Open a new terminal window:

```bash
# 1. Navigate to the Web directory
cd apps/web

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
# The app will run on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/states` | Get all states |
| GET | `/states/:code/districts` | Get districts for a specific state |
| GET | `/villages` | Get all villages (supports `?page=1&limit=20` and `?districtCode=...`) |
| GET | `/search` | Search villages by name (supports `?q=Kalyan`) |

## Deployment Guide (Vercel)

Both the frontend and backend can be easily deployed using **Vercel**.

1. Create a `vercel.json` in `apps/api` for serverless function configuration.
2. Push your code to a GitHub repository.
3. Import the repository in Vercel:
   - For **API**: Set the Root Directory to `apps/api` and add `DATABASE_URL` to environment variables.
   - For **Web**: Set the Root Directory to `apps/web`. The Build command is `npm run build` and Output Directory is `dist`. Update the `API_URL` in `App.jsx` to point to the deployed backend URL.

---
*Built as an MVP for internship submission.*
