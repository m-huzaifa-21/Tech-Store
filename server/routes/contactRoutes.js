const express = require('express');
const { body } = require('express-validator');
const ContactMessage = require('../models/ContactMessage');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').trim().isLength({ min: 3, max: 150 }).withMessage('Subject is required'),
    body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be at least 10 characters'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, phone, subject, message } = req.body;
      const saved = await ContactMessage.create({
        name,
        email,
        phone: phone || '',
        subject,
        message,
      });

      res.status(201).json({
        success: true,
        message: 'Thank you for reaching out! Our TechStore support team will get back to you shortly.',
        ticketId: saved._id,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
