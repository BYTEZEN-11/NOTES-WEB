'use strict';

const Reminder = require('./model');
const Note = require('../../models/Note.model');
const ApiError = require('../../utils/ApiError');
const sseHub = require('../../shared/sseHub');
const logger = require('../../config/logger');

const isValidId = (id) => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);

exports.set = async (ownerId, noteId, reminderAt) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  const at = new Date(reminderAt);
  if (Number.isNaN(at.getTime())) throw ApiError.badRequest('Invalid reminderAt');
  const note = await Note.findOne({ _id: noteId, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  await Reminder.findOneAndUpdate(
    { owner: ownerId, noteId },
    { $set: { reminderAt: at, notifiedAt: null } },
    { upsert: true, new: true }
  );
  note.reminderAt = at;
  await note.save();
  return { noteId: String(noteId), reminderAt: at };
};

exports.clear = async (ownerId, noteId) => {
  if (!isValidId(noteId)) throw ApiError.badRequest('Invalid noteId');
  const r = await Reminder.findOneAndDelete({ owner: ownerId, noteId });
  await Note.updateOne({ _id: noteId, owner: ownerId }, { $set: { reminderAt: null } });
  return { noteId: String(noteId), existed: !!r };
};

exports.upcoming = async (ownerId) => {
  const items = await Reminder.find({ owner: ownerId, reminderAt: { $gte: new Date() } }).sort({ reminderAt: 1 }).limit(50).lean();
  return items.map((r) => ({ _id: String(r._id), noteId: String(r.noteId), reminderAt: r.reminderAt, notifiedAt: r.notifiedAt }));
};

let intervalId = null;
exports.installCron = () => {
  if (intervalId) return;
  intervalId = setInterval(async () => {
    try {
      const due = await Reminder.find({ reminderAt: { $lte: new Date() }, notifiedAt: null }).limit(50);
      for (const r of due) {
        try { sseHub.publish(String(r.owner), 'reminder', { noteId: String(r.noteId), reminderAt: r.reminderAt }); } catch {}
        r.notifiedAt = new Date();
        await r.save();
      }
    } catch (err) {
      logger.warn('reminder cron tick failed:', err.message);
    }
  }, 60_000);
  intervalId.unref?.();
};