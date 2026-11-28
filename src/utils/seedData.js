const User = require('../models/User');
const Feedback = require('../models/Feedback');
const Action = require('../models/Action');

// Populates the database with demo data. Assumes a mongoose connection is already open.
// Clears existing data first so it is safe to re-run.
async function seedDatabase() {
  await User.deleteMany({});
  await Feedback.deleteMany({});
  await Action.deleteMany({});

  const users = await User.create([
    { name: 'Admin User', email: 'admin@feedbackaction.com', password: 'admin123', role: 'admin', department: 'Management' },
    { name: 'Sarah Chen', email: 'sarah@feedbackaction.com', password: 'password123', role: 'teamlead', department: 'Engineering' },
    { name: 'Mike Johnson', email: 'mike@feedbackaction.com', password: 'password123', role: 'teamlead', department: 'Product' },
    { name: 'Emily Davis', email: 'emily@feedbackaction.com', password: 'password123', role: 'member', department: 'Engineering' },
    { name: 'Alex Rivera', email: 'alex@feedbackaction.com', password: 'password123', role: 'member', department: 'Design' },
    { name: 'Priya Sharma', email: 'priya@feedbackaction.com', password: 'password123', role: 'member', department: 'Product' }
  ]);

  const [, sarah, mike, emily, alex, priya] = users;

  const now = new Date();
  const monthsAgo = (m) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - m);
    return d;
  };

  const feedbacks = await Feedback.create([
    { title: 'Improve onboarding flow', description: 'New users struggle with the initial setup. We need a guided wizard with tooltips.', category: 'improvement', priority: 'high', status: 'converted', submittedBy: emily._id, reviewedBy: sarah._id, reviewNote: 'Great idea, prioritizing this.', createdAt: monthsAgo(5) },
    { title: 'Dark mode support', description: 'Many users request dark mode for better readability at night.', category: 'feature', priority: 'medium', status: 'converted', submittedBy: alex._id, reviewedBy: sarah._id, createdAt: monthsAgo(4) },
    { title: 'Fix broken pagination', description: 'Page 3 of search results always shows empty results.', category: 'bug', priority: 'critical', status: 'converted', submittedBy: priya._id, reviewedBy: mike._id, reviewNote: 'Confirmed bug, assigning fix.', createdAt: monthsAgo(4) },
    { title: 'Add export to CSV', description: 'Users want to export their feedback history as CSV files.', category: 'feature', priority: 'medium', status: 'converted', submittedBy: emily._id, reviewedBy: mike._id, createdAt: monthsAgo(3) },
    { title: 'Mobile responsive dashboard', description: 'Dashboard charts are unreadable on mobile devices.', category: 'improvement', priority: 'high', status: 'converted', submittedBy: alex._id, reviewedBy: sarah._id, createdAt: monthsAgo(3) },
    { title: 'Slow load times on analytics', description: 'Analytics page takes over 5 seconds to load with large datasets.', category: 'bug', priority: 'high', status: 'accepted', submittedBy: priya._id, reviewedBy: sarah._id, reviewNote: 'Will investigate.', createdAt: monthsAgo(2) },
    { title: 'Keyboard shortcuts', description: 'Power users want keyboard shortcuts for common actions.', category: 'feature', priority: 'low', status: 'accepted', submittedBy: emily._id, reviewedBy: mike._id, createdAt: monthsAgo(2) },
    { title: 'Better error messages', description: 'Error messages are too generic. Show specific validation issues.', category: 'improvement', priority: 'medium', status: 'reviewed', submittedBy: alex._id, createdAt: monthsAgo(1) },
    { title: 'Notification preferences', description: 'Allow users to choose which notifications they receive.', category: 'feature', priority: 'medium', status: 'new', submittedBy: priya._id, createdAt: monthsAgo(0) },
    { title: 'Accessibility audit fixes', description: 'Screen readers cannot navigate the sidebar properly.', category: 'bug', priority: 'high', status: 'new', submittedBy: emily._id, createdAt: monthsAgo(0) },
    { title: 'Add team tagging', description: 'Allow feedback to be tagged to specific teams for better routing.', category: 'feature', priority: 'medium', status: 'rejected', submittedBy: alex._id, reviewedBy: sarah._id, reviewNote: 'Duplicate of existing feature.', createdAt: monthsAgo(1) },
    { title: 'Integrate with Slack', description: 'Send feedback notifications to Slack channels.', category: 'feature', priority: 'low', status: 'new', submittedBy: priya._id, createdAt: monthsAgo(0) }
  ]);

  const actions = await Action.create([
    {
      feedback: feedbacks[0]._id, title: 'Build onboarding wizard', description: 'Create a 3-step guided setup with tooltips and progress indicator.',
      status: 'completed', assignedTo: emily._id, createdBy: sarah._id,
      deadline: monthsAgo(3), completedAt: monthsAgo(3.5),
      outcome: 'Onboarding wizard shipped. User completion rate improved by 40%.',
      notes: [
        { content: 'Started wireframes for the wizard flow.', addedBy: emily._id, createdAt: monthsAgo(4.5) },
        { content: 'Wizard implemented and tested. Ready for review.', addedBy: emily._id, createdAt: monthsAgo(3.8) }
      ],
      createdAt: monthsAgo(5)
    },
    {
      feedback: feedbacks[1]._id, title: 'Implement dark mode', description: 'Add dark theme toggle with CSS variables.',
      status: 'completed', assignedTo: alex._id, createdBy: sarah._id,
      deadline: monthsAgo(2), completedAt: monthsAgo(2.5),
      outcome: 'Dark mode available in settings. Positive user feedback.',
      notes: [
        { content: 'Color tokens defined. Starting implementation.', addedBy: alex._id, createdAt: monthsAgo(3.5) }
      ],
      createdAt: monthsAgo(4)
    },
    {
      feedback: feedbacks[2]._id, title: 'Fix pagination offset bug', description: 'Investigate and fix the empty page 3 issue in search.',
      status: 'closed', assignedTo: emily._id, createdBy: mike._id,
      deadline: monthsAgo(3), completedAt: monthsAgo(3.2),
      outcome: 'Root cause was an off-by-one error in the offset calculation. Fixed and verified.',
      createdAt: monthsAgo(4)
    },
    {
      feedback: feedbacks[3]._id, title: 'CSV export feature', description: 'Add export button to feedback list with CSV download.',
      status: 'completed', assignedTo: priya._id, createdBy: mike._id,
      deadline: monthsAgo(1), completedAt: monthsAgo(1.5),
      outcome: 'CSV export working for all feedback views.',
      createdAt: monthsAgo(3)
    },
    {
      feedback: feedbacks[4]._id, title: 'Responsive dashboard redesign', description: 'Make all dashboard charts and cards mobile-friendly.',
      status: 'in_progress', assignedTo: alex._id, createdBy: sarah._id,
      deadline: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      notes: [
        { content: 'Mobile wireframes approved. Starting CSS refactor.', addedBy: alex._id, createdAt: monthsAgo(1) },
        { content: 'Charts now stack vertically on small screens. Testing on devices.', addedBy: alex._id, createdAt: monthsAgo(0.5) }
      ],
      createdAt: monthsAgo(3)
    },
    {
      feedback: feedbacks[0]._id, title: 'Add tooltips to onboarding', description: 'Second pass: add contextual tooltips throughout the app.',
      status: 'open', assignedTo: emily._id, createdBy: sarah._id,
      deadline: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      createdAt: monthsAgo(1)
    }
  ]);

  return { users: users.length, feedbacks: feedbacks.length, actions: actions.length };
}

// Seeds only when the database has no users yet (safe for production first-start).
async function seedIfEmpty() {
  const count = await User.estimatedDocumentCount();
  if (count > 0) return { seeded: false };
  const result = await seedDatabase();
  return { seeded: true, ...result };
}

module.exports = { seedDatabase, seedIfEmpty };
