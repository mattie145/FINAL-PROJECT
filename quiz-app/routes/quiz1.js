const express   = require('express');
const router    = express.Router();
const QuizScore = require('../models/QuizScore');

// Sample Quiz 1 questions — free tier
const QUESTIONS = [
  {
    id: 1,
    text: 'What does ORM stand for?',
    options: [
      'Object-Relational Mapping',
      'Object-Resource Manager',
      'Online Relational Model',
      'Object-Result Method'
    ],
    answer: 0
  },
  {
    id: 2,
    text: 'Which method is used to find a single record by its primary key in Sequelize?',
    options: ['findOne', 'findAll', 'findByPk', 'findFirst'],
    answer: 2
  },
  {
    id: 3,
    text: 'What does express-session store on the client side?',
    options: [
      'The full session object',
      'The username and password',
      'A session ID cookie',
      'An encrypted copy of session data'
    ],
    answer: 2
  },
  {
    id: 4,
    text: 'In a 1:N relationship, which model gets the foreign key?',
    options: [
      'The "one" side',
      'The "many" side',
      'Both sides',
      'Neither — Sequelize handles it automatically without a key'
    ],
    answer: 1
  }
];

// ── GET /quiz1 ────────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.render('quiz', {
    quizNumber: 1,
    title:      'Quiz 1 — Sequelize & Sessions Basics',
    questions:  QUESTIONS,
    result:     null
  });
});

// ── POST /quiz1 ───────────────────────────────────────────────────
router.post('/', async (req, res) => {
  let score = 0;
  QUESTIONS.forEach(q => {
    if (parseInt(req.body[`q${q.id}`]) === q.answer) score++;
  });

  // Save score if user is logged in
  if (req.session.user) {
    try {
      await QuizScore.create({
        quizNumber:     1,
        score:          score,
        totalQuestions: QUESTIONS.length,
        userId:         req.session.user.id
      });
    } catch (err) {
      console.error('Could not save score:', err);
    }
  }

  res.render('quiz', {
    quizNumber: 1,
    title:      'Quiz 1 — Results',
    questions:  QUESTIONS,
    result:     { score, total: QUESTIONS.length, answers: req.body }
  });
});

module.exports = router;
