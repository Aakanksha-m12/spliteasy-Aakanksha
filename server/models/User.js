import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [40, 'Name cannot be longer than 40 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    // We never store the real password. Only this hash.
    passwordHash: {
      type: String,
      required: true,
      select: false, // queries never return it unless asked with .select('+passwordHash')
    },
  },
  { timestamps: true },
);

// Two accounts can never share an email. The DB enforces it, not just our code.
userSchema.index({ email: 1 }, { unique: true });

// Runs automatically right before a user is saved.
// Whatever is put in passwordHash gets replaced by its bcrypt hash.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return;
  userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});
});

// Compare a typed password with the stored hash. Works only if passwordHash was selected.
userSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

// Belt and braces: even if a document is serialised directly, the hash is removed.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);