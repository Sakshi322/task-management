import { Response } from 'express';
import { PrismaClient } from '@prisma/client';

type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export async function getTasks(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.userId!;
  const {
    page = '1',
    limit = '10',
    status,
    search,
    priority,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query as Record<string, string>;

  const pageNum = Math.max(1, parseInt(page));
  const pageSize = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * pageSize;

  const where: Record<string, unknown> = { userId };

  const STATUS_VALUES: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
const PRIORITY_VALUES: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

if (status && STATUS_VALUES.includes(status as TaskStatus)) {
  where.status = status;
}
if (priority && PRIORITY_VALUES.includes(priority as Priority)) {
  where.priority = priority;
}
  if (search) {
    where.title = { contains: search, mode: 'insensitive' };
  }

  const validSortFields = ['createdAt', 'updatedAt', 'title', 'dueDate', 'priority'];
  const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 'asc' : 'desc';

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: { [sortField]: sortOrder },
      skip,
      take: pageSize,
    }),
    prisma.task.count({ where }),
  ]);

  res.json({
    tasks,
    pagination: {
      page: pageNum,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      hasNext: pageNum < Math.ceil(total / pageSize),
      hasPrev: pageNum > 1,
    },
  });
}

export async function getTask(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const task = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(task);
}

export async function createTask(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, priority, dueDate } = req.body;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : null,
      userId: req.userId!,
    },
  });

  res.status(201).json(task);
}

export async function updateTask(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const existing = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const { title, description, status, priority, dueDate } = req.body;

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
    },
  });

  res.json(task);
}

export async function deleteTask(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const existing = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  await prisma.task.delete({ where: { id } });
  res.json({ message: 'Task deleted successfully' });
}

export async function toggleTask(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const existing = await prisma.task.findFirst({ where: { id, userId: req.userId! } });
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const newStatus = existing.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';

  const task = await prisma.task.update({
    where: { id },
    data: { status: newStatus },
  });

  res.json(task);
}
