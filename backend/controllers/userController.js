import User from '../models/User.js';

/**
 * @desc    Get all users (admin only in future)
 * @route   GET /api/users
 * @access  Private
 */
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({ isActive: true }).select('-password');

        res.json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get users',
            error: error.message
        });
    }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:id
 * @access  Private
 */
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user',
            error: error.message
        });
    }
};

/**
 * @desc    Add medical history entry
 * @route   POST /api/users/medical-history
 * @access  Private
 */
export const addMedicalHistory = async (req, res) => {
    try {
        const { condition, diagnosedYear, currentStatus } = req.body;

        if (!condition) {
            return res.status(400).json({
                success: false,
                message: 'Condition is required'
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.medicalHistory.push({
            condition,
            diagnosedYear,
            currentStatus: currentStatus || 'active'
        });

        await user.save();

        res.status(201).json({
            success: true,
            data: user.medicalHistory,
            message: 'Medical history added successfully'
        });
    } catch (error) {
        console.error('Add medical history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add medical history',
            error: error.message
        });
    }
};

/**
 * @desc    Remove medical history entry
 * @route   DELETE /api/users/medical-history/:entryId
 * @access  Private
 */
export const removeMedicalHistory = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.medicalHistory = user.medicalHistory.filter(
            entry => entry._id.toString() !== req.params.entryId
        );

        await user.save();

        res.json({
            success: true,
            data: user.medicalHistory,
            message: 'Medical history entry removed'
        });
    } catch (error) {
        console.error('Remove medical history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove medical history',
            error: error.message
        });
    }
};
