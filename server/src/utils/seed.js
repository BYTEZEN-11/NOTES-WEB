'use strict';

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User.model');
const Note = require('../models/Note.model');
const logger = require('../config/logger');

const DEMO_EMAIL = 'demo@notes.app';

const sampleNotes = [
  { title: 'Welcome to your notes!', content: 'Click the + button to create a new note.', color: 'blue', isPinned: true, tags: ['welcome', 'guide'] },
  { title: 'Grocery list', content: '- Milk\n- Bread\n- Eggs\n- Coffee', color: 'green', tags: ['shopping'] },
  { title: 'Meeting notes', content: 'Q3 planning — discuss roadmap, hires, and Q4 goals.', color: 'yellow', isPinned: true, tags: ['work', 'meeting'] },
  { title: 'Reading list', content: 'Designing Data-Intensive Apps — Kleppmann\nClean Code — Martin', color: 'purple', tags: ['books'] },
  { title: 'Weekend plan', content: 'Hike, brunch, fix bike, call mom.', color: 'orange', tags: ['personal'] },
  { title: 'Ideas', content: 'Side project: a CLI for cleaning up local git branches.', color: 'pink', tags: ['ideas', 'dev'] },
];

(async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Refusing to seed in production. Unset NODE_ENV=production to run.');
    }

    await connectDB();

    const existing = await User.findOne({ email: DEMO_EMAIL });
    if (existing) {
      await Note.deleteMany({ owner: existing._id });
      await User.deleteOne({ _id: existing._id });
      logger.info(`Removed previous demo user + ${existing._id}`);
    }

    const user = await User.create({
      name: 'Demo User',
      email: DEMO_EMAIL,
      password: 'password123',
    });

    await Note.insertMany(sampleNotes.map((n) => ({ ...n, owner: user._id })));

    logger.info(`✅ Seeded ${sampleNotes.length} notes for ${DEMO_EMAIL} (password: password123)`);
  } catch (err) {
    logger.error(err.message || err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();