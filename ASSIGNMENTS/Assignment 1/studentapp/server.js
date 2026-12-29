const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/StudentDB';

// Parse JSON and URL-encoded request bodies from the registration form
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static HTML, CSS, and client-side JavaScript from ./public
app.use(express.static(path.join(__dirname, 'public')));

// Define the Student schema with strict field validation and unique indexes
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required.'],
      trim: true,
      minlength: [2, 'Student name must be at least 2 characters long.'],
      maxlength: [100, 'Student name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address.'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required.'],
      trim: true,
      uppercase: true,
      unique: true,
      minlength: [2, 'Roll number must be at least 2 characters long.'],
      maxlength: [30, 'Roll number cannot exceed 30 characters.'],
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

// POST /add-student — validate inputs, prevent duplicates, and store in MongoDB
app.post('/add-student', async (req, res, next) => {
  try {
    const rawName = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawRollNumber =
      typeof req.body.rollNumber === 'string' ? req.body.rollNumber.trim().toUpperCase() : '';

    // Check required fields explicitly before database operations
    if (!rawName || !rawEmail || !rawRollNumber) {
      return res.status(400).json({
        success: false,
        message: 'All fields (Student Name, Email Address, and Roll Number) are required.',
      });
    }

    // Check duplicate email or roll number proactively for clear feedback
    const existingByEmail = await Student.findOne({ email: rawEmail }).lean();
    if (existingByEmail) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email address is already registered.',
        field: 'email',
      });
    }

    const existingByRoll = await Student.findOne({ rollNumber: rawRollNumber }).lean();
    if (existingByRoll) {
      return res.status(409).json({
        success: false,
        message: 'A student with this roll number is already registered.',
        field: 'rollNumber',
      });
    }

    const createdStudent = await Student.create({
      name: rawName,
      email: rawEmail,
      rollNumber: rawRollNumber,
    });

    return res.status(201).json({
      success: true,
      message: `Registration confirmed! ${createdStudent.name} (${createdStudent.rollNumber}) has been saved to StudentDB.`,
      student: {
        id: createdStudent._id,
        name: createdStudent.name,
        email: createdStudent.email,
        rollNumber: createdStudent.rollNumber,
        createdAt: createdStudent.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// GET /students-count — lightweight endpoint used by the UI to verify DB persistence
app.get('/students-count', async (_req, res, next) => {
  try {
    const count = await Student.countDocuments();
    return res.status(200).json({ success: true, count });
  } catch (error) {
    return next(error);
  }
});

// Centralized error handler for Mongoose validation, duplicate keys, and server errors
app.use((err, _req, res, _next) => {
  if (err && err.code === 11000) {
    const duplicateField = err.keyPattern && err.keyPattern.email ? 'email' : 'roll number';
    return res.status(409).json({
      success: false,
      message: `Duplicate record detected: this ${duplicateField} is already registered.`,
    });
  }

  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' '),
    });
  }

  console.error('Server error:', err);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.',
  });
});

// Connect to MongoDB, ensure indexes are built, and start the Express server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    await Student.syncIndexes();
    console.log(`Connected to MongoDB at ${MONGO_URI}`);

    app.listen(PORT, () => {
      console.log(`Student Registration server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();
