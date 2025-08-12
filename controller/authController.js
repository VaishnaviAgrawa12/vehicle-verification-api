const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register Controller
exports.registerUser = async (req, res) => {
  const { name, email, password, mobile } = req.body;

  if (!name || !email || !password || !mobile) {
    return res.status(400).json({
      status: 400,
      success: false,
      message: 'All fields are required',
      result: null,
    });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(409).json({
        status: 409,
        success: false,
        message: 'User already exists with this email',
        result: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      mobile,
    });

    const savedUser = await newUser.save();
    console.log("User saved:", savedUser);

    res.status(201).json({
      status: 201,
      success: true,
      message: 'User registered successfully',
      result: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        mobile: savedUser.mobile,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: 500,
      success: false,
      message: 'Server error while registering user',
      result: null,
    });
  }
};

// Login Controller
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      status: 400,
      success: false,
      message: 'Email and password are required',
      result: null,
    });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({
        status: 401,
        success: false,
        message: 'Invalid credentials',
        result: null,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        success: false,
        message: 'Invalid credentials',
        result: null,
      });
    }

    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    res.status(200).json({
      status: 200,
      success: true,
      message: 'Login successful',
      result: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
        },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: 500,
      success: false,
      message: 'Server error while logging in',
      result: null,
    });
  }
};



exports.getUserProfile = (req, res) => {
  try {

    const { exp, iat, ...safeUser } = req.user;

    const token = jwt.sign(safeUser, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({
      status: 200,
      message: "Access granted to protected route. New token generated.",
      user: safeUser,
      token,
    });
  } catch (error) {
    console.error("Profile error:", error.message);
    res.status(500).json({ status: 500, message: "Server error" });
  }
};
