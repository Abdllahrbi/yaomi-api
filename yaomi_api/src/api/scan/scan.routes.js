// src/api/scan/scan.routes.js
const express = require('express');
const { upload, scanImage, scanMeal, scanHalal } = require('./scan.controller');

const router = express.Router();

// We would add authentication middleware here in a real app
// Upload middleware handles the image file
router.post('/image', upload.single('image'), scanImage);
router.post('/meal', upload.single('image'), scanMeal);
router.post('/halal', upload.single('image'), scanHalal);

module.exports = router;
