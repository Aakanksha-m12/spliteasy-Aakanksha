import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: [true, 'Group is required.'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      maxlength: [80, 'Description cannot be longer than 80 characters.'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [0.01, 'Amount must be greater than 0.'],
      max: [1000000, 'Amount cannot be more than 10,00,000.'],
      validate: {
        validator: (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-9,
        message: 'Amount can have at most 2 decimal places.',
      },
    },
    paidBy: {
      type: String,
      required: [true, 'Paid by is required.'],
      trim: true,
    },
    sharedBy: {
      type: [String],
      default: [],
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

expenseSchema.index({ group: 1, date: -1 });

export const Expense = mongoose.model('Expense', expenseSchema);