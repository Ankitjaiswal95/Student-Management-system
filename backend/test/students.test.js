import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../app.js';
import Student from '../models/Student.js';

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Student.init();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Student.deleteMany({});
});

test('health endpoint reports the active MongoDB connection', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok', database: 'connected' });
});

function student(overrides = {}) {
  return {
    fullName: 'Alex Johnson',
    email: 'alex@example.com',
    phone: '+1 (555) 234-5678',
    gender: 'Other',
    dateOfBirth: '2002-04-15',
    course: 'Computer Science',
    department: 'School of Computing',
    semester: 'Year 2, Semester 1',
    address: '14 College Road, Springfield',
    enrollmentDate: '2025-09-01',
    status: 'Active',
    ...overrides
  };
}

test('student CRUD, generated IDs, search, filters, and options work end to end', async () => {
  const created = await request(app).post('/api/students').send(student());
  assert.equal(created.status, 201);
  assert.match(created.body.data.studentId, /^STU-\d{4}-[A-F0-9]{12}$/);
  assert.equal(created.body.data.email, 'alex@example.com');

  const second = await request(app)
    .post('/api/students')
    .send(student({
      fullName: 'Taylor Morgan',
      email: 'taylor@example.com',
      course: 'Business',
      department: 'School of Business',
      status: 'Inactive'
    }));
  assert.equal(second.status, 201);

  const byName = await request(app).get('/api/students?search=alex');
  assert.equal(byName.body.pagination.total, 1);
  assert.equal(byName.body.data[0]._id, created.body.data._id);

  const byStudentId = await request(app)
    .get(`/api/students?search=${encodeURIComponent(created.body.data.studentId)}`);
  assert.equal(byStudentId.body.pagination.total, 1);

  const filtered = await request(app)
    .get('/api/students?status=Inactive&department=School%20of%20Business&course=Business');
  assert.equal(filtered.body.pagination.total, 1);
  assert.equal(filtered.body.data[0].fullName, 'Taylor Morgan');

  const options = await request(app).get('/api/students/options');
  assert.deepEqual(options.body.data.courses, ['Business', 'Computer Science']);
  assert.deepEqual(options.body.data.departments, ['School of Business', 'School of Computing']);

  const profile = await request(app).get(`/api/students/${created.body.data._id}`);
  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.fullName, 'Alex Johnson');

  const updated = await request(app)
    .put(`/api/students/${created.body.data._id}`)
    .send(student({ fullName: 'Alex Rivera', email: 'alex@example.com', status: 'Inactive' }));
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.fullName, 'Alex Rivera');
  assert.equal(updated.body.data.studentId, created.body.data.studentId);
  assert.equal(updated.body.data.status, 'Inactive');

  const removed = await request(app).delete(`/api/students/${created.body.data._id}`);
  assert.equal(removed.status, 204);
  const missing = await request(app).get(`/api/students/${created.body.data._id}`);
  assert.equal(missing.status, 404);
});

test('validation and uniqueness errors use clear client error responses', async () => {
  const invalid = await request(app).post('/api/students').send(student({ email: 'not-an-email' }));
  assert.equal(invalid.status, 400);
  assert.ok(invalid.body.errors.email);

  await request(app).post('/api/students').send(student());
  const duplicate = await request(app)
    .post('/api/students')
    .send(student({ fullName: 'Another Student' }));
  assert.equal(duplicate.status, 409);

  const malformedId = await request(app).get('/api/students/not-an-object-id');
  assert.equal(malformedId.status, 400);

  const malformedJson = await request(app)
    .post('/api/students')
    .set('Content-Type', 'application/json')
    .send('{');
  assert.equal(malformedJson.status, 400);
});

test('dashboard statistics reflect stored records and enrollment months', async () => {
  await request(app).post('/api/students').send(student({
    enrollmentDate: new Date().toISOString().slice(0, 10)
  }));
  await request(app).post('/api/students').send(student({
    fullName: 'Sam Lee',
    email: 'sam@example.com',
    status: 'Inactive',
    enrollmentDate: new Date().toISOString().slice(0, 10)
  }));

  const response = await request(app).get('/api/students/stats');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.totalStudents, 2);
  assert.equal(response.body.data.activeStudents, 1);
  assert.equal(response.body.data.inactiveStudents, 1);
  assert.equal(response.body.data.recentlyAdded, 2);
  assert.equal(response.body.data.recentStudents.length, 2);
  assert.equal(response.body.data.enrollmentTrend.length, 6);
  assert.ok(response.body.data.enrollmentTrend.some((month) => month.count === 2));
});

test('list pagination and sorting are applied by the API', async () => {
  await Promise.all(Array.from({ length: 12 }, (_, index) => {
    const number = String(index).padStart(2, '0');
    return Student.create(student({
      fullName: `Student ${number}`,
      email: `student${number}@example.com`
    }));
  }));

  const response = await request(app).get('/api/students?page=2&limit=5&sort=fullName');
  assert.equal(response.status, 200);
  assert.equal(response.body.pagination.total, 12);
  assert.equal(response.body.pagination.pages, 3);
  assert.equal(response.body.data.length, 5);
  assert.equal(response.body.data[0].fullName, 'Student 05');
});

test('list rejects malformed pagination and filter values', async () => {
  const invalidPage = await request(app).get('/api/students?page=0');
  assert.equal(invalidPage.status, 400);

  const invalidStatus = await request(app).get('/api/students?status=Graduated');
  assert.equal(invalidStatus.status, 400);

  const invalidLimit = await request(app).get('/api/students?limit=101');
  assert.equal(invalidLimit.status, 400);
});
