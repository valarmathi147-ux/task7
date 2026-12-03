# Backend Integration Tasks – Corrected Project

This project demonstrates a React frontend connected to an Express + MongoDB backend.

## What was corrected

1. **Backend startup / data-fetch debugging:** The Express server now starts and exposes `/api/health` even when MongoDB is unavailable. Previously, the server waited for MongoDB before opening port 5000, so the frontend proxy could report a connection failure without a useful API response. The corrected server reports the database state and retries the MongoDB connection every five seconds.
2. **Fetch user names only:** `GET /api/users` returns only `{ users: [{ name: "Arun" }] }`. The MongoDB query excludes `_id` and all other fields.
3. **Admin form:** The React form sends `POST /api/admins`. The backend validates and saves the name, email, and role in MongoDB. The frontend then fetches `GET /api/admins` and displays the saved records. A separate refresh button is also provided.

## Requirements
- Node.js LTS and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Configure and start MongoDB

For local MongoDB, start the MongoDB service. The default database URI is:

```text
mongodb://127.0.0.1:27017/daily_tasks
```

If you use MongoDB Atlas, replace the URI with your Atlas connection string.

## 2. Start the backend

Open a terminal in the `backend` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and update `MONGODB_URI` if needed. Then run:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

Wait until the health check shows `"database": "connected"` before testing data endpoints. If it shows disconnected, the backend is running but MongoDB is not available or the URI is incorrect.

## 3. Start the frontend

Open a second terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 4. Test the requirements

- Open the frontend. Assigned tasks are fetched automatically and displayed in the **Assigned tasks** section. Click **Fetch assigned tasks** to refresh. Click **Delete task** and confirm to remove a task from MongoDB and the page.

- Click **Fetch user names**. Only user names should appear.
- Enter an admin name, email, and role, then click **Submit admin details**.
- The saved record should appear in **Submitted admin details**.
- Click **Fetch submitted details** to retrieve the saved records again from MongoDB.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend and MongoDB status |
| GET | `/api/users` | Fetch user names only |
| POST | `/api/admins` | Validate and save admin details |
| GET | `/api/admins` | Fetch saved admin details |

## Why data fetching may fail

- **Backend is not running:** Start it with `npm run dev` inside `backend`.
- **MongoDB is disconnected:** Start MongoDB or correct `MONGODB_URI` in `backend/.env`. The API returns HTTP 503 with a clear message until the database is connected.
- **Wrong API path / proxy:** The frontend calls `/api/...`; Vite forwards these requests to `http://localhost:5000` using `frontend/vite.config.js`.
- **Invalid admin form:** Name, email, and role are required; email must be a valid email address.

Do not store real sensitive information in this learning project without adding authentication, authorization, and production security controls.

## Assigned task fetch and delete feature

The frontend automatically calls `GET /api/tasks/assigned` when the page opens. The API reads assigned task records from MongoDB and returns them as `{ tasks: [...] }`. Each task card displays its title, description, assignee, and status. The **Delete task** button asks for confirmation, calls `DELETE /api/tasks/:id`, and removes the deleted task from the frontend after the backend confirms success.

When the database is empty, the backend inserts one sample assigned task for **Arun** so the feature can be tested immediately. You can also filter tasks by assignee using `GET /api/tasks/assigned?user=Arun`.

### Task API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks/assigned` | Fetch all assigned tasks |
| GET | `/api/tasks/assigned?user=Arun` | Fetch tasks assigned to Arun |
| DELETE | `/api/tasks/:id` | Delete a task by its MongoDB ID |

The task model contains `title`, `description`, `assignedTo`, `status`, and optional `dueDate` fields. Deletion is permanent in the MongoDB collection.


## Update assigned task status

The backend now supports `PATCH /api/tasks/:id/status`. Send a JSON body such as:

```json
{ "status": "In Progress" }
```

Allowed new statuses are `Pending`, `In Progress`, and `Finished`. The existing value `Completed` is also accepted so older task records remain valid. The frontend task list includes a status dropdown that calls this endpoint and refreshes the displayed task.

Example request (replace the ID with a real MongoDB task `_id`):

```http
PATCH http://localhost:5000/api/tasks/REPLACE_WITH_TASK_ID/status
Content-Type: application/json

{ "status": "Finished" }
```

## Profile name update API

This project currently has no login, password, session, or JWT authentication. Therefore it cannot safely identify a `me` user, and this package does not add a fake or insecure `PATCH /api/users/me/name` endpoint. That endpoint should be integrated after a real authentication/login flow exists, so the API can securely identify the logged-in user.
