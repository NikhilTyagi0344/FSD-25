import { Router } from 'express';
import { body } from 'express-validator';
import {
  broadcastNotification,
  exportApplicationsCsv,
  getActivityLogs,
  getAdminApplications,
  getAdminDashboard,
  getAdminStudents,
  getPlacementAnalytics,
  toggleStudentStatus,
  updateApplicationStatus,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/students', getAdminStudents);
router.patch('/students/:id/status', toggleStudentStatus);
router.get('/applications', getAdminApplications);
router.patch(
  '/applications/:id/status',
  [body('status').notEmpty().withMessage('Target status is required.'), validateRequest],
  updateApplicationStatus
);
router.get('/analytics', getPlacementAnalytics);
router.get('/export/applications.csv', exportApplicationsCsv);
router.post(
  '/notifications/broadcast',
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Title is required.'),
    body('message').trim().isLength({ min: 5, max: 500 }).withMessage('Message is required.'),
    validateRequest,
  ],
  broadcastNotification
);
router.get('/activity-logs', getActivityLogs);

export default router;
