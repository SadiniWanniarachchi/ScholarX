import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { LAND } from '../data/landPoints';
import { COUNTRIES, HOME } from '../data/countries';

const RAD = Math.PI / 180;
const toVec = (lat, lng) => {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lng * RAD), Math.sin(lat * RAD), c * Math.cos(lng * RAD)];
};

const slerp = (p, q, s) => {
  const d = Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]));
  const om = Math.acos(d);
  if (om < 1e-4) return p;
  const k1 = Math.sin((1 - s) * om) / Math.sin(om);
  const k2 = Math.sin(s * om) / Math.sin(om);
  const lift = 1 + Math.min(0.1, om * 0.08) * Math.sin(Math.PI * s); // arcs rise gently above the surface
  return [0, 1, 2].map((i) => (p[i] * k1 + q[i] * k2) * lift);
};

const STEPS = 40;
const home = toVec(...HOME);
const PLACES = COUNTRIES.map(([code, name, lat, lng]) => {
  const v = toVec(lat, lng);
  // Turn to a point along the route, so both ends stay in view
  const [x, y, z] = slerp(home, v, 0.6);
  const view = { lat: Math.atan2(y, Math.hypot(x, z)) / RAD, lng: Math.atan2(x, z) / RAD };
  return { code, name, v, view, arc: code === 'lk' ? null : Array.from({ length: STEPS + 1 }, (_, i) => slerp(home, v, i / STEPS)) };
});

// Flat version of the globe, shown where 3D can't run (canvas, no dependencies). `focus` is a country code to turn towards.
export default function Globe({ focus }) {
  const ref = useRef(null);
  const focusRef = useRef(focus);
  const wake = useRef(() => {});

  useEffect(() => {
    focusRef.current = focus;
    wake.current();
  }, [focus]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = document.documentElement.classList.contains('still');
    let size = 0;
    let raf = 0;
    let visible = false;
    let last = 0;
    let lng = 68; // the view starts over the Indian Ocean
    let lat = 18;
    let drag = null;
    let col;
    const light = false; // it always sits on a dark band

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const rgb = (k) => {
        const n = parseInt(css.getPropertyValue(`--mui-palette-brand-${k}`).trim().slice(1), 16);
        return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
      };
      col = { violet: rgb('violet'), dot: '191,208,255', text: '255,255,255', amber: rgb('amber'), bg: '11,20,55' };
    };

    const draw = (t) => {
      raf = 0;
      const dt = Math.min(50, t - last);
      last = t;
      const target = PLACES.find((p) => p.code === focusRef.current);
      let moving = !reduce || !!drag;
      if (!drag) {
        if (target) {
          const dLng = ((target.view.lng - lng + 540) % 360) - 180;
          const dLat = Math.max(-35, Math.min(45, target.view.lat)) - lat;
          const k = reduce ? 1 : 1 - Math.exp(-dt / 220);
          lng += dLng * k;
          lat += dLat * k;
          moving = !reduce;
        } else if (!reduce) {
          lng += dt * 0.006;
          lat += (18 - lat) * (dt / 3000);
        }
      }

      const R = size * 0.41;
      const c = size / 2;
      const cl = Math.cos(lng * RAD); const sl = Math.sin(lng * RAD);
      const cp = Math.cos(lat * RAD); const sp = Math.sin(lat * RAD);
      const project = ([x, y, z]) => {
        const x1 = x * cl - z * sl;
        const z1 = x * sl + z * cl;
        return [c + x1 * R, c - (y * cp - z1 * sp) * R, y * sp + z1 * cp];
      };
      ctx.clearRect(0, 0, size, size);

      // ocean
      const sea = ctx.createRadialGradient(c - R * 0.45, c - R * 0.5, 0, c, c, R * 1.02);
      sea.addColorStop(0, light ? 'rgba(255,255,255,0.95)' : `rgba(${col.violet},0.20)`);
      sea.addColorStop(1, `rgba(${col.violet},${light ? 0.15 : 0.05})`);
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.fillStyle = sea;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${col.violet},0.3)`;
      ctx.stroke();

      // land, drawn in a few brightness bands so each band is a single fill
      const bands = [[], [], [], []];
      LAND.forEach((p) => {
        const q = project(p);
        if (q[2] > 0.03) bands[Math.min(3, (q[2] * 4) | 0)].push(q);
      });
      const dot = size / 270;
      bands.forEach((band, b) => {
        ctx.beginPath();
        band.forEach(([x, y]) => { ctx.moveTo(x + dot, y); ctx.arc(x, y, dot * (0.62 + b * 0.12), 0, 6.3); });
        ctx.fillStyle = `rgba(${col.dot},${0.3 + b * 0.2})`;
        ctx.fill();
      });

      // routes from Colombo
      PLACES.forEach((p, k) => {
        if (!p.arc) return;
        const on = target === p;
        ctx.beginPath();
        let pen = false;
        p.arc.forEach((v) => {
          const [x, y, z] = project(v);
          if (z < 0 && Math.hypot(x - c, y - c) < R) { pen = false; return; } // behind the globe
          if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; }
        });
        ctx.lineWidth = on ? 2.6 : 1.3;
        ctx.strokeStyle = on ? `rgb(${col.amber})` : `rgba(${col.violet},${target ? 0.18 : 0.5})`;
        ctx.stroke();
        if (reduce || (target && !on)) return;
        const [x, y, z] = project(p.arc[Math.floor((((t / 2600) + k * 0.13) % 1) * STEPS)]);
        if (z > 0) { ctx.beginPath(); ctx.arc(x, y, on ? 3.4 : 2.2, 0, 6.3); ctx.fillStyle = `rgb(${on ? col.amber : col.text})`; ctx.fill(); }
      });

      // places
      PLACES.forEach((p) => {
        const [x, y, z] = project(p.v);
        if (z < 0.02) return;
        const on = target === p;
        const isHome = p.code === 'lk';
        ctx.beginPath();
        ctx.arc(x, y, on ? 7 : isHome ? 6 : 4, 0, 6.3);
        ctx.fillStyle = `rgb(${on || isHome ? col.amber : col.violet})`;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgb(${col.bg})`;
        ctx.stroke();
      });
      if (target) {
        const [x, y, z] = project(target.v);
        if (z > 0.1) {
          ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
          const w = ctx.measureText(target.name).width + 24;
          const bx = Math.min(size - w - 4, Math.max(4, x - w / 2));
          ctx.beginPath();
          ctx.roundRect(bx, y - 46, w, 30, 10);
          ctx.fillStyle = `rgb(${col.text})`;
          ctx.fill();
          ctx.fillStyle = `rgb(${col.bg})`;
          ctx.textBaseline = 'middle';
          ctx.fillText(target.name, bx + 12, y - 30);
        }
      }
      if (visible && moving) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    wake.current = kick;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };
    readColors();
    // Only animate while the globe is on screen
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const mo = new MutationObserver(() => { readColors(); kick(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Drag to spin
    const down = (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); kick(); };
    const move = (e) => {
      if (!drag) return;
      lng -= (e.clientX - drag.x) * 0.35;
      lat = Math.max(-60, Math.min(70, lat + (e.clientY - drag.y) * 0.3));
      drag = { x: e.clientX, y: e.clientY };
      kick();
    };
    const up = () => { drag = null; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, up));
    return () => {
      io.disconnect(); ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      ['pointerup', 'pointercancel'].forEach((n) => canvas.removeEventListener(n, up));
    };
  }, []);

  return (
    <Box
      component="canvas"
      ref={ref}
      role="img"
      aria-label="Globe with routes from Sri Lanka to the countries listed beside it"
      sx={{ width: '100%', maxWidth: 540, aspectRatio: '1', display: 'block', mx: 'auto', cursor: 'grab', touchAction: 'pan-y', '&:active': { cursor: 'grabbing' } }}
    />
  );
}
