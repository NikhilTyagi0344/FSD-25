const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/StudentRestDB';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Mongoose schema for Student CRUD records
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required.'],
      trim: true,
      minlength: [2, 'Student name must be at least 2 characters.'],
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
      minlength: [2, 'Roll number must be at least 2 characters.'],
      maxlength: [30, 'Roll number cannot exceed 30 characters.'],
    },
    course: {
      type: String,
      required: [true, 'Course is required.'],
      trim: true,
      minlength: [2, 'Course name must be at least 2 characters.'],
      maxlength: [80, 'Course name cannot exceed 80 characters.'],
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

// Helper to normalize and validate incoming student payloads
function normalizeStudentPayload(body) {
  return {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
    rollNumber: typeof body.rollNumber === 'string' ? body.rollNumber.trim().toUpperCase() : '',
    course: typeof body.course === 'string' ? body.course.trim() : '',
  };
}

// POST /students — create a new student record
app.post('/students', async (req, res, next) => {
  try {
    const payload = normalizeStudentPayload(req.body);
    if (!payload.name || !payload.email || !payload.rollNumber || !payload.course) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, rollNumber, and course are all required.',
      });
    }

    const existingDuplicate = await Student.findOne({
      $or: [{ email: payload.email }, { rollNumber: payload.rollNumber }],
    }).lean();

    if (existingDuplicate) {
      const conflictField =
        existingDuplicate.email === payload.email ? 'email address' : 'roll number';
      return res.status(409).json({
        success: false,
        message: `A student with this ${conflictField} already exists.`,
      });
    }

    const student = await Student.create(payload);
    return res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /students — retrieve all students (with optional search query ?q=...)
app.get('/students', async (req, res, next) => {
  try {
    const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const filter = searchQuery
      ? {
          $or: [
            { name: { $regex: searchQuery, $options: 'i' } },
            { email: { $regex: searchQuery, $options: 'i' } },
            { rollNumber: { $regex: searchQuery, $options: 'i' } },
            { course: { $regex: searchQuery, $options: 'i' } },
          ],
        }
      : {};

    const students = await Student.find(filter).sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /students/:id — retrieve a single student by MongoDB ObjectId
app.get('/students/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const student = await Student.findById(id).lean();
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return next(error);
  }
});

// PUT /students/:id — update an existing student record
app.put('/students/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const payload = normalizeStudentPayload(req.body);
    if (!payload.name || !payload.email || !payload.rollNumber || !payload.course) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, rollNumber, and course are all required.',
      });
    }

    // Ensure updates do not collide with another student's unique email or rollNumber
    const duplicate = await Student.findOne({
      _id: { $ne: id },
      $or: [{ email: payload.email }, { rollNumber: payload.rollNumber }],
    }).lean();

    if (duplicate) {
      const conflictField =
        duplicate.email === payload.email ? 'email address' : 'roll number';
      return res.status(409).json({
        success: false,
        message: `Another student already uses this ${conflictField}.`,
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /students/:id — remove a student record permanently
app.delete('/students/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id).lean();
    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: deletedStudent,
    });
  } catch (error) {
    return next(error);
  }
});

// Fallback for unknown JSON endpoints
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Centralized error-handling middleware
app.use((err, _req, res, _next) => {
  if (err && err.code === 11000) {
    const field = err.keyPattern && err.keyPattern.email ? 'email address' : 'roll number';
    return res.status(409).json({
      success: false,
      message: `Duplicate ${field}: a record with this value already exists.`,
    });
  }

  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((entry) => entry.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' '),
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier supplied.',
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    await Student.syncIndexes();
    console.log(`Connected to MongoDB at ${MONGO_URI}`);

    app.listen(PORT, () => {
      console.log(`Student REST API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database startup error:', error.message);
    process.exit(1);
  }
}

startServer();
