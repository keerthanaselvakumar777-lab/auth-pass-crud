const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { createApp } = require('../server');
const connectDB = require('../config/db');
const User = require('../models/User');

describe('Passport Authentication and CRUD API', () => {
  let mongoServer;
  let app;
  let userAgent;
  let otherUserAgent;
  let adminAgent;
  let createdPassportId;

  before(async () => {
    process.env.NODE_ENV = 'test';
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri());
    app = createApp();

    // Seed an admin user directly for role-based tests
    await User.create({
      name: 'Admin Tester',
      email: 'admin@test.gov',
      password: 'AdminPassword123!',
      phone: '+1-555-0001',
      role: 'admin'
    });

    userAgent = request.agent(app);
    otherUserAgent = request.agent(app);
    adminAgent = request.agent(app);
  });

  after(async () => {
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register hashes password, forces user role, and prevents duplicates', async () => {
    const regRes = await userAgent.post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      phone: '+1-555-1111',
      role: 'admin' // Should be ignored
    });

    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.user.role, 'user');
    assert.equal(regRes.body.user.password, undefined);

    // Verify stored password is bcrypt hashed
    const dbUser = await User.findOne({ email: 'jane@example.com' }).select('+password');
    assert.ok(dbUser.password.startsWith('$2'));
    assert.notEqual(dbUser.password, 'Password123');

    // Duplicate registration should fail with 409
    const dupRes = await userAgent.post('/api/auth/register').send({
      name: 'Jane Two',
      email: 'JANE@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      phone: '+1-555-2222'
    });
    assert.equal(dupRes.status, 409);

    // Register second user for ownership isolation tests
    const otherRes = await otherUserAgent.post('/api/auth/register').send({
      name: 'Mark Smith',
      email: 'mark@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      phone: '+1-555-3333'
    });
    assert.equal(otherRes.status, 201);
  });

  it('Rejects unauthenticated access to protected routes', async () => {
    const meRes = await request(app).get('/api/auth/me');
    assert.equal(meRes.status, 401);

    const passRes = await request(app).get('/api/passports');
    assert.equal(passRes.status, 401);
  });

  it('Logs in with Passport Local Strategy and maintains session', async () => {
    const badLogin = await userAgent.post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'WrongPassword'
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await userAgent.post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'Password123'
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.email, 'jane@example.com');

    const meRes = await userAgent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.name, 'Jane Doe');

    await otherUserAgent.post('/api/auth/login').send({
      email: 'mark@example.com',
      password: 'Password123'
    });
  });

  it('Allows authenticated user to create, read, and update their Pending passport application', async () => {
    const createRes = await userAgent.post('/api/passports').send({
      applicantName: 'Jane Doe',
      dateOfBirth: '1995-03-10',
      gender: 'Female',
      email: 'jane@example.com',
      phone: '+1-555-1111',
      address: '123 Main Street, Boston, MA',
      passportType: 'Ordinary'
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.application.status, 'Pending');
    createdPassportId = createRes.body.application._id;

    const listRes = await userAgent.get('/api/passports');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.applications.length, 1);
    assert.equal(listRes.body.stats.pending, 1);

    const updateRes = await userAgent.put(`/api/passports/${createdPassportId}`).send({
      passportType: 'Tatkal',
      address: '456 Beacon Street, Boston, MA'
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.application.passportType, 'Tatkal');
  });

  it('Prevents users from accessing another user application or admin routes', async () => {
    const getOther = await otherUserAgent.get(`/api/passports/${createdPassportId}`);
    assert.equal(getOther.status, 403);

    const editOther = await otherUserAgent.put(`/api/passports/${createdPassportId}`).send({
      address: 'Hacked Address'
    });
    assert.equal(editOther.status, 403);

    const adminAttempt = await userAgent.get('/api/admin/users');
    assert.equal(adminAttempt.status, 403);

    const statusAttempt = await userAgent
      .put(`/api/admin/passports/${createdPassportId}/status`)
      .send({ status: 'Approved' });
    assert.equal(statusAttempt.status, 403);
  });

  it('Allows admin to view users, search/filter applications, and update status', async () => {
    const loginAdmin = await adminAgent.post('/api/auth/login').send({
      email: 'admin@test.gov',
      password: 'AdminPassword123!'
    });
    assert.equal(loginAdmin.status, 200);
    assert.equal(loginAdmin.body.user.role, 'admin');

    const usersRes = await adminAgent.get('/api/admin/users');
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.body.users.length, 3);

    const searchRes = await adminAgent.get('/api/admin/passports?search=Jane&status=Pending');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.applications.length, 1);

    const approveRes = await adminAgent
      .put(`/api/admin/passports/${createdPassportId}/status`)
      .send({ status: 'Approved' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.application.status, 'Approved');

    // User cannot edit or delete an already Approved application
    const userEditApproved = await userAgent.put(`/api/passports/${createdPassportId}`).send({
      address: 'Should Fail'
    });
    assert.equal(userEditApproved.status, 403);

    const userDeleteApproved = await userAgent.delete(`/api/passports/${createdPassportId}`);
    assert.equal(userDeleteApproved.status, 403);
  });

  it('Allows user to delete Pending application and admin to delete any application, and handles logout', async () => {
    const tempApp = await userAgent.post('/api/passports').send({
      applicantName: 'Jane Temporary',
      dateOfBirth: '1995-03-10',
      gender: 'Female',
      email: 'jane@example.com',
      phone: '+1-555-1111',
      address: '999 Elm Street, Boston, MA',
      passportType: 'Ordinary'
    });
    const tempId = tempApp.body.application._id;

    const userDel = await userAgent.delete(`/api/passports/${tempId}`);
    assert.equal(userDel.status, 200);

    const adminDel = await adminAgent.delete(`/api/admin/passports/${createdPassportId}`);
    assert.equal(adminDel.status, 200);

    const logoutRes = await userAgent.post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);

    const meAfterLogout = await userAgent.get('/api/auth/me');
    assert.equal(meAfterLogout.status, 401);
  });
});
