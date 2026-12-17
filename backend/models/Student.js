import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      unique: true,
      immutable: true,
      trim: true
    },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    gender: {
      type: String,
      required: true,
      enum: ['Female', 'Male', 'Other', 'Prefer not to say']
    },
    dateOfBirth: { type: Date, required: true },
    course: { type: String, required: true, trim: true, maxlength: 100 },
    department: { type: String, required: true, trim: true, maxlength: 100 },
    semester: { type: String, required: true, trim: true, maxlength: 50 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    enrollmentDate: { type: Date, required: true },
    status: {
      type: String,
      required: true,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  { timestamps: true, versionKey: false }
);

studentSchema.pre('validate', function assignStudentId() {
  if (!this.studentId) {
    const year = new Date().getFullYear();
    this.studentId = `STU-${year}-${randomBytes(6).toString('hex').toUpperCase()}`;
  }
});

studentSchema.index({ fullName: 1 });
studentSchema.index({ department: 1, course: 1, status: 1 });

export default mongoose.model('Student', studentSchema);
