const Feedback = require('../models/Feedback');

exports.createFeedback = async (req, res, next) => {
  try {
    const { title, description, category, priority, tags } = req.body;
    const feedback = await Feedback.create({
      title, description, category, priority, tags,
      submittedBy: req.user._id
    });
    res.status(201).json({ feedback });
  } catch (err) {
    next(err);
  }
};

exports.getFeedbacks = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (req.user.role === 'member') {
      filter.submittedBy = req.user._id;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [feedbacks, total] = await Promise.all([
      Feedback.find(filter)
        .populate('submittedBy', 'name email')
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Feedback.countDocuments(filter)
    ]);

    res.json({
      feedbacks,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('submittedBy', 'name email')
      .populate('reviewedBy', 'name email');
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ feedback });
  } catch (err) {
    next(err);
  }
};

exports.updateFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    if (req.user.role === 'member' && feedback.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this feedback' });
    }

    if (feedback.status !== 'new' && req.user.role === 'member') {
      return res.status(400).json({ message: 'Cannot edit feedback after review' });
    }

    const { title, description, category, priority, tags } = req.body;
    Object.assign(feedback, {
      ...(title && { title }),
      ...(description && { description }),
      ...(category && { category }),
      ...(priority && { priority }),
      ...(tags && { tags })
    });

    await feedback.save();
    res.json({ feedback });
  } catch (err) {
    next(err);
  }
};

exports.deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ message: 'Feedback deleted' });
  } catch (err) {
    next(err);
  }
};

exports.reviewFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    feedback.status = req.body.status;
    feedback.reviewedBy = req.user._id;
    if (req.body.reviewNote) feedback.reviewNote = req.body.reviewNote;

    await feedback.save();
    await feedback.populate('submittedBy', 'name email');
    await feedback.populate('reviewedBy', 'name email');
    res.json({ feedback });
  } catch (err) {
    next(err);
  }
};
