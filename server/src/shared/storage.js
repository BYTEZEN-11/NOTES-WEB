'use strict';

const path = require('path');
const fs = require('fs');
const { tryRequire } = require('./optional');
const logger = require('../config/logger');

let backend = null;

function init() {
  if (backend) return backend;
  const localDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
  if (!fs.existsSync(localDir)) {
    try { fs.mkdirSync(localDir, { recursive: true }); } catch {}
  }

  const s3Client = tryRequire('@aws-sdk/client-s3');
  if (s3Client && process.env.AWS_S3_BUCKET) {
    const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = s3Client;
    const client = new S3Client({ region: process.env.AWS_REGION || 'us-east-1' });
    backend = {
      kind: 's3',
      async put(key, body, mime) {
        await client.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, Body: body, ContentType: mime }));
        return { key, url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}` };
      },
      async get(key) {
        const r = await client.send(new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }));
        return r.Body;
      },
      async remove(key) {
        await client.send(new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }));
      },
      key(name) { return `notes/${Date.now()}-${name}`; },
    };
    logger.info('storage: S3 backend initialized');
    return backend;
  }

  backend = {
    kind: 'local',
    async put(key, body) {
      const fp = path.join(localDir, key);
      await fs.promises.writeFile(fp, body);
      return { key, url: `/uploads/${key}` };
    },
    async get(key) {
      return fs.promises.readFile(path.join(localDir, key));
    },
    async remove(key) {
      try { await fs.promises.unlink(path.join(localDir, key)); } catch {}
    },
    key(name) { return `${Date.now()}-${name.replace(/[^a-zA-Z0-9._-]/g, '_')}`; },
  };
  logger.info('storage: local FS backend initialized');
  return backend;
}

module.exports = { init };