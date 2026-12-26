import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Please provide your email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password (minimum 6 characters)'],
      minlength: 6,
      select: false,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Full Stack Developer',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'India',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    college: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    graduationYear: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    cgpa: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    skills: {
      type: [String],
      default: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
    },
    targetRoles: {
      type: [String],
      default: ['Full Stack Intern', 'Frontend Developer', 'Software Engineer'],
    },
    weeklyGoal: {
      type: Number,
      min: 1,
      max: 35,
      default: 6,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    headline: this.headline,
    location: this.location,
    phone: this.phone,
    college: this.college,
    graduationYear: this.graduationYear,
    cgpa: this.cgpa,
    skills: this.skills,
    targetRoles: this.targetRoles,
    weeklyGoal: this.weeklyGoal,
    isDemo: this.isDemo,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
