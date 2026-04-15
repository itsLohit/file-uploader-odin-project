'use strict';

function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'Please log in to continue.');
  res.redirect('/log-in');
}

module.exports = { requireLogin };