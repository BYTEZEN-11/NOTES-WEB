'use strict';

const { StatusCodes } = require('http-status-codes');
const noteService = require('../services/note.service');
const success = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const Note = require('../models/Note.model');

exports.list = asyncHandler(async (req, res) => {
  const data = await noteService.listNotes(req.user._id, req.query);
  return success(res, StatusCodes.OK, 'Notes fetched', data);
});

exports.listTags = asyncHandler(async (req, res) => {
  const tags = await noteService.listTags(req.user._id);
  return success(res, StatusCodes.OK, 'Tags fetched', { tags });
});

exports.colors = asyncHandler(async (req, res) => {
  return success(res, StatusCodes.OK, 'Color palette', { colors: Note.ALLOWED_COLORS });
});

exports.get = asyncHandler(async (req, res) => {
  const note = await noteService.getNote(req.user._id, req.params.id);
  return success(res, StatusCodes.OK, 'Note fetched', { note });
});

exports.create = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body);
  return success(res, StatusCodes.CREATED, 'Note created', { note });
});

exports.update = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(
    req.user._id,
    req.params.id,
    req.body,
    req.headers['if-match'] || req.body.expectedUpdatedAt
  );
  return success(res, StatusCodes.OK, 'Note updated', { note });
});

exports.togglePin = asyncHandler(async (req, res) => {
  const note = await noteService.togglePin(
    req.user._id,
    req.params.id,
    req.body.isPinned
  );
  return success(res, StatusCodes.OK, 'Pin status updated', { note });
});

exports.remove = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.user._id, req.params.id);
  return success(res, StatusCodes.OK, 'Note deleted');
});
