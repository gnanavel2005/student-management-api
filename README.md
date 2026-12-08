# Student Management REST API

A REST API to register, retrieve, update and delete students. Built with **Node.js, Express.js and MySQL**.

## Features
- Register / retrieve / update / delete students (CRUD)
- Search by name, email or course
- Validation (name, email format, 10-digit phone, course, year) and unique email
- Parameterised SQL queries (safe against SQL injection)
- Database and table are created automatically on startup

## Setup
1. Install Node.js and MySQL, and start MySQL.
2. Install and configure:
   ```bash
   npm install
   cp .env.example .env      # Windows: copy .env.example .env
   ```
   Open `.env` and set `DB_PASSWORD` to your MySQL password.
3. Start the server:
   ```bash
   npm run dev
   ```
   You should see `API running on http://localhost:5000`. If the database connection fails, the server prints the reason and stops, so this also verifies the DB connection.

You can also create the database manually with `schema.sql`.

## Endpoints
| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/api/health` | server check | 200 |
| POST | `/api/students` | register a student | 201 |
| GET | `/api/students` | get all students | 200 |
| GET | `/api/students?search=text` | search by name, email, course | 200 |
| GET | `/api/students/:id` | get one student | 200 |
| PUT | `/api/students/:id` | update a student | 200 |
| DELETE | `/api/students/:id` | delete a student | 200 |

Errors: `400` validation failed, `404` student not found, `409` email already registered, `500` server error.

Example body for POST / PUT:
```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "phone": "9876543210",
  "course": "Computer Science",
  "year": "2nd Year"
}
```

## Test with Postman
1. Postman → **Import** → select `Student-API.postman_collection.json`.
2. Keep the server running, then open the collection and click **Run** to run all requests in order.
3. Each request has a test script (status code checks), so you can see pass / fail for every API.

## Database
Table `students`: `id` (auto increment, primary key), `name`, `email` (unique), `phone`, `course`, `year`, `created_at`.
