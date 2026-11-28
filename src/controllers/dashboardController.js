const Feedback = require('../models/Feedback');
const Action = require('../models/Action');

exports.getSummary = async (req, res, next) => {
  try {
    const [
      totalFeedback,
      feedbackByStatus,
      totalActions,
      actionsByStatus,
      overdueActions,
      recentFeedback,
      recentActions
    ] = await Promise.all([
      Feedback.countDocuments(),
      Feedback.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Action.countDocuments(),
      Action.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Action.countDocuments({
        deadline: { $lt: new Date() },
        status: { $in: ['open', 'in_progress'] }
      }),
      Feedback.find()
        .populate('submittedBy', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Action.find()
        .populate('assignedTo', 'name')
        .populate('feedback', 'title')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const completedActions = actionsByStatus.find(s => s._id === 'completed')?.count || 0;
    const closedActions = actionsByStatus.find(s => s._id === 'closed')?.count || 0;
    const completionRate = totalActions > 0
      ? Math.round(((completedActions + closedActions) / totalActions) * 100)
      : 0;

    res.json({
      totalFeedback,
      feedbackByStatus: Object.fromEntries(feedbackByStatus.map(s => [s._id, s.count])),
      totalActions,
      actionsByStatus: Object.fromEntries(actionsByStatus.map(s => [s._id, s.count])),
      overdueActions,
      completionRate,
      recentFeedback,
      recentActions
    });
  } catch (err) {
    next(err);
  }
};
