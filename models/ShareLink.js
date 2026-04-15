'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const ShareLink = sequelize.define('ShareLink', {
  token: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    unique: true,
    allowNull: false,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
  }
}, {
  tableName: 'share_links',
  underscored: true,
});

module.exports = ShareLink;