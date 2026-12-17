import mongoose from 'mongoose';
import Student from '../models/Student.js';

const allowedSorts = new Set([
  'createdAt',
  '-createdAt',
  'fullName',
  '-fullName',
  'enrollmentDate',
  '-enrollmentDate'
]);

export async function createStudent(req, res) {
  const student = await Student.create(req.validatedBody);
  res.status(201).json({ data: student });
}

export async function listStudents(req, res) {
  for (const field of ['status', 'course', 'department', 'search', 'sort']) {
    if (req.query[field] !== undefined && typeof req.query[field] !== 'string') {
      return res.status(400).json({ message: `${field} must be a single text value.` });
    }
  }

  const pageValue = req.query.page ?? '1';
  const limitValue = req.query.limit ?? '10';
  const page = Number(pageValue);
  const limit = Number(limitValue);

  if (!Number.isInteger(page) || page < 1) {
    return res.status(400).json({ message: 'Page must be a positive whole number.' });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ message: 'Limit must be a whole number between 1 and 100.' });
  }
  if (req.query.status && !['Active', 'Inactive'].includes(req.query.status)) {
    return res.status(400).json({ message: 'Status must be Active or Inactive.' });
  }
  if (req.query.search && req.query.search.length > 100) {
    return res.status(400).json({ message: 'Search must be 100 characters or fewer.' });
  }
  if (req.query.sort && !allowedSorts.has(req.query.sort)) {
    return res.status(400).json({ message: 'The requested sort order is not supported.' });
  }

  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.course) filter.course = req.query.course;
  if (req.query.department) filter.department = req.query.department;
  if (req.query.search?.trim()) {
    const escapedSearch = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedSearch, 'i');
    filter.$or = [
      { fullName: searchRegex },
      { email: searchRegex },
      { studentId: searchRegex }
    ];
  }

  const sort = req.query.sort || '-createdAt';
  const [students, total] = await Promise.all([
    Student.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Student.countDocuments(filter)
  ]);

  res.json({
    data: students,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
}

export async function getStudentOptions(req, res) {
  const [courses, departments] = await Promise.all([
    Student.distinct('course'),
    Student.distinct('department')
  ]);
  res.json({
    data: {
      courses: courses.sort((a, b) => a.localeCompare(b)),
      departments: departments.sort((a, b) => a.localeCompare(b))
    }
  });
}

export async function getStudent(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  return res.json({ data: student });
}

export async function updateStudent(req, res) {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    req.validatedBody,
    { new: true, runValidators: true }
  );
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  return res.json({ data: student });
}

export async function deleteStudent(req, res) {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  return res.status(204).end();
}

export async function getStudentStats(req, res) {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const recentStart = new Date(now);
  recentStart.setDate(now.getDate() - 30);

  const [counts, monthlyEnrollments, recentStudents] = await Promise.all([
    Student.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
          inactive: { $sum: { $cond: [{ $eq: ['$status', 'Inactive'] }, 1, 0] } },
          recentlyAdded: { $sum: { $cond: [{ $gte: ['$createdAt', recentStart] }, 1, 0] } }
        }
      }
    ]),
    Student.aggregate([
      { $match: { enrollmentDate: { $gte: monthStart, $lte: now } } },
      {
        $group: {
          _id: {
            year: { $year: '$enrollmentDate' },
            month: { $month: '$enrollmentDate' }
          },
          count: { $sum: 1 }
        }
      }
    ]),
    Student.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('studentId fullName email course department status createdAt')
      .lean()
  ]);

  const enrollmentByMonth = new Map(
    monthlyEnrollments.map(({ _id, count }) => [`${_id.year}-${_id.month}`, count])
  );
  const enrollmentTrend = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    const key = `${month.getUTCFullYear()}-${month.getUTCMonth() + 1}`;
    return {
      month: month.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      year: month.getUTCFullYear(),
      count: enrollmentByMonth.get(key) ?? 0
    };
  });

  const totals = counts[0] ?? { total: 0, active: 0, inactive: 0, recentlyAdded: 0 };
  return res.json({
    data: {
      totalStudents: totals.total,
      activeStudents: totals.active,
      inactiveStudents: totals.inactive,
      recentlyAdded: totals.recentlyAdded,
      enrollmentTrend,
      recentStudents
    }
  });
}

export function validateStudentId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'The supplied student ID is invalid.' });
  }
  return next();
}
