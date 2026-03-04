const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

const SECRET = process.env.JWT_SECRET;


// =============================
// REGISTER USER
// =============================
router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    // check if user exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({
      message: "User registered successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: "Server error",
      error: error.message
    });

  }

});


// =============================
// LOGIN USER
// =============================
router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    // check user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    // generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email
      },
      SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (error) {

    res.status(500).json({
      message: "Server error",
      error: error.message
    });

  }

});


// =============================
// GET USER PROFILE
// =============================
router.get("/profile", authenticate, async (req, res) => {

  try {

    const user = await User
      .findById(req.user.id)
      .select("-password");

    res.json(user);

  } catch (error) {

    res.status(500).json({
      message: "Server error",
      error: error.message
    });

  }

});


// =============================
// EXPORT ROUTER
// =============================
module.exports = router;