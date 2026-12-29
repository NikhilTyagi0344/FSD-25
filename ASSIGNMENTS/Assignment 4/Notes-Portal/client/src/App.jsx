import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewNote, setPreviewNote] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('notes-theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('notes-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    async function loadNotes() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/files');
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || 'Unable to fetch study notes.');
        }
        if (active) setNotes(json.files || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load PDF resources from Express API.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadNotes();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(notes.map((n) => n.category)));
    return ['All', ...unique];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesCategory = selectedCategory === 'All' || note.category === selectedCategory;
      const matchesSearch =
        !query ||
        note.filename.toLowerCase().includes(query) ||
        note.title.toLowerCase().includes(query) ||
        note.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [notes, searchTerm, selectedCategory]);

  const totalSizeLabel = useMemo(() => {
    const totalBytes = notes.reduce((acc, item) => acc + (item.sizeBytes || 0), 0);
    return `${(totalBytes / 1024).toFixed(1)} KB`;
  }, [notes]);

  function handleDownload(filename) {
    const link = document.createElement('a');
    link.href = `/files/${encodeURIComponent(filename)}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className="portal-shell">
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand">
            <span className="brand-badge" aria-hidden="true">
              <BookOpen size={20} />
            </span>
            <div>
              <span className="brand-name">FSD Notes Portal</span>
              <span className="brand-sub">Assignment 4 · React &amp; Express</span>
            </div>
          </div>

          <div className="nav-actions">
            <div className="notes-pill">
              <FolderOpen size={15} />
              <span>{notes.length} Available PDFs</span>
            </div>
            <button
              type="button"
              className="theme-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>MERN Stack Study Repository</span>
          </div>
          <h1>Search, Preview &amp; Download Full-Stack Notes</h1>
          <p>
            Access structured PDF reference guides covering Node.js, Express, React, MongoDB,
            JavaScript ES6+, and GraphQL directly from the Express document server.
          </p>

          <div className="hero-metrics">
            <div className="metric-box">
              <strong>{notes.length}</strong>
              <span>Total Notes</span>
            </div>
            <div className="metric-box">
              <strong>{Math.max(categories.length - 1, 0)}</strong>
              <span>Categories</span>
            </div>
            <div className="metric-box">
              <strong>{totalSizeLabel}</strong>
              <span>Library Size</span>
            </div>
          </div>
        </section>

        <section className="controls-bar" aria-label="Search and filter notes">
          <div className="search-field">
            <Search size={18} className="search-icon" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search notes by filename (e.g., React-Notes.pdf, MongoDB)..."
              aria-label="Search notes by filename"
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="category-pills" role="tablist" aria-label="Category filters">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="notes-grid">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="note-card skeleton-card" aria-hidden="true" />
            ))}
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="empty-state">
            <FileText size={40} className="empty-icon" />
            <h2>No matching notes found</h2>
            <p>
              No PDF files matched <strong>{searchTerm || selectedCategory}</strong>. Try another
              filename or clear your active filters.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="notes-grid" aria-label="Educational PDF documents">
            {filteredNotes.map((note) => (
              <article key={note.filename} className="note-card">
                <div className="card-top">
                  <div className="pdf-icon-wrap" aria-hidden="true">
                    <FileText size={24} />
                  </div>
                  <span className="category-chip">{note.category}</span>
                </div>

                <h3>{note.title}</h3>
                <p className="filename-line">{note.filename}</p>
                <p className="note-desc">{note.description}</p>

                <div className="card-meta">
                  <span>PDF Document</span>
                  <span>{note.formattedSize}</span>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setPreviewNote(note)}
                  >
                    <Eye size={16} />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleDownload(note.filename)}
                  >
                    <Download size={16} />
                    <span>Download</span>
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {previewNote && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-title"
          onClick={() => setPreviewNote(null)}
        >
          <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="preview-header">
              <div>
                <h2 id="preview-title">{previewNote.filename}</h2>
                <p>
                  {previewNote.title} · {previewNote.formattedSize}
                </p>
              </div>
              <div className="preview-tools">
                <a
                  href={`/files/${encodeURIComponent(previewNote.filename)}?preview=true`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={15} />
                  <span>Open Tab</span>
                </a>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleDownload(previewNote.filename)}
                >
                  <Download size={15} />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => setPreviewNote(null)}
                  aria-label="Close preview"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <iframe
              title={`Preview ${previewNote.filename}`}
              src={`/files/${encodeURIComponent(previewNote.filename)}?preview=true`}
              className="pdf-frame"
            />
          </div>
        </div>
      )}
    </div>
  );
}
