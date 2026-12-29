import { Router } from 'express';
import { body } from 'express-validator';
import {
  changePassword,
  getCsrfToken,
  getCurrentUser,
  loginAdmin,
  loginStudent,
  logout,
  registerStudent,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/csrf-token', getCsrfToken);

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2–100 characters.'),
    body('email').trim().isEmail().withMessage('Valid college email address is required.'),
    body('rollNumber').trim().isLength({ min: 2, max: 30 }).withMessage('Roll number is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long.'),
    body('cgpa')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0, max: 10 })
      .withMessage('CGPA must be between 0 and 10.'),
    validateRequest,
  ],
  registerStudent
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    validateRequest,
  ],
  loginStudent
);

router.post(
  '/admin/login',
  [
    body('email').trim().isEmail().withMessage('Administrator email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    validateRequest,
  ],
  loginAdmin
);

router.post('/logout', logout);

router.get('/me', authenticate, getCurrentUser);

router.put(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long.'),
    validateRequest,
  ],
  changePassword
);

export default router;
