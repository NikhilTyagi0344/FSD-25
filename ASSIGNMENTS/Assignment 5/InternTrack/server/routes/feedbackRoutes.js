import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllFeedback,
  getMyFeedback,
  respondToFeedback,
  submitFeedback,
} from '../controllers/feedbackController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/',
  optionalAuthenticate,
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('subject').trim().isLength({ min: 3 }).withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters.'),
    validateRequest,
  ],
  submitFeedback
);

router.get('/my', authenticate, getMyFeedback);
router.get('/', authenticate, requireRole('admin'), getAllFeedback);
router.patch('/:id', authenticate, requireRole('admin'), respondToFeedback);

export default router;
