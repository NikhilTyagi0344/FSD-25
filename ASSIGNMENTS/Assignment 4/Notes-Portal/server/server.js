const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');

const app = express();
const PORT = process.env.PORT || 5000;
const FILES_DIR = path.resolve(__dirname, 'files');

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);
app.use(express.json());

// Curated educational metadata for each PDF available in server/files
const NOTES_METADATA = {
  'FSD-Node.pdf': {
    title: 'Node.js Runtime & Async I/O',
    category: 'Backend',
    description: 'Event loop phases, non-blocking fs/promises, streams, and Node.js server patterns.',
  },
  'Express-Notes.pdf': {
    title: 'Express.js Routing & Security',
    category: 'Backend',
    description: 'Middleware chains, REST routing, centralized error handlers, and safe file serving.',
  },
  'React-Notes.pdf': {
    title: 'React.js Components & Hooks',
    category: 'Frontend',
    description: 'Functional components, JSX composition, useState, useEffect, and useMemo patterns.',
  },
  'JavaScript-Notes.pdf': {
    title: 'Modern JavaScript (ES6+)',
    category: 'Language',
    description: 'Closures, destructuring, array transforms, Promises, and async/await workflows.',
  },
  'MongoDB-Notes.pdf': {
    title: 'MongoDB Modeling & Aggregation',
    category: 'Database',
    description: 'Mongoose schemas, unique indexes, aggregation pipelines, and GridFS basics.',
  },
  'GraphQL-Notes.pdf': {
    title: 'GraphQL Schemas & Mutations',
    category: 'API Architecture',
    description: 'Strongly typed GraphQL schemas, queries, mutations, and GraphiQL usage.',
  },
};

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

// Validate requested file strictly against directory traversal and non-PDF access
function resolveSafePdfPath(requestedFile) {
  if (!requestedFile || typeof requestedFile !== 'string') {
    return { error: 'Filename is required.', status: 400 };
  }

  // Reject any path separators, traversal tokens, or non-PDF extensions
  if (
    requestedFile.includes('/') ||
    requestedFile.includes('\\') ||
    requestedFile.includes('..') ||
    requestedFile !== path.basename(requestedFile)
  ) {
    return { error: 'Restricted file access: invalid filename.', status: 403 };
  }

  if (path.extname(requestedFile).toLowerCase() !== '.pdf') {
    return { error: 'Only PDF documents are accessible.', status: 403 };
  }

  const resolvedPath = path.resolve(FILES_DIR, requestedFile);
  if (!resolvedPath.startsWith(`${FILES_DIR}${path.sep}`)) {
    return { error: 'Restricted file access.', status: 403 };
  }

  return { resolvedPath };
}

// GET /files — list all PDF notes with size and metadata
app.get('/files', (_req, res, next) => {
  try {
    if (!fs.existsSync(FILES_DIR)) {
      return res.status(200).json({ success: true, total: 0, files: [] });
    }

    const entries = fs.readdirSync(FILES_DIR, { withFileTypes: true });
    const pdfFiles = entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.pdf'))
      .map((entry) => {
        const fullPath = path.join(FILES_DIR, entry.name);
        const stats = fs.statSync(fullPath);
        const meta = NOTES_METADATA[entry.name] || {
          title: entry.name.replace(/\.pdf$/i, '').replace(/-/g, ' '),
          category: 'General',
          description: 'Full-stack development reference document.',
        };

        return {
          filename: entry.name,
          title: meta.title,
          category: meta.category,
          description: meta.description,
          sizeBytes: stats.size,
          formattedSize: formatFileSize(stats.size),
          updatedAt: stats.mtime.toISOString(),
        };
      })
      .sort((a, b) => a.filename.localeCompare(b.filename));

    return res.status(200).json({
      success: true,
      total: pdfFiles.length,
      files: pdfFiles,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /files/:file — serve a PDF safely (inline for preview or attachment for download)
app.get('/files/:file', (req, res, next) => {
  try {
    const validation = resolveSafePdfPath(req.params.file);
    if (validation.error) {
      return res.status(validation.status).json({
        success: false,
        message: validation.error,
      });
    }

    if (!fs.existsSync(validation.resolvedPath)) {
      return res.status(404).json({
        success: false,
        message: `Requested PDF "${req.params.file}" does not exist.`,
      });
    }

    const isPreview = req.query.preview === 'true' || req.query.preview === '1';
    if (isPreview) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${path.basename(validation.resolvedPath)}"`
      );
      return res.sendFile(validation.resolvedPath);
    }

    return res.download(validation.resolvedPath, path.basename(validation.resolvedPath));
  } catch (error) {
    return next(error);
  }
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('Notes server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error while accessing notes.',
  });
});

app.listen(PORT, () => {
  console.log(`Notes Portal Express API running at http://localhost:${PORT}`);
});
