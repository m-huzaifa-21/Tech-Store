const express = require('express');
const { getActivePromotions } = require('../controllers/promotionController');

const router = express.Router();

router.get('/active', getActivePromotions);

module.exports = router;
