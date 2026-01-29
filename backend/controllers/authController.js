import User from '../models/User.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { generateInsuranceId } from '../utils/generateInsuranceId.js';

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
    try {
        const { email, password, name, phone, age, gender, income, language, state, occupation, medicalHistory } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Generate unique App Insurance ID
        let appInsuranceId;
        let idExists = true;

        while (idExists) {
            appInsuranceId = generateInsuranceId();
            idExists = await User.findOne({ appInsuranceId });
        }

        // Create user
        const user = await User.create({
            appInsuranceId,
            email,
            password,
            name,
            phone,
            age,
            gender,
            income,
            language: language || 'en',
            state,
            occupation,
            medicalHistory: medicalHistory || []
        });

        if (user) {
            res.status(201).json({
                success: true,
                data: {
                    _id: user._id,
                    appInsuranceId: user.appInsuranceId,
                    name: user.name,
                    email: user.email,
                    age: user.age,
                    gender: user.gender,
                    language: user.language,
                    token: generateToken(user._id)
                },
                message: 'Registration successful'
            });
        }
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact support.'
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        res.json({
            success: true,
            data: {
                _id: user._id,
                appInsuranceId: user.appInsuranceId,
                name: user.name,
                email: user.email,
                age: user.age,
                gender: user.gender,
                language: user.language,
                token: generateToken(user._id)
            },
            message: 'Login successful'
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('documents');

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile',
            error: error.message
        });
    }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
    try {
        const { name, phone, age, gender, income, language, state, occupation, medicalHistory } = req.body;

        const user = await User.findById(req.user._id);

        if (user) {
            user.name = name || user.name;
            user.phone = phone || user.phone;
            user.age = age || user.age;
            user.gender = gender || user.gender;
            user.income = income || user.income;
            user.language = language || user.language;
            user.state = state || user.state;
            user.occupation = occupation || user.occupation;

            if (medicalHistory) {
                user.medicalHistory = medicalHistory;
            }

            const updatedUser = await user.save();

            res.json({
                success: true,
                data: {
                    _id: updatedUser._id,
                    appInsuranceId: updatedUser.appInsuranceId,
                    name: updatedUser.name,
                    email: updatedUser.email,
                    age: updatedUser.age,
                    gender: updatedUser.gender,
                    income: updatedUser.income,
                    language: updatedUser.language,
                    state: updatedUser.state,
                    occupation: updatedUser.occupation,
                    medicalHistory: updatedUser.medicalHistory
                },
                message: 'Profile updated successfully'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
};
