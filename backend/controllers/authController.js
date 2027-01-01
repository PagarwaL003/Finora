const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

// generate jwt token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// register user
exports.registerUser = async (req, res, next) => {
  const { fullName, email, password, profileImageUrl } = req.body || {};

  if (!fullName?.trim() || !password || !email) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address" });
  }
  if (password.length < MIN_PASSWORD) {
    return res
      .status(400)
      .json({ message: `Password must be at least ${MIN_PASSWORD} characters` });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      profileImageUrl: profileImageUrl || null,
    });

    res.status(201).json({ id: user._id, user, token: generateToken(user._id) });
  } catch (err) {
    next(err);
  }
};

// login user
exports.loginUser = async (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    res.status(200).json({ id: user._id, user, token: generateToken(user._id) });
  } catch (err) {
    next(err);
  }
};

// get user
exports.getUserInfo = async (req, res) => {
  // `protect` already loaded the user without the password
  res.status(200).json({ user: req.user });
};

// update profile (name / photo)
exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, profileImageUrl } = req.body || {};
    const update = {};
    if (fullName !== undefined) {
      if (!String(fullName).trim()) {
        return res.status(400).json({ message: "Full name cannot be empty" });
      }
      update.fullName = String(fullName).trim().slice(0, 80);
    }
    if (profileImageUrl !== undefined) update.profileImageUrl = profileImageUrl || null;

    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both current and new password are required" });
    }
    if (newPassword.length < MIN_PASSWORD) {
      return res
        .status(400)
        .json({ message: `New password must be at least ${MIN_PASSWORD} characters` });
    }

    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
};

// upload profile image (multer puts the file on req.file)
exports.uploadImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  res.status(200).json({ imageUrl });
};
