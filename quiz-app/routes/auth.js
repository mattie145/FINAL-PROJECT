const express = require('express');
const router  = express.Router();
const User    = require('../models/User');

// ── GET /auth/login ───────────────────────────────────────────────
// Renders the login form; pulls flash error from session then deletes it
router.get('/login', (req, res) => {
  const errors = req.session.errors || [];
  delete req.session.errors;   // delete after reading so it shows only once (from notes)
  res.render('login', { errors });
});

// ── POST /auth/login ──────────────────────────────────────────────
// Processes login form — Post-Redirect-Get pattern (from notes)
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    req.session.errors = ['Username and password are required.'];
    return res.redirect('/auth/login');
  }

  try {
    const user = await User.findOne({ where: { username } });

    // NOTE: In production use bcrypt.compare(password, user.password)
    // Your notes: "Never store real user passwords in plaintext"
    if (!user || user.password !== password) {
      req.session.errors = ['Invalid username or password.'];
      return res.redirect('/auth/login');
    }

    // Store user info in session (server-side — client only gets session ID cookie)
    req.session.user    = { id: user.id, username: user.username, isPremium: user.isPremium };
    req.session.isAdmin = user.isAdmin;

    res.redirect('/');   // Post-Redirect-Get: redirect after successful POST
  } catch (err) {
    console.error(err);
    req.session.errors = ['Server error. Please try again.'];
    res.redirect('/auth/login');
  }
});

// ── GET /auth/register ────────────────────────────────────────────
router.get('/register', (req, res) => {
  const errors = req.session.errors || [];
  delete req.session.errors;
  res.render('register', { errors });
});

// ── POST /auth/register ───────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { username, password, premiumCode } = req.body;

  if (!username || !password) {
    req.session.errors = ['Username and password are required.'];
    return res.redirect('/auth/register');
  }

  try {
    const existing = await User.findOne({ where: { username } });
    if (existing) {
      req.session.errors = ['Username already taken.'];
      return res.redirect('/auth/register');
    }

    // "Paywall": a real app would check payment; here we use a simple code
    // Replace 'UNLOCK2025' with your actual premium unlock logic
    const isPremium = (premiumCode === 'UNLOCK2025');

    // NOTE: Hash the password with bcrypt before saving in a real app!
    await User.create({ username, password, isPremium });

    req.session.errors = [`Account created! ${isPremium ? 'Premium access granted.' : 'Free account created.'} Please log in.`];
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    req.session.errors = ['Server error during registration.'];
    res.redirect('/auth/register');
  }
});

// ── GET /auth/logout ──────────────────────────────────────────────
// Destroy the session (from notes: "Logout is simple: destroy the session")
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/auth/login');  // redirect after destroy
  });
});

module.exports = router;
