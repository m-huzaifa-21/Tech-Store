const mongoose = require('mongoose');

const PROMO_LABELS = [
  'SALE',
  'LIMITED TIME OFFER',
  'SPECIAL DISCOUNT',
  'BEST DEAL',
  'FLASH SALE',
  'NEW ARRIVAL',
];

const promotionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Promotion title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    badgeLabel: {
      type: String,
      enum: PROMO_LABELS,
      default: 'SALE',
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [1, 'Discount value must be greater than 0'],
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
      },
    ],
    bannerImage: {
      type: String,
      default: '',
    },
    showOnHomepage: {
      type: Boolean,
      default: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

promotionSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
promotionSchema.index({ products: 1 });

module.exports = mongoose.model('Promotion', promotionSchema);
module.exports.PROMO_LABELS = PROMO_LABELS;
