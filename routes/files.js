'use strict';
const { Router }    = require('express');
const router        = Router();
const { File }      = require('../models');
const { requireLogin } = require('../middleware/auth');
const upload        = require('../middleware/upload');
const { cloudinary } = require('../config/cloudinary');

function handleUpload(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err) {
      req.flash('error', err.message);
      const redirect = req.body.folderId ? `/folders/${req.body.folderId}` : '/';
      return res.redirect(redirect);
    }
    next();
  });
}

// POST /files/upload
router.post('/upload', requireLogin, handleUpload, async (req, res, next) => {
  if (!req.file) {
    req.flash('error', 'Please select a file to upload.');
    const redirect = req.body.folderId ? `/folders/${req.body.folderId}` : '/';
    return res.redirect(redirect);
  }

  try {
    await File.create({
      name:       req.file.originalname,
      size:       req.file.size,
      url:        req.file.path,       
      publicId:   req.file.filename,   
      mimeType:   req.file.mimetype,
      userId:     req.user.id,
      folderId:   req.body.folderId || null,
    });
    req.flash('success', `"${req.file.originalname}" uploaded!`);
    const redirect = req.body.folderId ? `/folders/${req.body.folderId}` : '/';
    res.redirect(redirect);
  } catch (err) { next(err); }
});

// GET /files/:id — file detail page
router.get('/:id', requireLogin, async (req, res, next) => {
  try {
    const file = await File.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!file) return res.status(404).render('error', { title: '404', message: 'File not found' });

    // Format size nicely
    const sizeFormatted = file.size > 1024 * 1024
      ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
      : `${(file.size / 1024).toFixed(1)} KB`;

    res.render('file-detail', { title: file.name, file, sizeFormatted });
  } catch (err) { next(err); }
});

// POST /files/:id/delete
router.post('/:id/delete', requireLogin, async (req, res, next) => {
  try {
    const file = await File.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!file) return res.status(404).render('error', { title: '404', message: 'File not found' });

    const folderId = file.folderId;

    if (file.publicId) {
      await cloudinary.uploader.destroy(file.publicId, { resource_type: 'auto' });
    }
    await file.destroy();

    req.flash('success', 'File deleted.');
    res.redirect(folderId ? `/folders/${folderId}` : '/');
  } catch (err) { next(err); }
});

module.exports = router;