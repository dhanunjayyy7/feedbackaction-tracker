const Action = require('../models/Action');
const Feedback = require('../models/Feedback');

exports.createAction = async (req, res, next) => {
  try {
    const { feedback: feedbackId, title, description, assignedTo, deadline } = req.body;

    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    if (feedback.status !== 'accepted') {
      return res.status(400).json({ message: 'Feedback must be accepted before creating an action' });
    }

    const action = await Action.create({
      feedback: feedbackId,
      title,
      description,
      assignedTo,
      deadline,
      createdBy: req.user._id
    });

    feedback.status = 'converted';
    await feedback.save();

    await action.populate('assignedTo', 'name email');
    await action.populate('createdBy', 'name email');
    await action.populate('feedback', 'title category');

    res.status(201).json({ action });
  } catch (err) {
    next(err);
  }
};

exports.getActions = async (req, res, next) => {
  try {
    const { status, assignedTo, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (req.user.role === 'member') {
      filter.assignedTo = req.user._id;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [actions, total] = await Promise.all([
      Action.find(filter)
        .populate('feedback', 'title category priority')
        .populate('assignedTo', 'name email')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Action.countDocuments(filter)
    ]);

    res.json({
      actions,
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

exports.getAction = async (req, res, next) => {
  try {
    const action = await Action.findById(req.params.id)
      .populate('feedback', 'title description category priority')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('notes.addedBy', 'name email');
    if (!action) return res.status(404).json({ message: 'Action not found' });
    res.json({ action });
  } catch (err) {
    next(err);
  }
};

exports.updateAction = async (req, res, next) => {
  try {
    const { title, description, assignedTo, deadline } = req.body;
    const action = await Action.findByIdAndUpdate(
      req.params.id,
      { title, description, assignedTo, deadline },
      { new: true, runValidators: true }
    )
      .populate('feedback', 'title category')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!action) return res.status(404).json({ message: 'Action not found' });
    res.json({ action });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const action = await Action.findById(req.params.id);
    if (!action) return res.status(404).json({ message: 'Action not found' });

    const allowed = {
      open: ['in_progress'],
      in_progress: ['completed', 'open'],
      completed: ['closed', 'in_progress'],
      closed: []
    };

    if (!allowed[action.status].includes(req.body.status)) {
      return res.status(400).json({
        message: `Cannot transition from '${action.status}' to '${req.body.status}'`
      });
    }

    action.status = req.body.status;
    if (req.body.status === 'completed') {
      action.completedAt = new Date();
    }
    if (req.body.outcome) {
      action.outcome = req.body.outcome;
    }

    await action.save();
    await action.populate('assignedTo', 'name email');
    await action.populate('createdBy', 'name email');
    await action.populate('feedback', 'title category');
    await action.populate('notes.addedBy', 'name email');
    res.json({ action });
  } catch (err) {
    next(err);
  }
};

exports.addNote = async (req, res, next) => {
  try {
    const action = await Action.findById(req.params.id);
    if (!action) return res.status(404).json({ message: 'Action not found' });

    action.notes.push({ content: req.body.content, addedBy: req.user._id });
    await action.save();
    await action.populate('notes.addedBy', 'name email');
    res.status(201).json({ notes: action.notes });
  } catch (err) {
    next(err);
  }
};

exports.deleteAction = async (req, res, next) => {
  try {
    const action = await Action.findByIdAndDelete(req.params.id);
    if (!action) return res.status(404).json({ message: 'Action not found' });
    res.json({ message: 'Action deleted' });
  } catch (err) {
    next(err);
  }
};
