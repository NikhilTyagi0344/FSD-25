import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOpportunity,
  deleteOpportunity,
  getOpportunities,
  getOpportunityById,
  getPlatformStats,
  getSearchSuggestions,
  updateOpportunity,
} from '../controllers/opportunityController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/stats', getPlatformStats);
router.get('/suggestions', getSearchSuggestions);
router.get('/', optionalAuthenticate, getOpportunities);
router.get('/:id', optionalAuthenticate, getOpportunityById);

router.post(
  '/',
  authenticate,
  requireRole('admin'),
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Job title is required.'),
    body('company').notEmpty().withMessage('Company is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
    body('description').trim().isLength({ min: 15 }).withMessage('Description must be at least 15 characters.'),
    body('location').trim().notEmpty().withMessage('Location is required.'),
    body('workMode').isIn(['Remote', 'On-site', 'Hybrid']).withMessage('Invalid work mode.'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required.'),
    validateRequest,
  ],
  createOpportunity
);

router.put('/:id', authenticate, requireRole('admin'), updateOpportunity);
router.delete('/:id', authenticate, requireRole('admin'), deleteOpportunity);

export default router;
