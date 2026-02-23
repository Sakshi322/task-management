import { Router } from 'express';
import { body } from 'express-validator';
import {
  getTasks, getTask, createTask, updateTask, deleteTask, toggleTask
} from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.get('/:id', getTask);

router.post(
  '/',
  [
    body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required (max 200 chars)'),
    body('description').optional().isLength({ max: 2000 }),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
    body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
  ],
  validateRequest,
  createTask
);

router.patch(
  '/:id',
  [
    body('title').optional().trim().isLength({ min: 1, max: 200 }),
    body('description').optional().isLength({ max: 2000 }),
    body('status').optional().isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
    body('dueDate').optional().isISO8601(),
  ],
  validateRequest,
  updateTask
);

router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTask);

export default router;
