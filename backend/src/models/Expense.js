import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: [true, 'Please add an amount'],
    },
    category: {
        type: mongoose.Schema.ObjectId,
        ref: 'Category',
        required: [true, 'Please add a category'],
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'credit_card', 'debit_card', 'upi', 'wallet'],
        required: [true, 'Please add a payment method'],
        default: 'cash',
    },
    date: {
        type: Date,
        default: Date.now,
    },
    notes: {
        type: String,
        maxlength: 500,
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
    },
    syncStatus: {
        type: String,
        enum: ['synced', 'pending', 'failed'],
        default: 'synced',
    },
    localId: {
        type: String, // ID from the mobile app's local database
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Index for getting expenses by user and date range (common query)
expenseSchema.index({ user: 1, date: -1 });

export default mongoose.model('Expense', expenseSchema);
