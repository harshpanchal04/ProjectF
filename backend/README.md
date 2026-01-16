# PocketExpense+ Backend

Node.js + Express + MongoDB backend API for the PocketExpense+ application.

## 🛠️ Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/pocketexpense
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=15m
   JWT_REFRESH_SECRET=your_refresh_secret_key
   JWT_REFRESH_EXPIRE=7d
   ```

3. **Run Server**:
   - Dev: `npm run dev`
   - Prod: `npm start`
   - Test: `npm test`

## 📚 API Endpoints

### Auth
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh-token` - Refresh access token

### Expenses
- `GET /api/expenses` - Get all expenses (pagination support)
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Analytics
- `GET /api/analytics/summary` - Monthly totals and stats
- `GET /api/analytics/breakdown` - Category-wise spending
- `GET /api/analytics/trends` - 6-month spending trend
- `GET /api/analytics/insights` - Smart spending insights

## 🧪 Testing

Run unit and integration tests:
```bash
npm test
```
Tests use `mongodb-memory-server` and `supertest`.
