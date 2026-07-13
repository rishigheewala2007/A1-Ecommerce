const upload = require('../config/multer');

const uploadSingleImage = (req, res, next) => {
  const uploadProcess = upload.single('image');

  uploadProcess(req, res, function (err) {
    if (err) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(400).json({ success: false, message: err.message });
      }
      return res.status(400).render('404', { message: err.message });
    }
    next();
  });
};

module.exports = {
  uploadSingleImage
};
