# PocketExpense+ 💰

A comprehensive, modern expense tracking application featuring a React Native mobile app and a Node.js/Express backend.

![App Icon](mobile/assets/icon.png)

## ✨ Features

- **Authentication**: Secure login/register with JWT and refresh tokens.
- **Expense Tracking**: Add, edit, delete expenses with categories and notes.
- **Analytics**: Beautiful charts for spending trends, category breakdown, and monthly summaries.
- **Offline Support**: Queue actions when offline and sync automatically when connected.
- **Budget Alerts**: Push notifications when approaching or exceeding monthly budgets.
- **Smart Insights**: Month-over-month comparisons and spending habits.
- **Dark Mode**: Sleek, modern dark UI for visual comfort.

## 🛠️ Tech Stack

### Mobile App
- **Framework**: React Native (Expo SDK 51)
- **State Management**: Redux Toolkit + RTK Query
- **Navigation**: React Navigation v6
- **Storage**: AsyncStorage
- **Charts**: react-native-chart-kit
- **Animations**: react-native-reanimated

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Security**: Helmet, CORS, bcryptjs
- **Testing**: Jest, Supertest

## 🚀 Quick Start

### Backend Setup
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` file (see `backend/README.md`).
4. Start server:
   ```bash
   npm run dev
   ```

### Mobile Setup
1. Navigate to `mobile`:
   ```bash
   cd mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start Expo:
   ```bash
   npm start
   ```
4. Scan QR code with Expo Go app or run on emulator.

## 📂 Project Structure

```
PocketExpense+
├── backend/          # Node.js API
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
├── mobile/           # React Native App
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── navigation/
│   │   ├── screens/
│   │   └── ...
```
