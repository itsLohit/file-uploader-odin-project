'use strict';
const { Router }    = require('express');
const router        = Router();
const { Op }        = require('sequelize');
const { Folder, File, ShareLink } = require('../models');
const { requireLogin } = require('../middleware/auth');

// Dashboard
router.get('/', requireLogin, async (req, res, next) => {
  try {
    const [folders, rootFiles] = await Promise.all([
      Folder.findAll({
        where:    { userId: req.user.id },
        order:    [['createdAt', 'DESC']],
      }),
      File.findAll({
        where:    { userId: req.user.id, folderId: null },
        order:    [['createdAt', 'DESC']],
      }),
    ]);
    res.render('index', { title: 'My Drive', folders, rootFiles });
  } catch (err) { next(err); }
});

// Public share view
router.get('/share/:token', async (req, res, next) => {
  try {
    const link = await ShareLink.findOne({
      where:   { token: req.params.token },
      include: [{ model: Folder, include: [File] }], 
    });

    if (!link) {
      return res.status(404).render('error', { title: '404', message: 'Share link not found' });
    }

    if (new Date() > link.expiresAt) {
      return res.status(410).render('error', { title: 'Expired', message: 'This share link has expired.' });
    }

    res.render('shared-folder', { title: link.Folder.name, folder: link.Folder, files: link.Folder.Files, expiresAt: link.expiresAt });
  } catch (err) { next(err); }
});

module.exports = router;