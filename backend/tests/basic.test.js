import request from 'supertest';
import app from '../index.js';

describe('Basic Test', () => {
    it('should return 200 health check', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toEqual(200);
        expect(res.body.status).toEqual('API is running');
    });
});
