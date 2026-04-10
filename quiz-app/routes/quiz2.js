const express   = require('express');
const router    = express.Router();
const QuizScore = require('../models/QuizScore');

// ── Auth + Premium middleware ─────────────────────────────────────
// This guard sits in front of every /quiz2 route
// From notes: only the server can modify session data; client only sends session ID
function requirePremium(req, res, next) {
  if (!req.session.user) {
    // Not logged in at all — send to login
    req.session.errors = ['You must be logged in to access Quiz 2.'];
    return res.redirect('/auth/login');
  }
  if (!req.session.user.isPremium) {
    // Logged in but free tier — show paywall
    return res.render('paywall');
  }
  next();  // premium user — let them through
}

// Sample Quiz 2 questions — swap for your advanced content
const QUESTIONS = [
  {
    id: 1,
    text: 'Which Sequelize method sets up a Many-to-Many relationship?',
    options: ['hasMany', 'belongsTo', 'belongsToMany', 'hasManyThrough'],
    answer: 2
  },
  {
    id: 2,
    text: 'What is the purpose of a join table in an M:N relationship?',
    options: [
      'To store foreign keys from both related tables',
      'To replace both original tables',
      'To speed up queries',
      'To store only primary keys'
    ],
    answer: 0
  },
  {
    id: 3,
    text: 'What does req.session.destroy() do?',
    options: [
      'Deletes just the session cookie',
      'Removes all session data server-side and logs the user out',
      'Clears only the req.session object in memory',
      'Expires the session after 30 minutes'
    ],
    answer: 1
  },
  {
    id: 4,
    text: 'Why should saveUninitialized be set to false in express-session?',
    options: [
      'It improves query speed',
      'It prevents saving empty sessions (legal/compliance)',
      'It makes sessions persistent',
      'It enables the file store'
    ],
    answer: 1
  }
];

// ── GET /quiz2 ────────────────────────────────────────────────────
router.get('/', requirePremium, (req, res) => {
  res.render('quiz', {
    quizNumber: 2,
    title:      'Quiz 2 — Sessions, Auth & Associations',
    questions:  QUESTIONS,
    result:     null
  });
});

// ── POST /quiz2 ───────────────────────────────────────────────────
router.post('/', requirePremium, async (req, res) => {
  let score = 0;
  QUESTIONS.forEach(q => {
    if (parseInt(req.body[`q${q.id}`]) === q.answer) score++;
  });

  try {
    await QuizScore.create({
      quizNumber:     2,
      score:          score,
      totalQuestions: QUESTIONS.length,
      userId:         req.session.user.id
    });
  } catch (err) {
    console.error('Could not save score:', err);
  }

  res.render('quiz', {
    quizNumber: 2,
    title:      'Quiz 2 — Results',
    questions:  QUESTIONS,
    result:     { score, total: QUESTIONS.length, answers: req.body }
  });
});

module.exports = router;
