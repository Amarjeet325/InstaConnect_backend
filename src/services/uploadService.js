const fs = require('fs/promises');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const cleanupTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      // Ignore missing temp files; log unexpected unlink issues via caller if needed
    }
  }
};

const ensureCloudinaryConfigured = () => {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    throw new AppError('Media storage is not configured', 503);
  }
};

const uploadMedia = async (file) => {
  if (!file) {
    throw new AppError('No file uploaded', 400);
  }

  try {
    ensureCloudinaryConfigured();

    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'instaconnect/uploads',
      resource_type: 'auto'
    });

    return {
      public_id: result.public_id,
      url: result.secure_url,
      resource_type: result.resource_type,
      bytes: result.bytes
    };
  } finally {
    await cleanupTempFile(file.path);
  }
};

const deleteMedia = async (publicId, resourceType = 'image') => {
  if (!publicId) {
    throw new AppError('Media public_id is required', 400);
  }

  ensureCloudinaryConfigured();
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType
  });

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new AppError('Failed to delete media from storage', 502);
  }

  return result;
};

module.exports = {
  uploadMedia,
  deleteMedia,
  cleanupTempFile
};
