const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  registerUser,
  loginUser,
  getUserInfo,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const { uploadImage } = require("../controllers/imageController");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/getUser", protect, getUserInfo);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

// public: used during sign-up before the user has a token
router.post("/upload-image", upload.single("image"), uploadImage);

module.exports = router;
