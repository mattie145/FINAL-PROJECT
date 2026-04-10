const Sequelize = require('sequelize');
const sequelize = require('../utils/sequelize');
const User = require('./User');

// Stores scores so a User can have many scores and a quiz can have many scores
// This is a 1:N relationship — one User has many QuizScores
const QuizScore = sequelize.define('quizScore', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  quizNumber: {         // 1 or 2
    type: Sequelize.INTEGER,
    allowNull: false
  },
  score: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  totalQuestions: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
});

// Associations (from your notes: 1:N)
// One user has many quiz scores; each score belongs to one user
User.hasMany(QuizScore);        // "hasMany → goes on the one side"
QuizScore.belongsTo(User);      // "belongsTo → goes on the many side"

module.exports = QuizScore;
