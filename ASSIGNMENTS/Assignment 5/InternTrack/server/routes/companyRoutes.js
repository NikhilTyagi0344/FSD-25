import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCompany,
  deleteCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
} from '../controllers/companyController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, getCompanies);
router.get('/:id', getCompanyById);

router.post(
  '/',
  authenticate,
  requireRole('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Company name is required.'),
    body('industry').trim().notEmpty().withMessage('Industry is required.'),
    body('location').trim().notEmpty().withMessage('Location is required.'),
    body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters.'),
    validateRequest,
  ],
  createCompany
);

router.put('/:id', authenticate, requireRole('admin'), updateCompany);
router.delete('/:id', authenticate, requireRole('admin'), deleteCompany);

export default router;
