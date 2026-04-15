'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: 'Username cannot be empty' },
      len: { args: [3, 30], msg: 'Username must be 3–30 characters' }
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  }
}, {
  tableName: 'users',
  underscored: true,
});

module.exports = User;