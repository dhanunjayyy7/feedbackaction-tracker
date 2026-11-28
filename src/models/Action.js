const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: 1000
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

const actionSchema = new mongoose.Schema({
  feedback: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Feedback',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Action title is required'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 2000
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'closed'],
    default: 'open'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deadline: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  outcome: {
    type: String,
    maxlength: 1000
  },
  notes: [noteSchema]
}, { timestamps: true });

actionSchema.index({ status: 1 });
actionSchema.index({ assignedTo: 1 });
actionSchema.index({ feedback: 1 });
actionSchema.index({ completedAt: 1 });

module.exports = mongoose.model('Action', actionSchema);
