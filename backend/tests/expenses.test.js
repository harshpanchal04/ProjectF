import request from 'supertest';
import app from '../index.js';
import { connect, closeDatabase, clearDatabase } from './utils/test-db.js';
import Category from '../src/models/Category.js';

beforeAll(async () => {
    await connect();
});
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Expense Endpoints', () => {
    let token;
    let userId;

    beforeEach(async () => {
        // Register a user
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            });
        token = res.body.token;
        userId = res.body.user.id;
    });

    describe('POST /api/expenses', () => {
        it('should create a new expense', async () => {
            const category = await Category.findOne({ user: userId });

            const res = await request(app)
                .post('/api/expenses')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    amount: 500,
                    category: category._id,
                    date: new Date(),
                    paymentMethod: 'cash',
                    notes: 'Lunch'
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body.data.amount).toEqual(500);
            expect(res.body.data.category._id).toEqual(category._id.toString());
        });

        it('should fail without authentication', async () => {
            const res = await request(app)
                .post('/api/expenses')
                .send({
                    amount: 500,
                    // valid category ID doesn't matter for 401 check, but let's be clean
                    category: '507f1f77bcf86cd799439011'
                });

            expect(res.statusCode).toEqual(401);
        });
    });

    describe('GET /api/expenses', () => {
        it('should get all expenses for the user', async () => {
            const category = await Category.findOne({ user: userId });
            // Create expense
            await request(app)
                .post('/api/expenses')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    amount: 100,
                    category: category._id,
                    date: new Date(),
                    paymentMethod: 'credit_card'
                });

            const res = await request(app)
                .get('/api/expenses')
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toEqual(200);
            expect(res.body.count).toEqual(1);
            expect(res.body.data[0].amount).toEqual(100);
        });
    });

    describe('DELETE /api/expenses/:id', () => {
        it('should delete an expense', async () => {
            const category = await Category.findOne({ user: userId });
            const expense = await request(app)
                .post('/api/expenses')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    amount: 200,
                    category: category._id,
                    date: new Date(),
                    paymentMethod: 'debit_card'
                });

            const expenseId = expense.body.data._id || expense.body.data.id;

            const res = await request(app)
                .delete(`/api/expenses/${expenseId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toEqual(200);

            // Verify deletion
            const check = await request(app)
                .get(`/api/expenses/${expenseId}`)
                .set('Authorization', `Bearer ${token}`);

            // Assuming get by ID returns 404 if not found
            expect(check.statusCode).toEqual(404);
        });
    });
});
