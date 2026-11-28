const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  completionOverTime,
  feedbackByCategory,
  actionsByAssignee,
  feedbackTrend
} = require('../controllers/analyticsController');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'teamlead'));

router.get('/completion-over-time', completionOverTime);
router.get('/feedback-by-category', feedbackByCategory);
router.get('/actions-by-assignee', actionsByAssignee);
router.get('/feedback-trend', feedbackTrend);

module.exports = router;
