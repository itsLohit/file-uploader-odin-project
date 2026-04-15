'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Folder = sequelize.define('Folder', {
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: { msg: 'Folder name cannot be empty' } }
  }
}, {
  tableName: 'folders',
  underscored: true,
});

module.exports = Folder;