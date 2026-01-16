import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a category name'],
        trim: true,
    },
    icon: {
        type: String,
        default: 'help-circle', // Default icon name
    },
    color: {
        type: String,
        default: '#000000',
    },
    budgetLimit: {
        type: Number,
        default: 0,
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        default: null, // Null for default/global categories
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Prevent duplicate categories for the same user
categorySchema.index({ name: 1, user: 1 }, { unique: true });

export default mongoose.model('Category', categorySchema);
