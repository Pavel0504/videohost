import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userId = req.user.id;
    const userDir = path.join(UPLOADS_DIR, userId);

    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }

    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${timestamp}_${sanitizedFileName}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'video/',
      'image/',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument',
      'text/plain',
    ];

    const isValid = allowedTypes.some(type =>
      file.mimetype.startsWith(type) || file.mimetype.includes(type)
    );

    if (isValid) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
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

    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      logOperation({
        operation: 'auth',
        details: 'Invalid or expired token',
        success: false
      });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    req.user = user;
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

app.post('/api/upload', authenticateUser, upload.single('file'), (req, res) => {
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

    logOperation({
      operation: 'upload',
      userId: req.user.id,
      details: `File uploaded successfully: ${req.file.filename}`,
      success: true
    });

    res.json({
      success: true,
      filePath,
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

    logOperation({
      operation: 'delete',
      userId: req.user.id,
      details: `File deleted successfully: ${userId}/${fileName}`,
      success: true
    });

    res.json({ success: true });
  } catch (error) {
    logOperation({
      operation: 'delete',
      userId: req.user?.id,
      details: `Delete error: ${error.message}`,
      success: false
    });
    res.status(500).json({ error: 'Internal server error' });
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
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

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
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  logOperation({
    operation: 'startup',
    details: `Server started on port ${PORT}`,
    success: true
  });
});
