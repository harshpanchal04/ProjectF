import Expense from '../models/Expense.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import mongoose from 'mongoose';

// @desc    Get analytics summary
// @route   GET /api/analytics/summary
// @access  Private
export const getAnalyticsSummary = asyncHandler(async (req, res, next) => {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // Total Spent (All time)
    const totalSpentResult = await Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    const totalSpent = totalSpentResult[0] ? totalSpentResult[0].total : 0;
    const expenseCount = totalSpentResult[0] ? totalSpentResult[0].count : 0;

    // Monthly Spent
    const monthlySpentResult = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlySpent = monthlySpentResult[0] ? monthlySpentResult[0].total : 0;

    // Top Category (All time)
    const topCategoryResult = await Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryDetails' } },
        { $unwind: '$categoryDetails' }
    ]);

    const topCategory = topCategoryResult[0] ? {
        name: topCategoryResult[0].categoryDetails.name,
        total: topCategoryResult[0].total
    } : null;

    // Payment Method Breakdown
    const paymentMethods = await Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$paymentMethod', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);


    res.status(200).json({
        success: true,
        data: {
            totalSpent,
            monthlySpent,
            expenseCount,
            topCategory,
            paymentMethods: paymentMethods.map(pm => ({ method: pm._id, total: pm.total, count: pm.count })),
        },
    });
});

// @desc    Get category breakdown
// @route   GET /api/analytics/category-breakdown
// @access  Private
export const getCategoryBreakdown = asyncHandler(async (req, res, next) => {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const breakdown = await Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryDetails' } },
        { $unwind: '$categoryDetails' },
        { $project: { name: '$categoryDetails.name', color: '$categoryDetails.color', total: 1 } },
        { $sort: { total: -1 } }
    ]);

    const totalSpent = breakdown.reduce((acc, curr) => acc + curr.total, 0);

    const data = breakdown.map(item => ({
        category: item.name,
        color: item.color,
        amount: item.total,
        percentage: totalSpent === 0 ? 0 : Math.round((item.total / totalSpent) * 100)
    }));

    res.status(200).json({
        success: true,
        data,
    });
});

// @desc    Get spending trends (last 6 months)
// @route   GET /api/analytics/trends
// @access  Private
export const getTrends = asyncHandler(async (req, res, next) => {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const date = new Date();
    date.setMonth(date.getMonth() - 6);

    const trends = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: date } } },
        {
            $group: {
                _id: {
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                total: { $sum: '$amount' }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format for frontend (e.g., "Jan 2024")
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const formattedTrends = trends.map(t => ({
        month: `${months[t._id.month - 1]} ${t._id.year}`,
        amount: t.total
    }));

    res.status(200).json({
        success: true,
        data: formattedTrends
    });
});

// @desc    Get smart insights
// @route   GET /api/analytics/insights
// @access  Private
export const getInsights = asyncHandler(async (req, res, next) => {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Compare total spending
    const currentMonthTotal = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: currentMonthStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const lastMonthTotal = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const currTotal = currentMonthTotal[0]?.total || 0;
    const prevTotal = lastMonthTotal[0]?.total || 0;

    const insights = [];

    if (prevTotal > 0) {
        const percentChange = Math.round(((currTotal - prevTotal) / prevTotal) * 100);
        if (percentChange > 0) {
            insights.push(`You have spent ${percentChange}% more this month compared to last month.`);
        } else if (percentChange < 0) {
            insights.push(`Great job! You spent ${Math.abs(percentChange)}% less this month compared to last month.`);
        } else {
            insights.push(`Your spending is the same as last month.`);
        }
    }

    // Check top category increase
    const currentMonthCat = await Expense.aggregate([
        { $match: { user: userId, date: { $gte: currentMonthStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
        { $unwind: '$cat' }
    ]);

    if (currentMonthCat.length > 0) {
        insights.push(`Your highest spending category this month is ${currentMonthCat[0].cat.name} (${currentMonthCat[0].total}).`);
    }

    if (insights.length === 0) {
        insights.push("Keep tracking your expenses to generate insights!");
    }

    res.status(200).json({
        success: true,
        data: insights,
    });
});
