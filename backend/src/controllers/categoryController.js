import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// @desc    Get all categories for a user
// @route   GET /api/categories
// @access  Private
export const getCategories = asyncHandler(async (req, res, next) => {
    const categories = await Category.find({ user: req.user.id });

    res.status(200).json({
        success: true,
        count: categories.length,
        data: categories,
    });
});

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private
export const createCategory = asyncHandler(async (req, res, next) => {
    req.body.user = req.user.id;

    const category = await Category.create(req.body);

    res.status(201).json({
        success: true,
        data: category,
    });
});
