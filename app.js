'use strict';
require('dotenv').config();

const express      = require('express');
const path         = require('path');
const session      = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const passport     = require('passport');
const flash        = require('connect-flash');
const sequelize    = require('./db');

require('./models');
require('./config/passport');

const indexRouter   = require('./routes/index');
const authRouter    = require('./routes/auth');
const foldersRouter = require('./routes/folders');
const filesRouter   = require('./routes/files');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const sessionStore = new SequelizeStore({ db: sequelize });

app.use(session({
  store:             sessionStore,
  secret:            process.env.SESSION_SECRET,
  resave:            false,  
  saveUninitialized: false,  
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } 
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

app.use((req, res, next) => {
  res.locals.user    = req.user  || null;
  res.locals.success = req.flash('success');
  res.locals.error   = req.flash('error');
  next();
});

app.use('/',        indexRouter);
app.use('/',        authRouter);
app.use('/folders', foldersRouter);
app.use('/files',   filesRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { title: '404', message: 'Page not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).render('error', { title: 'Error', message: err.message });
});

const PORT = process.env.PORT || 3000;

async function start() {
  await sequelize.authenticate();
  console.log('DB connected');
  await sequelize.sync();           
  await sessionStore.sync();      
  app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
}

start().catch(err => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});