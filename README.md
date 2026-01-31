# HRMS Lite

A lightweight Human Resource Management System with a professional, creative UI. Admin can manage employee records and track daily attendance.

## Tech Stack

| Layer     | Technology                |
|-----------|---------------------------|
| Frontend  | React 18, Vite, React Router, CSS |
| Backend   | Python, FastAPI           |
| Database  | MySQL                     |

---

## How to Run Locally

### 1. MySQL Setup

1. Install [MySQL](https://dev.mysql.com/downloads/installer/) (or use MySQL in Docker).
2. Create a database:
   ```sql
   CREATE DATABASE hrms_lite;
   ```
3. Create `backend/.env` from the example:
   ```bash
   cd hrms-lite/backend
   copy .env.example .env   # Windows
   # cp .env.example .env  # Mac/Linux
   ```
4. Edit `backend/.env` and set your MySQL credentials:
   ```
   MYSQL_USER=root
   MYSQL_PASSWORD=your_mysql_password
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DATABASE=hrms_lite
   ```

### 2. Backend (FastAPI)

```bash
cd hrms-lite/backend
python -m venv venv

# Activate venv:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

Backend: http://localhost:5000  
API docs: http://localhost:5000/docs

### 3. Frontend (React)

In a new terminal:

```bash
cd hrms-lite/frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

> **Important:** `frontend/.env` must use the same port as your backend (e.g. `http://localhost:5000/api`). Restart the frontend after changing `.env`.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **"Unknown column 'updated_at'"** | Restart the backend. It auto-adds the column on startup. |
| **"Unknown column 'attendance.date'"** | Restart the backend. It auto-adds missing attendance columns. |
| **CORS / Failed to fetch** | Ensure `frontend/.env` has `VITE_API_URL` pointing to your backend (e.g. `http://localhost:5000/api`). |
| **ECONNREFUSED** | Start the backend first: `python -m uvicorn main:app --port 5000` |
| **uvicorn not found** | Use `python -m uvicorn main:app --reload --port 5000` (with venv activated) |

---

## How to Test

### Manual Testing

1. **Employees**
   - Add an employee (Employee ID, Full Name, Email, Department).
   - Check the employee appears in the list.
   - Try duplicate Employee ID or Email → should show validation error.
   - Delete an employee.
   - Add another and verify empty state when list is empty.

2. **Attendance**
   - Mark attendance for an employee (date, Present/Absent).
   - View attendance records.
   - Use date filters (From/To).
   - Filter by employee.
   - Try marking attendance twice for same employee+date → should show error.

3. **Dashboard**
   - Verify total employees and attendance records.
   - Check "Present days per employee" table.

### API Testing (Swagger)

1. Open http://localhost:5000/docs
2. Test endpoints:
   - `GET /api/employees/` – list employees
   - `POST /api/employees/` – create employee
   - `DELETE /api/employees/{id}/` – delete employee
   - `GET /api/attendance/` – list attendance
   - `POST /api/attendance/` – mark attendance

---

## How to Deploy

> **First:** Push your code to GitHub. All platforms (Render, Vercel, Railway) connect to your repo.
> See [DEPLOYMENT.md](DEPLOYMENT.md) for a step-by-step guide using Railway + Render + Vercel.

### Backend (Render / Railway)

1. Ensure code is pushed to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) or [Railway](https://railway.app).
3. Connect the backend repo.
4. **Build command:** (leave empty or `pip install -r requirements.txt`)
5. **Start command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `MYSQL_USER`
   - `MYSQL_PASSWORD`
   - `MYSQL_HOST` (from [Railway MySQL](https://railway.app) or PlanetScale)
   - `MYSQL_PORT` (usually 3306)
   - `MYSQL_DATABASE`
7. Deploy. Note the backend URL (e.g. `https://your-app.onrender.com`).

### Database (Production)

- Use [Railway MySQL](https://railway.app) (free tier) – New Project → Add MySQL
- Or [PlanetScale](https://planetscale.com), [AWS RDS](https://aws.amazon.com/rds/)
- Copy connection details and set env vars in the backend.

### Frontend (Vercel / Netlify)

1. Create a new project on [Vercel](https://vercel.com) or [Netlify](https://netlify.com).
2. Connect the frontend repo (or the full repo with `frontend` as root).
3. **Build settings:**
   - **Root directory:** `frontend` (if repo root is project root)
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = your backend URL + `/api`  
     e.g. `https://your-app.onrender.com/api`
5. Deploy.

### CORS

Ensure the backend allows the frontend origin. In `main.py`, update:

```python
allow_origins=["https://your-frontend.vercel.app", "http://localhost:5173"]
```

---

## Project Overview

### Features

- **Employee Management:** Add, list, delete employees (Employee ID, Full Name, Email, Department)
- **Attendance:** Mark attendance (Date, Present/Absent), view records
- **Dashboard:** Total counts, present days per employee
- **Filters:** Filter attendance by date range and employee

### API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/employees/             | List employees           |
| POST   | /api/employees/             | Create employee          |
| DELETE | /api/employees/{id}/        | Delete employee          |
| GET    | /api/attendance/            | List attendance          |
| POST   | /api/attendance/            | Mark attendance          |
| GET    | /api/attendance/summary/    | Present days per employee |

### Assumptions & Limitations

- Single admin user (no auth)
- Leave and payroll out of scope
- MySQL used for production

---

## Project Structure

```
hrms-lite/
├── backend/
│   ├── main.py          # FastAPI app & routes
│   ├── database.py      # MySQL connection
│   ├── models.py        # SQLAlchemy models
│   ├── schemas.py       # Pydantic schemas
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/       # Dashboard, Employees, Attendance
│   │   ├── components/
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```
