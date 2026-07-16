const express = require('express');
const router = express.Router();
const licenseRouter = require('./license/router')
const activationRouter = require('./activation/router')
const authRouter = require('./auth/router')
const customerRouter = require('./customer/router')

router.use('/license',licenseRouter);
router.use('/activation', activationRouter)
router.use('/auth', authRouter);
router.use('/customer', customerRouter);

module.exports = router;