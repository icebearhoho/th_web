import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { CATEGORIES, EVIDENCE_ITEMS } from '../data/evidence';

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const selectedPhotoId = searchParams.get('photoId');

  const dialogRef = useRef(null);

  const filteredItems =
    activeCategory === 'all'
      ? EVIDENCE_ITEMS
      : EVIDENCE_ITEMS.filter((item) => item.category === activeCategory);

  const selectedPhoto = EVIDENCE_ITEMS.find((item) => item.id === selectedPhotoId) || null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedPhoto) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [selectedPhoto]);

  const handleCategoryChange = (category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'all') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next);
  };

  const handleOpenPhoto = (id) => {
    const next = new URLSearchParams(searchParams);
    next.set('photoId', id);
    setSearchParams(next);
  };

  const handleCloseDialog = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('photoId');
    setSearchParams(next);
  };

  return (
    <section aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">Evidence &amp; Photo Gallery</h2>

      <div className="filter-bar" role="group" aria-label="Filter evidence by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className="filter-btn"
            aria-pressed={activeCategory === cat}
            onClick={() => handleCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="gallery-grid">
        {filteredItems.map((item) => (
          <article key={item.id} className="evidence-card">
            <img
              src={item.src}
              alt={item.alt}
              width={800}
              height={500}
              loading="lazy"
            />
            <div className="card-body">
              <span className="badge">{item.category}</span>
              <h2>{item.title}</h2>
              <button
                type="button"
                className="open-btn"
                onClick={() => handleOpenPhoto(item.id)}
              >
                Inspect Evidence
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-labelledby="lightbox-title"
        onClose={handleCloseDialog}
      >
        {selectedPhoto && (
          <>
            <header className="lightbox-header">
              <h2 id="lightbox-title">{selectedPhoto.title}</h2>
              <button
                type="button"
                className="close-btn"
                aria-label="Close lightbox"
                onClick={handleCloseDialog}
              >
                Close (Esc)
              </button>
            </header>
            <div className="lightbox-body">
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                width={800}
                height={500}
              />
              <dl className="meta-list">
                <dt>Evidence ID</dt>
                <dd>{selectedPhoto.id}</dd>
                <dt>Category</dt>
                <dd>{selectedPhoto.category}</dd>
                <dt>Captured</dt>
                <dd>{selectedPhoto.capturedAt}</dd>
                <dt>Source</dt>
                <dd>{selectedPhoto.source}</dd>
                <dt>Notes</dt>
                <dd>{selectedPhoto.notes}</dd>
              </dl>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
