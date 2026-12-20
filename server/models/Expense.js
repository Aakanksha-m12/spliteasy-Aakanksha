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
    // Money is stored in whole paise (integers), never decimal rupees.
    amountPaise: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [1, 'Amount must be greater than 0.'],
      max: [100000000, 'Amount cannot be more than 10,00,000.'],
      validate: {
        validator: (value) => Number.isInteger(value),
        message: 'Amount must be a whole number of paise.',
      },
    },
    // Legacy rows from before the paise migration. Read as a fallback only;
    // new writes never use this field.
    amount: {
      type: Number,
      select: false,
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
