'use strict';
const { Router }          = require('express');
const router              = Router();
const bcrypt              = require('bcryptjs');
const passport            = require('passport');
const { body, validationResult } = require('express-validator');
const { User }            = require('../models');

// GET /sign-up
router.get('/sign-up', (req, res) => {
  res.render('sign-up', { title: 'Sign Up', errors: [], data: {} });
});

// Validation chain
const signUpValidators = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Only letters, numbers, and underscores'),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirm_password')
    .custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match');
      return true;
    }),
];

// POST /sign-up
router.post('/sign-up', signUpValidators, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('sign-up', {
      title: 'Sign Up', errors: errors.array(), data: req.body
    });
  }

  const { username, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 12);
    await User.create({ username: username.toLowerCase().trim(), password: hashed });
    req.flash('success', 'Account created! Please log in.');
    res.redirect('/log-in');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).render('sign-up', {
        title: 'Sign Up',
        errors: [{ msg: 'Username already taken' }],
        data: req.body
      });
    }
    next(err);
  }
});

// GET /log-in
router.get('/log-in', (req, res) => {
  res.render('log-in', { title: 'Log In' });
});

router.post('/log-in', passport.authenticate('local', {
  successRedirect:  '/',
  failureRedirect:  '/log-in',
  failureFlash:     true,
}));

// POST /log-out
router.post('/log-out', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/log-in');
  });
});

module.exports = router;