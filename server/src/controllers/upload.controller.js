import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { config } from '../config/index.js';
import { badRequest } from '../utils/httpError.js';
import { ok } from '../utils/response.js';
import { wrap } from '../middleware/errorHandler.js';

const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'audio/mpeg': '.mp3',
  'audio/wav': '.wav',
  'video/mp4': '.mp4',
};

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const sub = file.mimetype.startsWith('image/')
      ? 'images'
      : file.mimetype.startsWith('audio/')
        ? 'audio'
        : 'video';
    const dir = path.join(config.uploadDir, sub);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(req, file, cb) {
    // 不采用用户原始文件名：避免路径穿越与同名覆盖
    const ext = ALLOWED[file.mimetype] || '';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

export const uploader = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (!ALLOWED[file.mimetype]) {
      return cb(badRequest('仅支持 jpg/png/webp 图片与 mp3/wav/mp4 音视频'));
    }
    cb(null, true);
  },
});

export const upload = wrap(async (req, res) => {
  if (!req.file) throw badRequest('未收到文件');
  const rel = `/uploads/${path.basename(path.dirname(req.file.path))}/${req.file.filename}`;
  ok(
    res,
    {
      url: rel,
      size: req.file.size,
      mimetype: req.file.mimetype,
      originalname: path.basename(req.file.originalname).slice(0, 120),
    },
    '上传成功'
  );
});
