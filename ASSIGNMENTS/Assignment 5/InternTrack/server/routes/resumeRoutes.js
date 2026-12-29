import { Router } from 'express';
import {
  deleteResume,
  listMyResumes,
  replaceResume,
  setDefaultResume,
  streamResumeFile,
  uploadResume,
} from '../controllers/resumeController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { resumeUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('student'), listMyResumes);
router.post('/', requireRole('student'), resumeUpload.single('resume'), uploadResume);
router.patch('/:fileId/default', requireRole('student'), setDefaultResume);
router.put('/:fileId', requireRole('student'), resumeUpload.single('resume'), replaceResume);
router.delete('/:fileId', requireRole('student'), deleteResume);

// Protected streaming endpoint (only owner student or admin reviewing application)
router.get('/:fileId', streamResumeFile);

export default router;
