const express = require('express');
const router  = express.Router();

router.get('/', (req, res) => {
  // Cookie-based page visit counter
  let count = parseInt(req.cookies && req.cookies.pageCounter) || 0;
  count++;
  res.cookie('pageCounter', count, { maxAge: 3600000, httpOnly: true });

  res.render('index', { visitCount: count });
});

module.exports = router;
