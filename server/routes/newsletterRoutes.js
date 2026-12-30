const express = require('express');
const { body } = require('express-validator');
const Newsletter = require('../models/Newsletter');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/subscribe',
  [body('email').isEmail().withMessage('Please provide a valid email address')],
  validate,
  async (req, res, next) => {
    try {
      const email = req.body.email.toLowerCase().trim();
      const existing = await Newsletter.findOne({ email });
      if (existing) {
        return res.status(200).json({
          success: true,
          message: 'You are already subscribed to TechStore updates!',
        });
      }
      await Newsletter.create({ email });
      res.status(201).json({
        success: true,
        message: 'Thank you for subscribing to TechStore deals and updates!',
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
