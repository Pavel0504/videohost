import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import ffmpeg from 'fluent-ffmpeg';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'https://videohost-owl.netlify.app';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || origin === FRONTEND_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', FRONTEND_ORIGIN);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

app.use(express.json());

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const THUMBS_DIR = path.join(__dirname, 'uploads', '.thumbnails');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(THUMBS_DIR)) {
  fs.mkdirSync(THUMBS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userId = req.user && req.user.id ? req.user.id : 'anonymous';
    const userDir = path.join(UPLOADS_DIR, userId);

    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }

    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const sanitizedFileName = (file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${timestamp}_${sanitizedFileName}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedPrefixes = ['video/', 'image/'];
    const allowedExact = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];

    const mimetype = file.mimetype || '';

    const ok =
      allowedPrefixes.some(p => mimetype.startsWith(p)) ||
      allowedExact.includes(mimetype);

    if (ok) cb(null, true);
    else cb(new Error('Invalid file type'), false);
  }
});

function logOperation(entry) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    ...entry
  }));
}

async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logOperation({
        operation: 'auth',
        details: 'Missing or invalid authorization header',
        success: false
      });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.replace('Bearer ', '');

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data || !data.user) {
      logOperation({
        operation: 'auth',
        details: 'Invalid or expired token',
        success: false
      });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    req.user = data.user;
    next();
  } catch (error) {
    logOperation({
      operation: 'auth',
      details: `Authentication error: ${error.message}`,
      success: false
    });
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function generateImagePreview(sourcePath, previewPath) {
  try {
    await sharp(sourcePath)
      .resize(320, 240, {
        fit: 'cover',
        position: 'center'
      })
      .webp({ quality: 80 })
      .toFile(previewPath);
    return true;
  } catch (err) {
    logOperation({
      operation: 'preview-generation',
      details: `Image preview generation failed: ${err.message}`,
      success: false
    });
    return false;
  }
}

async function generateVideoPreview(sourcePath, previewPath) {
  return new Promise((resolve) => {
    ffmpeg(sourcePath)
      .screenshots({
        timestamps: ['5%'],
        filename: path.basename(previewPath),
        folder: path.dirname(previewPath),
        size: '320x240'
      })
      .on('end', () => {
        resolve(true);
      })
      .on('error', (err) => {
        logOperation({
          operation: 'preview-generation',
          details: `Video preview generation failed: ${err.message}`,
          success: false
        });
        resolve(false);
      });
  });
}

function getPreviewFileName(originalFileName) {
  const ext = path.extname(originalFileName);
  const base = path.basename(originalFileName, ext);
  return `${base}_thumb.webp`;
}

app.post('/api/upload',
  authenticateUser,
  (req, res, next) => {
    upload.single('file')(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        logOperation({
          operation: 'upload',
          userId: req.user?.id,
          details: `Multer error: ${err.message}`,
          success: false
        });
        return res.status(400).json({ error: err.message });
      } else if (err) {
        logOperation({
          operation: 'upload',
          userId: req.user?.id,
          details: `Upload error: ${err.message}`,
          success: false
        });
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        logOperation({
          operation: 'upload',
          userId: req.user.id,
          details: 'No file provided',
          success: false
        });
        return res.status(400).json({ error: 'No file provided' });
      }

      const apiUrl = process.env.API_URL || `http://localhost:${PORT}`;
      const filePath = `${apiUrl}/api/stream/${req.user.id}/${req.file.filename}`;

      let previewPath = null;

      if (req.file.mimetype.startsWith('image/')) {
        const previewFileName = getPreviewFileName(req.file.filename);
        const thumbPath = path.join(THUMBS_DIR, req.user.id, previewFileName);

        const thumbDir = path.dirname(thumbPath);
        if (!fs.existsSync(thumbDir)) {
          fs.mkdirSync(thumbDir, { recursive: true });
        }

        const success = await generateImagePreview(req.file.path, thumbPath);
        if (success) {
          previewPath = `${apiUrl}/api/preview/${req.user.id}/${previewFileName}`;
        }
      } else if (req.file.mimetype.startsWith('video/')) {
        const previewFileName = getPreviewFileName(req.file.filename);
        const thumbPath = path.join(THUMBS_DIR, req.user.id, previewFileName);

        const thumbDir = path.dirname(thumbPath);
        if (!fs.existsSync(thumbDir)) {
          fs.mkdirSync(thumbDir, { recursive: true });
        }

        const success = await generateVideoPreview(req.file.path, thumbPath);
        if (success) {
          previewPath = `${apiUrl}/api/preview/${req.user.id}/${previewFileName}`;
        }
      }

      logOperation({
        operation: 'upload',
        userId: req.user.id,
        details: `File uploaded successfully: ${req.file.filename}`,
        success: true
      });

      return res.json({
        success: true,
        filePath,
        previewPath,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (error) {
      logOperation({
        operation: 'upload',
        userId: req.user?.id,
        details: `Upload error: ${error.message}`,
        success: false
      });
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.get('/api/preview/:userId/:fileName', (req, res) => {
  try {
    const { userId, fileName } = req.params;
    const previewPath = path.join(THUMBS_DIR, userId, fileName);

    if (!fs.existsSync(previewPath)) {
      return res.status(404).json({ error: 'Preview not found' });
    }

    const fileStream = fs.createReadStream(previewPath);
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    fileStream.pipe(res);

    logOperation({
      operation: 'preview-stream',
      details: `Preview served: ${userId}/${fileName}`,
      success: true
    });
  } catch (error) {
    logOperation({
      operation: 'preview-stream',
      details: `Preview stream error: ${error.message}`,
      success: false
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/files/:userId/:fileName', authenticateUser, (req, res) => {
  try {
    const { userId, fileName } = req.params;

    if (userId !== req.user.id) {
      logOperation({
        operation: 'delete',
        userId: req.user.id,
        details: `Unauthorized access attempt to file: ${userId}/${fileName}`,
        success: false
      });
      return res.status(403).json({ error: 'Unauthorized to delete this file' });
    }

    const filePath = path.join(UPLOADS_DIR, userId, fileName);

    if (!fs.existsSync(filePath)) {
      logOperation({
        operation: 'delete',
        userId: req.user.id,
        details: `File not found: ${userId}/${fileName}`,
        success: false
      });
      return res.status(404).json({ error: 'File not found' });
    }

    fs.unlinkSync(filePath);

    const previewFileName = getPreviewFileName(fileName);
    const previewPath = path.join(THUMBS_DIR, userId, previewFileName);
    if (fs.existsSync(previewPath)) {
      try {
        fs.unlinkSync(previewPath);
      } catch (err) {
        logOperation({
          operation: 'delete',
          userId: req.user.id,
          details: `Preview deletion failed: ${err.message}`,
          success: false
        });
      }
    }

    logOperation({
      operation: 'delete',
      userId: req.user.id,
      details: `File deleted successfully: ${userId}/${fileName}`,
      success: true
    });

    return res.json({ success: true });
  } catch (error) {
    logOperation({
      operation: 'delete',
      userId: req.user?.id,
      details: `Delete error: ${error.message}`,
      success: false
    });
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/stream/:userId/:fileName', (req, res) => {
  try {
    const { userId, fileName } = req.params;
    const filePath = path.join(UPLOADS_DIR, userId, fileName);

    if (!fs.existsSync(filePath)) {
      logOperation({
        operation: 'stream',
        details: `File not found: ${userId}/${fileName}`,
        success: false
      });
      return res.status(404).json({ error: 'File not found' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    const ext = path.extname(fileName).toLowerCase().substring(1);
    const contentTypes = {
      'mp4': 'video/mp4',
      'webm': 'video/webm',
      'mkv': 'video/x-matroska',
      'avi': 'video/x-msvideo',
      'mov': 'video/quicktime',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'txt': 'text/plain',
    };

    const contentType = contentTypes[ext] || 'application/octet-stream';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10) || 0;
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = (end - start) + 1;

      const fileStream = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });

      fileStream.pipe(res);

      logOperation({
        operation: 'stream',
        details: `Streaming file with range: ${userId}/${fileName}`,
        success: true
      });
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      logOperation({
        operation: 'stream',
        details: `Streaming file: ${userId}/${fileName}`,
        success: true
      });
    }
  } catch (error) {
    logOperation({
      operation: 'stream',
      details: `Stream error: ${error.message}`,
      success: false
    });
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  if (err && err.message && err.message.includes('CORS')) {
    return res.status(403).json({ error: 'CORS error: origin not allowed' });
  }
  console.error('Unhandled error', err);
  return res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  logOperation({
    operation: 'startup',
    details: `Server started on port ${PORT}`,
    success: true
  });
});

const FIVE_HOURS = 5 * 60 * 60 * 1000;

server.setTimeout(FIVE_HOURS);
server.keepAliveTimeout = FIVE_HOURS;
server.headersTimeout = FIVE_HOURS + 1000;

export default app;
