import Expense from '../models/Expense.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = asyncHandler(async (req, res, next) => {
    req.body.user = req.user.id;

    const expense = await Expense.create(req.body);

    res.status(201).json({
        success: true,
        data: expense,
    });
});

// @desc    Get all expenses with filters and pagination
// @route   GET /api/expenses
// @access  Private
export const getExpenses = asyncHandler(async (req, res, next) => {
    const { startDate, endDate, category, paymentMethod, page, limit } = req.query;
    const query = { user: req.user.id };

    // Date Filter
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }

    // Category Filter
    if (category) {
        query.category = category;
    }

    // Payment Method Filter
    if (paymentMethod) {
        query.paymentMethod = paymentMethod;
    }

    // Pagination
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const startIndex = (pageNum - 1) * limitNum;
    const total = await Expense.countDocuments(query);

    const expenses = await Expense.find(query)
        .populate('category', 'name icon color')
        .sort({ date: -1 })
        .skip(startIndex)
        .limit(limitNum);

    const pagination = {};

    if (startIndex + expenses.length < total) {
        pagination.next = {
            page: pageNum + 1,
            limit: limitNum
        };
    }

    if (startIndex > 0) {
        pagination.prev = {
            page: pageNum - 1,
            limit: limitNum
        };
    }

    res.status(200).json({
        success: true,
        count: expenses.length,
        total,
        pagination,
        data: expenses,
    });
});

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
export const getExpense = asyncHandler(async (req, res, next) => {
    const expense = await Expense.findById(req.params.id).populate('category');

    if (!expense) {
        return next(new ApiError(404, `Expense not found with id of ${req.params.id}`));
    }

    // Make sure user owns expense
    if (expense.user.toString() !== req.user.id) {
        return next(new ApiError(403, `User not authorized to update this expense`));
    }

    res.status(200).json({
        success: true,
        data: expense,
    });
});

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = asyncHandler(async (req, res, next) => {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
        return next(new ApiError(404, `Expense not found with id of ${req.params.id}`));
    }

    // Make sure user owns expense
    if (expense.user.toString() !== req.user.id) {
        return next(new ApiError(403, `User not authorized to update this expense`));
    }

    expense = await Expense.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        success: true,
        data: expense,
    });
});

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = asyncHandler(async (req, res, next) => {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
        return next(new ApiError(404, `Expense not found with id of ${req.params.id}`));
    }

    // Make sure user owns expense
    if (expense.user.toString() !== req.user.id) {
        return next(new ApiError(403, `User not authorized to delete this expense`));
    }

    await expense.deleteOne();

    res.status(200).json({
        success: true,
        data: {},
    });
});
