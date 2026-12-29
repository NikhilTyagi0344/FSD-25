import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllInterviews,
  getMyInterviews,
  scheduleInterview,
  updateInterview,
} from '../controllers/interviewController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/my', requireRole('student'), getMyInterviews);

router.get('/', requireRole('admin'), getAllInterviews);
router.post(
  '/',
  requireRole('admin'),
  [
    body('applicationId').notEmpty().withMessage('Application is required.'),
    body('scheduledAt').isISO8601().withMessage('Valid date and time are required.'),
    body('mode').isIn(['Online', 'In-Person', 'Phone']).withMessage('Invalid interview mode.'),
    body('meetingLinkOrVenue').trim().notEmpty().withMessage('Meeting link or venue is required.'),
    validateRequest,
  ],
  scheduleInterview
);
router.patch('/:id', requireRole('admin'), updateInterview);

export default router;
