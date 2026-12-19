import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required.'],
      trim: true,
      maxlength: [40, 'Group name cannot be longer than 40 characters.'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: {
      type: [String],
      default: [],
      validate: {
        validator: (list) => list.length >= 2 && list.length <= 6,
        message: 'A group needs between 2 and 6 members.',
      },
    },
  },
  { timestamps: true },
);

export const Group = mongoose.model('Group', groupSchema);