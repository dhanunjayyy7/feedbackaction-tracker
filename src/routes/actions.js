const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createAction,
  getActions,
  getAction,
  updateAction,
  updateStatus,
  addNote,
  deleteAction
} = require('../controllers/actionController');

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin', 'teamlead'), [
  body('feedback').notEmpty().withMessage('Feedback ID is required'),
  body('title').trim().notEmpty().withMessage('Action title is required'),
  body('assignedTo').optional().isMongoId(),
  body('deadline').optional().isISO8601()
], validate, createAction);

router.get('/', getActions);
router.get('/:id', getAction);

router.put('/:id', authorize('admin', 'teamlead'), [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('assignedTo').optional().isMongoId(),
  body('deadline').optional().isISO8601()
], validate, updateAction);

router.put('/:id/status', [
  body('status').isIn(['open', 'in_progress', 'completed', 'closed']).withMessage('Invalid status'),
  body('outcome').optional().trim()
], validate, updateStatus);

router.post('/:id/notes', [
  body('content').trim().notEmpty().withMessage('Note content is required')
], validate, addNote);

router.delete('/:id', authorize('admin'), deleteAction);

module.exports = router;
