const multer = require("multer");

// keep the file in memory; the controller stores it in MongoDB
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error("Only .jpeg, .jpg, .png and .webp formats are allowed");
    err.status = 400;
    cb(err, false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024, files: 1 } });

module.exports = upload;
