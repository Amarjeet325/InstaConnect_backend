const uploadService = require('../services/uploadService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.uploadFile = asyncHandler(async (req, res) => {
  const data = await uploadService.uploadMedia(req.file);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'File uploaded successfully',
    data
  });
});

exports.deleteFile = asyncHandler(async (req, res) => {
  const resourceType = req.query.resourceType === 'video' ? 'video' : 'image';
  const result = await uploadService.deleteMedia(req.params.publicId, resourceType);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'File deleted successfully',
    data: result
  });
});
