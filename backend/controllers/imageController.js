const { isValidObjectId } = require("mongoose");
const Image = require("../models/Image");

// POST /api/v1/auth/upload-image  (multipart field "image")
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const image = await Image.create({
      data: req.file.buffer,
      contentType: req.file.mimetype,
      size: req.file.size,
    });
    const imageUrl = `${req.protocol}://${req.get("host")}/api/v1/images/${image._id}`;
    res.status(200).json({ imageUrl });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/images/:id
exports.getImage = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(404).end();
    const image = await Image.findById(req.params.id).lean();
    if (!image) return res.status(404).end();
    res.set("Content-Type", image.contentType);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    res.send(image.data.buffer ? Buffer.from(image.data.buffer) : image.data);
  } catch (err) {
    next(err);
  }
};
