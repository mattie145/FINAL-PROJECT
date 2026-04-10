const Sequelize = require('sequelize');
const sequelize = require('../utils/sequelize');

// Stores registered users who have "paid" / signed up for premium access
const User = sequelize.define('user', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  username: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true
  },
  // NOTE: In a real app use bcrypt to hash passwords!
  // See your notes: "Never store real user passwords in plaintext"
  password: {
    type: Sequelize.STRING,
    allowNull: false
  },
  isPremium: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false   // false = free tier, true = paid/premium
  },
  isAdmin: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});

module.exports = User;
