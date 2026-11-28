const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createFeedback,
  getFeedbacks,
  getFeedback,
  updateFeedback,
  deleteFeedback,
  reviewFeedback
} = require('../controllers/feedbackController');

const router = express.Router();

router.use(protect);

router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').optional().isIn(['bug', 'feature', 'improvement', 'general']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], validate, createFeedback);

router.get('/', getFeedbacks);
router.get('/:id', getFeedback);

router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('category').optional().isIn(['bug', 'feature', 'improvement', 'general']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], validate, updateFeedback);

router.delete('/:id', authorize('admin', 'teamlead'), deleteFeedback);

router.put('/:id/review', authorize('admin', 'teamlead'), [
  body('status').isIn(['reviewed', 'accepted', 'rejected']).withMessage('Invalid review status'),
  body('reviewNote').optional().trim()
], validate, reviewFeedback);

module.exports = router;
