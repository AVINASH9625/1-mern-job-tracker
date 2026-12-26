import mongoose from 'mongoose';

export const JOB_STATUSES = ['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Archived'];
export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

const activityEntrySchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 180 },
    kind: {
      type: String,
      enum: ['created', 'status', 'interview', 'note', 'followup'],
      default: 'note',
    },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 100,
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: 120,
    },
    status: {
      type: String,
      enum: JOB_STATUSES,
      default: 'Applied',
      index: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Hybrid',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Mumbai, India',
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: 'Internship',
    },
    compensation: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    contactName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'LinkedIn',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },
    accentColor: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '#E85D2A',
    },
    order: {
      type: Number,
      default: 0,
    },
    activityLog: {
      type: [activityEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

jobSchema.index({ user: 1, status: 1, updatedAt: -1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
