import { Router } from 'express';
import { body } from 'express-validator';
import {
  getApplicationById,
  getMyApplications,
  submitApplication,
  withdrawApplication,
} from '../controllers/applicationController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRole('student'),
  [
    body('opportunityId').notEmpty().withMessage('Opportunity ID is required.'),
    body('coverLetter')
      .optional()
      .isLength({ max: 3000 })
      .withMessage('Cover letter cannot exceed 3000 characters.'),
    validateRequest,
  ],
  submitApplication
);

router.get('/my', requireRole('student'), getMyApplications);
router.get('/:id', getApplicationById);
router.patch('/:id/withdraw', requireRole('student'), withdrawApplication);

export default router;
