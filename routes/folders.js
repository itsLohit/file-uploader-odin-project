'use strict';
const { Router }    = require('express');
const router        = Router();
const { Folder, File, ShareLink } = require('../models');
const { requireLogin } = require('../middleware/auth');
const { cloudinary } = require('../config/cloudinary');

// GET /folders/new
router.get('/new', requireLogin, (req, res) => {
  res.render('folder-form', { title: 'New Folder', folder: null, errors: [] });
});

// POST /folders
router.post('/', requireLogin, async (req, res, next) => {
  const name = req.body.name?.trim();
  if (!name) {
    return res.render('folder-form', {
      title: 'New Folder', folder: null,
      errors: [{ msg: 'Folder name is required' }]
    });
  }
  try {
    const folder = await Folder.create({ name, userId: req.user.id });
    res.redirect(`/folders/${folder.id}`);
  } catch (err) { next(err); }
});

// GET /folders/:id
router.get('/:id', requireLogin, async (req, res, next) => {
  try {
    const folder = await Folder.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });

    const files = await File.findAll({
      where: { folderId: folder.id },
      order: [['createdAt', 'DESC']],
    });
    res.render('folder', { title: folder.name, folder, files });
  } catch (err) { next(err); }
});

// GET /folders/:id/edit
router.get('/:id/edit', requireLogin, async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });
    res.render('folder-form', { title: 'Edit Folder', folder, errors: [] });
  } catch (err) { next(err); }
});

// POST /folders/:id/edit
router.post('/:id/edit', requireLogin, async (req, res, next) => {
  const name = req.body.name?.trim();
  if (!name) {
    return res.render('folder-form', {
      title: 'Edit Folder',
      folder: { id: req.params.id, name: '' },
      errors: [{ msg: 'Folder name is required' }]
    });
  }
  try {
    const folder = await Folder.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });
    await folder.update({ name }); 
    res.redirect(`/folders/${folder.id}`);
  } catch (err) { next(err); }
});

// POST /folders/:id/delete
router.post('/:id/delete', requireLogin, async (req, res, next) => {
  try {
    const folder = await Folder.findOne({
      where:   { id: req.params.id, userId: req.user.id },
      include: [File]
    });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });

    for (const file of folder.Files) {
      if (file.publicId) {
        await cloudinary.uploader.destroy(file.publicId, { resource_type: 'auto' });
      }
    }

    await folder.destroy(); 
    req.flash('success', 'Folder deleted');
    res.redirect('/');
  } catch (err) { next(err); }
});

// GET /folders/:id/share
router.get('/:id/share', requireLogin, async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });
    res.render('share-form', { title: 'Share Folder', folder, shareUrl: null });
  } catch (err) { next(err); }
});

// POST /folders/:id/share
router.post('/:id/share', requireLogin, async (req, res, next) => {
  const days = Math.max(1, Math.min(30, parseInt(req.body.days) || 1)); // clamp 1–30
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  try {
    const folder = await Folder.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!folder) return res.status(404).render('error', { title: '404', message: 'Folder not found' });

    const link = await ShareLink.create({ folderId: folder.id, expiresAt });
    const shareUrl = `${req.protocol}://${req.get('host')}/share/${link.token}`;
    res.render('share-form', { title: 'Share Folder', folder, shareUrl });
  } catch (err) { next(err); }
});

module.exports = router;