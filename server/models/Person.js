import mongoose from 'mongoose';

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [24, 'Name cannot be longer than 24 characters.'],
    },
  },
  { timestamps: true },
);

personSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export const Person = mongoose.model('Person', personSchema);