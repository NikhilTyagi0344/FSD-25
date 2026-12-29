import { Router } from 'express';
import {
  getSavedOpportunities,
  saveOpportunity,
  unsaveOpportunity,
} from '../controllers/savedController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('student'));

router.get('/', getSavedOpportunities);
router.post('/:opportunityId', saveOpportunity);
router.delete('/:opportunityId', unsaveOpportunity);

export default router;
