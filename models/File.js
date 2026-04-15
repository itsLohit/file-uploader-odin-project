'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const File = sequelize.define('File', {
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  size: {
    type: DataTypes.INTEGER, 
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING(1000),
    allowNull: false,
  },
  publicId: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  mimeType: {
    type: DataTypes.STRING(100),
    allowNull: true,
  }
}, {
  tableName: 'files',
  underscored: true,
});

module.exports = File;