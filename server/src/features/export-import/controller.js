'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.importNotes = asyncHandler(async (req, res) => {
  const result = await service.importNotes(req.user._id, req.file || req.body?.file);
  return success(res, 201, 'Imported', result);
});