import express from 'express';
import { body, validationResult } from 'express-validator';
import Todo from '../models/Todo.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

const todoValidation = [
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('Title is required and max 100 chars'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description max 500 chars'),
  body('category')
    .optional()
    .isIn(['Urgent', 'Non-Urgent'])
    .withMessage('Invalid category'),
];

router.get('/', authenticate, async (req, res) => {
  try {
    const query = {};
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    if (req.query.completed) {
      query.completed = req.query.completed === 'true';
    }
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }

    const todos = await Todo.find(query)
      .sort({ createdAt: -1 })
      .populate('user', 'username email role');
    res.json(todos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, todoValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, dueDate, category } = req.body;

  try {
    const todo = await Todo.create({
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      category: category || 'Non-Urgent',
      user: req.user._id,
    });
    res.status(201).json(todo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', authenticate, todoValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // allow completed field toggling without validation
  const updates = { ...req.body };

  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (req.user.role !== 'admin' && todo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    Object.assign(todo, updates);
    if (updates.dueDate) {
      todo.dueDate = new Date(updates.dueDate);
    }
    await todo.save();
    res.json(todo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    if (req.user.role !== 'admin' && todo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await todo.deleteOne();
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;


