const Sequelize = require('sequelize');

const sequelize = new Sequelize(
  'my_adelstonem2_default',   // database
  'my.adelstonem2',           // username
  '5ql3p7la',                 
  {
    host: '127.0.0.1',
    dialect: 'mysql'
  }
);

module.exports = sequelize;
