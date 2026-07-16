const express = require('express');
const router = express.Router();
const { createLicense, updateLicense, getLicense, getLicenseById, getLicenseByUser } = require('../../controllers/license/crud');
const auth = require('../../middleware/authCheck');

router.post('/create', auth, createLicense);
router.patch("/update/:id", auth, updateLicense);
router.get("/list", auth, getLicense);
router.get("/:id", auth, getLicenseById);
router.get("/", auth, getLicenseByUser);

module.exports = router;