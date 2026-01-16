import crypto from 'crypto';
import User from '../models/User.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import jwt from 'jsonwebtoken';

// Default categories to seed
const DEFAULT_CATEGORIES = [
    { name: 'Food', icon: 'fast-food', color: '#FF5733', budgetLimit: 0 },
    { name: 'Transport', icon: 'car', color: '#33C1FF', budgetLimit: 0 },
    { name: 'Shopping', icon: 'cart', color: '#8E44AD', budgetLimit: 0 },
    { name: 'Rent', icon: 'home', color: '#27AE60', budgetLimit: 0 },
    { name: 'Entertainment', icon: 'game-controller', color: '#F39C12', budgetLimit: 0 },
    { name: 'Health', icon: 'medkit', color: '#E74C3C', budgetLimit: 0 },
    { name: 'Others', icon: 'ellipsis-horizontal', color: '#BDC3C7', budgetLimit: 0 },
];

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
    const { name, email, password, currency, monthlyBudget } = req.body;

    // Create user
    const user = await User.create({
        name,
        email,
        password,
        currency,
        monthlyBudget,
    });

    // Seed default categories for this user
    // We use user: null in the schema for 'System defaults' but the requirement says "Seed default categories on first user creation".
    // Usually this means copying them for the user so they can edit them, or linking to system defaults.
    // Given "User (My Categories)" usually implies ownership. I'll create COPIES of defaults for the user.
    // Actually, standard practice for "Seed default categories" is to create them specifically for the user so they can be modified/deleted.

    const categoriesToInsert = DEFAULT_CATEGORIES.map(cat => ({
        ...cat,
        user: user._id,
        isDefault: true // Marking them as originally default, though they belong to user now.
    }));

    await Category.insertMany(categoriesToInsert);

    sendTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    // Validate emil & password
    if (!email || !password) {
        return next(new ApiError(400, 'Please provide an email and password'));
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return next(new ApiError(401, 'Invalid credentials'));
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        return next(new ApiError(401, 'Invalid credentials'));
    }

    sendTokenResponse(user, 200, res);
});

// @desc    Refresh Token
// @route   POST /api/auth/refresh
// @access  Public
export const refresh = asyncHandler(async (req, res, next) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return next(new ApiError(401, 'No refresh token provided'));
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        const user = await User.findById(decoded.id);

        if (!user) {
            return next(new ApiError(404, 'User not found'));
        }

        const accessToken = user.getSignedJwtToken();
        const newRefreshToken = user.getRefreshToken();

        res.status(200).json({
            success: true,
            accessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        return next(new ApiError(401, 'Invalid refresh token'));
    }
});


// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();
    const refreshToken = user.getRefreshToken();

    res.status(statusCode).json({
        success: true,
        data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            currency: user.currency,
            monthlyBudget: user.monthlyBudget,
            accessToken: token,
            refreshToken
        },
    });
};
