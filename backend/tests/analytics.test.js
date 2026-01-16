import request from 'supertest';
import app from '../index.js';
import { connect, closeDatabase, clearDatabase } from './utils/test-db.js';
import Category from '../src/models/Category.js';

beforeAll(async () => {
    await connect();
});
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('Analytics Endpoints', () => {
    let token;

    beforeEach(async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Analytics User',
                email: 'analytics@example.com',
                password: 'password123'
            });
        token = res.body.token;
    });

    it('should return correct summary', async () => {
        const category = await Category.findOne({ user: null }); // Get a default system category if user specific is not ready, or create one. 
        // Actually, user specific categories are seeded on register. 
        const userCategory = await Category.findOne({ name: 'Food' }); // let's find one by name since we know defaults

        // Add some expenses
        await request(app).post('/api/expenses').set('Authorization', `Bearer ${token}`).send({
            amount: 100, category: userCategory._id, date: new Date(), paymentMethod: 'cash'
        });
        await request(app).post('/api/expenses').set('Authorization', `Bearer ${token}`).send({
            amount: 200, category: userCategory._id, date: new Date(), paymentMethod: 'credit_card'
        });

        const res = await request(app)
            .get('/api/analytics/summary')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.data.totalExpenses).toEqual(300);
        expect(res.body.data.expenseCount).toEqual(2);
    });

    it('should return category breakdown', async () => {
        const userCategory = await Category.findOne({ name: 'Food' });

        await request(app).post('/api/expenses').set('Authorization', `Bearer ${token}`).send({
            amount: 100, category: userCategory._id, date: new Date(), paymentMethod: 'cash'
        });

        const res = await request(app)
            .get('/api/analytics/breakdown')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.data[0].category).toEqual('Food');
        expect(res.body.data[0].amount).toEqual(100);
    });
});
