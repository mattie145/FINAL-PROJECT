const express      = require('express');
const app          = express();
const path         = require('path');
const cookieParser = require('cookie-parser');
const session      = require('express-session');
const FileStore    = require('session-file-store')(session);

const sequelize = require('./utils/sequelize');

// ── Routers ──────────────────────────────────────────────────────
const indexRouter    = require('./routes/index');
const authRouter     = require('./routes/auth');
const quiz1Router    = require('./routes/quiz1');
const quiz2Router    = require('./routes/quiz2');
const resourceRouter = require('./routes/resource');  // optional 3rd page

const port = 8000;

// ── Middleware ────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use('/', express.static(path.join(__dirname, 'public')));

// Session setup (from notes: use FileStore so sessions survive nodemon restarts)
// package.json start script uses --ignore sessions/ so file changes don't restart app
app.use(session({
  store: new FileStore({ path: './sessions' }),
  secret: 'winthrop-quiz-secret-change-this',  // sign the session ID cookie
  resave: false,             // don't save session if unmodified
  saveUninitialized: false   // don't save empty sessions (legal/compliance)
}));

// Make session user available in ALL pug templates automatically
app.use((req, res, next) => {
  res.locals.sessionUser = req.session.user || null;
  res.locals.isAdmin     = req.session.isAdmin || false;
  next();
});

// ── View Engine ───────────────────────────────────────────────────
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// ── Routes ────────────────────────────────────────────────────────
app.use('/',          indexRouter);
app.use('/auth',      authRouter);
app.use('/quiz1',     quiz1Router);
app.use('/quiz2',     quiz2Router);      // protected — requires login + premium
app.use('/resources', resourceRouter);  // optional 3rd resource page

// ── DB Sync + Server Start ────────────────────────────────────────
// sequelize.authenticate() checks the DB connection; .sync() creates tables
sequelize.authenticate()
  .then(() => {
    console.log('✅ DB connection authenticated');
    return sequelize.sync();  // creates tables if they don't exist yet
  })
  .then(() => {
    console.log('✅ Models synced');
    app.listen(port, () => console.log(`🚀 Server running at http://localhost:${port}`));
  })
  .catch(err => {
    console.error('❌ DB error:', err);
    // Fallback: start server anyway so pug/routes work without DB
    app.listen(port, () => console.log(`⚠️  Server running WITHOUT DB at http://localhost:${port}`));
  });
