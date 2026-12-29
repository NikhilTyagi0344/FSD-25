# Assignment 2 - RESTful API with CRUD Operations

## Objective
Develop RESTful API endpoints to create, retrieve, update, and delete student records stored in MongoDB using Express and Mongoose, accompanied by an emerald-and-white Student Management Dashboard.

## Tech Stack
- **Backend:** Node.js, Express.js, Mongoose, MongoDB
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **API Tooling:** Postman Collection included (`postman_collection.json`)

## Environment Configuration
- `PORT`: Server port (defaults to `5000`)
- `MONGO_URI`: MongoDB connection string (defaults to `mongodb://127.0.0.1:27017/StudentRestDB`)

## Installation & Execution
```bash
npm install
node server.js
```
Open `http://localhost:5000` to use the Student Management Dashboard.

## REST API Documentation

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| `POST` | `/students` | Create a new student | `201 Created` |
| `GET` | `/students` | Retrieve all students (supports `?q=` search) | `200 OK` |
| `GET` | `/students/:id` | Retrieve student by MongoDB ID | `200 OK` |
| `PUT` | `/students/:id` | Update student by MongoDB ID | `200 OK` |
| `DELETE` | `/students/:id` | Delete student by MongoDB ID | `200 OK` |

### Sample JSON Request (`POST /students` / `PUT /students/:id`)
```json
{
  "name": "Riya Verma",
  "email": "riya.verma@college.edu",
  "rollNumber": "CS2025012",
  "course": "B.Tech CSE"
}
```

### Error Handling
- `400 Bad Request`: Missing fields, schema validation failure, or malformed MongoDB ObjectId.
- `404 Not Found`: Student ID does not exist.
- `409 Conflict`: Duplicate email address or roll number.
