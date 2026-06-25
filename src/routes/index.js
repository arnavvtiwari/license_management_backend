const express = require('express');
const router = express.Router();
const licenseRouter = require('./license/router')

router.use('/license',licenseRouter);

module.exports = router;