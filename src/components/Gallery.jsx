import { useCallback, useEffect, useRef, useState } from 'react';

/** Photo gallery from site.photos.reel: grid (swipe strip on phones) + full-screen viewer. */
export default function Gallery({ site }) {
  const photos = (site.photos?.reel || []).filter((p) => p.src);
  const [open, setOpen] = useState(-1);
  const [dot, setDot] = useState(0);
  const strip = useRef(null);
  const touchX = useRef(null);

  const step = useCallback((d) => setOpen((i) => (i < 0 ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open < 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, step]);

  if (!photos.length) return null;

  const onScroll = (e) => {
    const el = e.currentTarget;
    const w = el.firstElementChild?.getBoundingClientRect().width || 1;
    setDot(Math.min(photos.length - 1, Math.round(el.scrollLeft / (w + 12))));
  };
  const goDot = (i) => {
    const el = strip.current;
    const w = el?.firstElementChild?.getBoundingClientRect().width || 0;
    el?.scrollTo({ left: i * (w + 12), behavior: 'smooth' });
  };

  return (
    <section className="section gallery" id="gallery">
      <div className="container">
        <p className="eyebrow reveal">Moments</p>
        <h2 className="section__title script reveal">Our Gallery</h2>
        <p className="gallery__swipe">Swipe <span>→</span></p>
        <div className="gallery__grid" ref={strip} onScroll={onScroll}>
          {photos.map((p, i) => (
            <button key={p.src} className={`gallery__item g${i} reveal zoom`} style={{ '--d': `${i * 0.06}s` }} onClick={() => setOpen(i)} aria-label={`Open photo: ${p.caption || i + 1}`}>
              <img src={p.src} alt={p.caption || ''} loading="lazy" style={{ objectPosition: p.focus }} />
            </button>
          ))}
        </div>
        <div className="gallery__dots" aria-hidden="true">
          {photos.map((_, i) => <button key={i} className={i === dot ? 'is-on' : ''} onClick={() => goDot(i)} tabIndex={-1} />)}
        </div>
      </div>

      {open >= 0 && (
        <div
          className="lightbox"
          role="dialog"
          aria-label="Photo viewer"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(-1); }}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <img key={open} src={photos[open].src} alt={photos[open].caption || ''} />
          <button className="lightbox__btn lightbox__close" onClick={() => setOpen(-1)} aria-label="Close">×</button>
          <button className="lightbox__btn lightbox__prev" onClick={() => step(-1)} aria-label="Previous">‹</button>
          <button className="lightbox__btn lightbox__next" onClick={() => step(1)} aria-label="Next">›</button>
          <p className="lightbox__count">{photos[open].caption ? `${photos[open].caption} · ` : ''}{open + 1} / {photos.length}</p>
        </div>
      )}
    </section>
  );
}
