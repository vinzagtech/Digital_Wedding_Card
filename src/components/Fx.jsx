import { useEffect, useRef } from 'react';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Rose-gold sparkle trail that follows the mouse / finger (canvas; only animates while moving). */
export function CursorTrail() {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0; let h = 0; let raf = 0; let last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const parts = [];
    const colors = ['#f4d3cb', '#d99a8f', '#b76e79', '#fff3ee'];

    const draw = () => {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life -= 0.025;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        if (p.star) {
          const r = p.r * 1.8;
          ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r * 0.3, p.y - r * 0.3); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x + r * 0.3, p.y + r * 0.3);
          ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r * 0.3, p.y + r * 0.3); ctx.lineTo(p.x - r, p.y); ctx.lineTo(p.x - r * 0.3, p.y - r * 0.3);
        } else ctx.arc(p.x, p.y, p.r * p.life + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (parts.length) raf = requestAnimationFrame(draw);
    };
    const onMove = (e) => {
      const now = performance.now();
      if (now - last < 24) return;
      last = now;
      for (let k = 0; k < 2; k++) {
        parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.2, vy: Math.random() * 0.8 + 0.2, r: Math.random() * 3 + 1.5, life: 1, c: colors[(Math.random() * colors.length) | 0], star: Math.random() < 0.4 });
      }
      if (parts.length > 90) parts.splice(0, parts.length - 90);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="trail" aria-hidden="true" />;
}

/** Thin rose-gold progress line at the top that fills as the guest scrolls; a heart rides its tip. */
export function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="progress" ref={bar} aria-hidden="true">
      <span className="progress__fill" />
      <i className="progress__heart">♥</i>
    </div>
  );
}

/**
 * One butterfly that, every so often, flies to a heading currently on screen, lands, flaps
 * slowly, then flutters off again.
 */
export function LandingButterfly() {
  const el = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const b = el.current;
    const timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const fly = (x, y, ms, rot) => {
      b.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.3,1), opacity .6s`;
      b.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
    };
    const cycle = () => {
      const targets = [...document.querySelectorAll('.section__title, .save__title, .footer__names, .thanks__title')].filter((t) => {
        const r = t.getBoundingClientRect();
        return r.top > 90 && r.bottom < window.innerHeight - 60 && r.width > 0;
      });
      if (!targets.length || document.hidden) { later(cycle, 4000); return; }
      const r = targets[(Math.random() * targets.length) | 0].getBoundingClientRect();
      const toRight = Math.random() < 0.5;
      const startX = toRight ? -80 : window.innerWidth + 80;
      const startY = Math.max(60, r.top - 120 + Math.random() * 60);
      const landX = r.left + r.width * (0.2 + Math.random() * 0.6) - 18;
      const landY = r.top - 22;
      b.classList.remove('is-landed');
      b.style.transition = 'none';
      b.style.transform = `translate(${startX}px, ${startY}px) rotate(${toRight ? 90 : -90}deg)`;
      b.style.opacity = '1';
      void b.offsetWidth; // flush so the jump to the start isn't animated
      fly(landX, landY, 3800, toRight ? 20 : -20);
      later(() => b.classList.add('is-landed'), 3800);
      later(() => {
        b.classList.remove('is-landed');
        fly(landX + (toRight ? 1 : -1) * window.innerWidth * 0.6, landY - 160, 3600, toRight ? 80 : -80);
      }, 8300);
      later(() => { b.style.opacity = '0'; }, 11600);
      later(cycle, 18000 + Math.random() * 6000);
    };
    later(cycle, 3000);
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className="landing-bf" ref={el} aria-hidden="true" style={{ opacity: 0 }}>
      <svg viewBox="0 0 60 50">
        <g className="butterfly__wing butterfly__wing--l">
          <path d="M30 25 C18 2 2 4 5 20 C7 30 18 32 30 27Z" fill="#f4a6b8" stroke="#c2185b" strokeWidth="1.2" />
          <path d="M30 27 C20 30 10 40 16 46 C23 49 29 38 30 27Z" fill="#f4a6b8" stroke="#c2185b" strokeWidth="1.2" />
        </g>
        <g className="butterfly__wing butterfly__wing--r">
          <path d="M30 25 C42 2 58 4 55 20 C53 30 42 32 30 27Z" fill="#f4a6b8" stroke="#c2185b" strokeWidth="1.2" />
          <path d="M30 27 C40 30 50 40 44 46 C37 49 31 38 30 27Z" fill="#f4a6b8" stroke="#c2185b" strokeWidth="1.2" />
        </g>
        <rect x="28.8" y="16" width="2.4" height="22" rx="1.2" fill="#4a2a30" />
      </svg>
    </div>
  );
}
