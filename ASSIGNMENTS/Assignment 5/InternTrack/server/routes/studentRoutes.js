import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProfile,
  getRecommendations,
  getStudentDashboard,
  updateProfile,
} from '../controllers/studentController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('student'));

router.get('/dashboard', getStudentDashboard);
router.get('/recommendations', getRecommendations);
router.get('/profile', getProfile);
router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be 2–100 characters.'),
    body('cgpa')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0, max: 10 })
      .withMessage('CGPA must be between 0.0 and 10.0.'),
    body('graduationYear')
      .optional({ values: 'falsy' })
      .isInt({ min: 2024, max: 2032 })
      .withMessage('Graduation year must be between 2024 and 2032.'),
    validateRequest,
  ],
  updateProfile
);

export default router;
