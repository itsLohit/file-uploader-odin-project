'use strict';
const User      = require('./User');
const Folder    = require('./Folder');
const File      = require('./File');
const ShareLink = require('./ShareLink');

// User to Folders
User.hasMany(Folder,    { foreignKey: 'userId', onDelete: 'CASCADE' });
Folder.belongsTo(User,  { foreignKey: 'userId' });

// User to Files
User.hasMany(File,      { foreignKey: 'userId', onDelete: 'CASCADE' });
File.belongsTo(User,    { foreignKey: 'userId' });

// Folder to Files
Folder.hasMany(File,    { foreignKey: 'folderId', onDelete: 'CASCADE' });
File.belongsTo(Folder,  { foreignKey: 'folderId' });

// Folder to ShareLinks
Folder.hasMany(ShareLink,    { foreignKey: 'folderId', onDelete: 'CASCADE' });
ShareLink.belongsTo(Folder,  { foreignKey: 'folderId' });

module.exports = { User, Folder, File, ShareLink };