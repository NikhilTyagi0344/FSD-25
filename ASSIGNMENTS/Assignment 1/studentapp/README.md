# Assignment 1 - Student Registration Form

## Objective
Create a responsive web registration form that accepts student details (Student Name, Email Address, and Roll Number), validates inputs, prevents duplicate registrations, and stores records persistently in MongoDB using Express and Mongoose.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/StudentDB`) with Mongoose

## Folder Structure
```text
studentapp/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation & Execution
Ensure MongoDB is running locally on port `27017`, then run:

```bash
npm install
node server.js
```

Open `http://localhost:5000` in your browser.

## API Endpoint
### `POST /add-student`
Request body (`application/json`):
```json
{
  "name": "Aarav Sharma",
  "email": "aarav.sharma@college.edu",
  "rollNumber": "CS2025001"
}
```

- **201 Created:** Student saved to `StudentDB`.
- **400 Bad Request:** Missing or invalid fields.
- **409 Conflict:** Duplicate email or roll number.
