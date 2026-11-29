import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { RotateCcw } from 'lucide-react';

/* ─── PALETTES ─────────────────────────────────────────── */
const COLORS = [
  // Reds & Pinks
  '#FF1744', '#FF6D8A', '#FF69B4', '#FF4081',
  // Oranges & Yellows
  '#FF6D00', '#FF9800', '#FFD740', '#FFEE58',
  // Greens
  '#00C853', '#66BB6A', '#A5D6A7', '#00BFA5',
  // Blues & Purples
  '#2979FF', '#40C4FF', '#7C4DFF', '#CE93D8',
  // Browns & Neutrals
  '#795548', '#A1887F', '#BDBDBD', '#FFFFFF',
  // Dark + Black
  '#212121', '#4A293E',
];

const TOOLS = [
  { id: 'crayon',   label: '🖍 Crayon',  opacity: 0.85, blur: 0.6, lineWidth: (s) => [10, 18, 28][s] },
  { id: 'marker',   label: '✏️ Marker',  opacity: 1.0,  blur: 0,   lineWidth: (s) => [6, 12, 22][s]  },
  { id: 'pencil',   label: '✏️ Pencil',  opacity: 0.6,  blur: 0,   lineWidth: (s) => [2, 4,  8][s]   },
  { id: 'spray',    label: '💨 Spray',   opacity: 0.4,  blur: 0,   lineWidth: (s) => [14, 22, 36][s] },
  { id: 'eraser',   label: '🧹 Eraser',  opacity: 1.0,  blur: 0,   lineWidth: (s) => [16, 28, 44][s] },
];

const SIZES = ['S', 'M', 'L'];

const PICTURES = [
  { id: 'dino',    name: 'Dino',    icon: '🦕' },
  { id: 'rocket',  name: 'Rocket',  icon: '🚀' },
  { id: 'castle',  name: 'Castle',  icon: '🏰' },
];

/* ─── SVG OUTLINE PATHS (drawn as black stroke on canvas background) ─── */
// Each picture is an SVG string that gets rendered to an offscreen Image for the outline layer.
const SVG_OUTLINES = {
  dino: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340">
    <rect width="400" height="340" fill="white"/>
    <path d="M 120 220 C 100 240,90 280,130 280 C 190 280,240 280,290 270 C 310 260,320 230,290 210 C 270 200,260 160,230 140 C 210 120,200 90,160 80 C 130 70,100 90,100 120 C 100 140,120 160,140 170 Z" fill="none" stroke="#4A293E" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 150 200 C 140 230,150 260,190 260 C 230 260,250 240,240 200 C 230 180,170 180,150 200 Z" fill="none" stroke="#4A293E" stroke-width="4"/>
    <polygon points="170,65 188,47 196,65" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="195,85 213,67 221,85" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="220,115 238,97 246,115" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="245,145 263,127 271,145" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="270,180 288,162 296,180" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <rect x="140" y="270" width="35" height="45" rx="15" fill="none" stroke="#4A293E" stroke-width="4"/>
    <rect x="230" y="265" width="35" height="50" rx="15" fill="none" stroke="#4A293E" stroke-width="4"/>
    <circle cx="130" cy="110" r="10" fill="#4A293E"/>
    <circle cx="127" cy="107" r="3" fill="#FFFFFF"/>
    <path d="M 105 130 Q 115 140 125 130" fill="none" stroke="#4A293E" stroke-width="4" stroke-linecap="round"/>
    <polygon points="60,40 65,55 80,55 68,65 72,80 60,70 48,80 52,65 40,55 55,55" fill="none" stroke="#4A293E" stroke-width="3"/>
  </svg>`,

  rocket: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340">
    <rect width="400" height="340" fill="white"/>
    <polygon points="70,50 74,62 86,62 76,70 80,82 70,74 60,82 64,70 54,62 66,62" fill="none" stroke="#4A293E" stroke-width="3"/>
    <polygon points="330,90 334,102 346,102 336,110 340,122 330,114 320,122 324,110 314,102 326,102" fill="none" stroke="#4A293E" stroke-width="3"/>
    <circle cx="80" cy="230" r="36" fill="none" stroke="#4A293E" stroke-width="4"/>
    <ellipse cx="80" cy="230" rx="52" ry="12" fill="none" stroke="#4A293E" stroke-width="4" transform="rotate(-20 80 230)"/>
    <path d="M 175 250 Q 200 320 200 320 Q 200 320 225 250 Z" fill="none" stroke="#4A293E" stroke-width="4"/>
    <path d="M 185 250 Q 200 295 200 295 Q 200 295 215 250 Z" fill="none" stroke="#4A293E" stroke-width="3"/>
    <path d="M 160 210 L 125 245 L 160 245 Z" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 240 210 L 275 245 L 240 245 Z" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 160 110 C 160 110,150 180,160 250 L 240 250 C 250 180,240 110,240 110 Z" fill="none" stroke="#4A293E" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 160 110 C 180 40,220 40,240 110 Z" fill="none" stroke="#4A293E" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="200" cy="150" r="24" fill="none" stroke="#4A293E" stroke-width="4"/>
    <circle cx="200" cy="150" r="16" fill="none" stroke="#4A293E" stroke-width="3"/>
    <circle cx="204" cy="146" r="4" fill="#FFFFFF"/>
  </svg>`,

  castle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340">
    <rect width="400" height="340" fill="white"/>
    <circle cx="70" cy="60" r="30" fill="none" stroke="#4A293E" stroke-width="4"/>
    <circle cx="62" cy="55" r="4" fill="#4A293E"/>
    <circle cx="78" cy="55" r="4" fill="#4A293E"/>
    <path d="M 64 68 Q 70 74 76 68" fill="none" stroke="#4A293E" stroke-width="3" stroke-linecap="round"/>
    <rect x="120" y="180" width="160" height="100" fill="none" stroke="#4A293E" stroke-width="5"/>
    <path d="M 175 280 L 175 230 C 175 215,225 215,225 230 L 225 280 Z" fill="none" stroke="#4A293E" stroke-width="4"/>
    <rect x="95" y="150" width="50" height="130" fill="none" stroke="#4A293E" stroke-width="5"/>
    <polygon points="85,150 120,80 155,150" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="120,80 120,60 140,70" fill="none" stroke="#4A293E" stroke-width="3"/>
    <rect x="255" y="150" width="50" height="130" fill="none" stroke="#4A293E" stroke-width="5"/>
    <polygon points="245,150 280,80 315,150" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="280,80 280,60 300,70" fill="none" stroke="#4A293E" stroke-width="3"/>
    <rect x="165" y="130" width="70" height="60" fill="none" stroke="#4A293E" stroke-width="5"/>
    <polygon points="155,130 200,60 245,130" fill="none" stroke="#4A293E" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="200,60 200,38 225,49" fill="none" stroke="#4A293E" stroke-width="3"/>
    <path d="M 188 170 L 188 152 C 188 144,212 144,212 152 L 212 170 Z" fill="none" stroke="#4A293E" stroke-width="3"/>
  </svg>`,
};

/* ─── HELPER: SVG → Image ──────────────────────────────── */
function loadSvgOutline(svgString) {
  return new Promise((resolve) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/* ─── COMPONENT ─────────────────────────────────────────── */
export const ColoringBookGame = () => {
  const [selectedPicture, setSelectedPicture] = useState('dino');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [selectedTool, setSelectedTool] = useState('crayon');
  const [selectedSize, setSelectedSize] = useState(1); // 0=S, 1=M, 2=L

  // Per-picture image data (base64) so switching preserves artwork
  const savedData = useRef({ dino: null, rocket: null, castle: null });
  const outlineImgs = useRef({});

  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const lastPos = useRef(null);

  const tool = TOOLS.find(t => t.id === selectedTool);

  /* ─── Load outline image ─── */
  const loadOutline = useCallback(async (picId) => {
    if (!outlineImgs.current[picId]) {
      outlineImgs.current[picId] = await loadSvgOutline(SVG_OUTLINES[picId]);
    }
    return outlineImgs.current[picId];
  }, []);

  /* ─── Composite: fill white + paint layer + outline overlay ─── */
  const redrawCanvas = useCallback(async (picId, paintDataUrl) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // 1. White base
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // 2. Paint layer (if any saved)
    if (paintDataUrl) {
      await new Promise((res) => {
        const img = new Image();
        img.onload = () => { ctx.drawImage(img, 0, 0, W, H); res(); };
        img.onerror = res;
        img.src = paintDataUrl;
      });
    }

    // 3. Black outline on top
    const outline = await loadOutline(picId);
    if (outline) ctx.drawImage(outline, 0, 0, W, H);
  }, [loadOutline]);

  /* ─── On picture switch: save old, restore new ─── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    (async () => {
      await redrawCanvas(selectedPicture, savedData.current[selectedPicture]);
    })();
  }, [selectedPicture, redrawCanvas]);

  /* ─── Spray helper ─── */
  const drawSpray = (ctx, x, y, radius, color, opacity) => {
    ctx.save();
    ctx.globalAlpha = opacity * 0.7;
    ctx.fillStyle = color;
    const density = 40;
    for (let i = 0; i < density; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const r = Math.random() * radius;
      const sx = x + r * Math.cos(angle);
      const sy = y + r * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ─── Crayon texture helper ─── */
  const drawCrayon = (ctx, x0, y0, x1, y1, lw, color, opacity) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    // main stroke
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    // roughness overlay
    ctx.globalAlpha = opacity * 0.3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = lw * 0.3;
    for (let i = 0; i < 3; i++) {
      const offset = (Math.random() - 0.5) * lw * 0.6;
      ctx.beginPath();
      ctx.moveTo(x0 + offset, y0 + offset);
      ctx.lineTo(x1 + offset, y1 + offset);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ─── Main paint stroke ─── */
  const paintAt = useCallback((x, y) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const lw = tool.lineWidth(selectedSize);
    const { opacity, id: toolId } = tool;

    if (toolId === 'eraser') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (lastPos.current) ctx.moveTo(lastPos.current.x, lastPos.current.y);
      else ctx.moveTo(x, y);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.stroke();
      ctx.restore();

      // After eraser, re-composite outline on top (don't erase outline visually)
      // We'll do a deferred redraw with compositing
      return;
    }

    if (toolId === 'spray') {
      drawSpray(ctx, x, y, lw / 2, selectedColor, opacity);
      return;
    }

    if (toolId === 'crayon') {
      const lp = lastPos.current || { x, y };
      drawCrayon(ctx, lp.x, lp.y, x, y, lw, selectedColor, opacity);
      return;
    }

    // Marker / Pencil — smooth line
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (lastPos.current) ctx.moveTo(lastPos.current.x, lastPos.current.y);
    else ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  }, [tool, selectedSize, selectedColor]);

  /* ─── Coordinate helper ─── */
  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  /* ─── Outline overlay after every stroke end ─── */
  const overlayOutline = useCallback(async () => {
    const outline = await loadOutline(selectedPicture);
    if (!outline || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.drawImage(outline, 0, 0, canvasRef.current.width, canvasRef.current.height);
  }, [selectedPicture, loadOutline]);

  /* ─── Pointer events ─── */
  const handlePointerDown = (e) => {
    e.preventDefault();
    drawing.current = true;
    const pos = getPos(e);
    lastPos.current = pos;
    paintAt(pos.x, pos.y);
  };

  const handlePointerMove = (e) => {
    e.preventDefault();
    if (!drawing.current) return;
    const pos = getPos(e);
    paintAt(pos.x, pos.y);
    lastPos.current = pos;
  };

  const handlePointerUp = async (e) => {
    e.preventDefault();
    if (!drawing.current) return;
    drawing.current = false;
    lastPos.current = null;
    await overlayOutline();
    // Save paint state
    if (canvasRef.current) {
      savedData.current[selectedPicture] = canvasRef.current.toDataURL();
    }
    playSound('pop');
  };

  /* ─── Reset current picture ─── */
  const handleReset = async () => {
    savedData.current[selectedPicture] = null;
    await redrawCanvas(selectedPicture, null);
    playSound('click');
  };

  /* ─── Switching picture: save current first ─── */
  const handleSelectPicture = (picId) => {
    if (picId === selectedPicture) return;
    if (canvasRef.current) {
      savedData.current[selectedPicture] = canvasRef.current.toDataURL();
    }
    setSelectedPicture(picId);
    playSound('pop');
  };

  /* ─── Cursor style ─── */
  const cursorStyle = selectedTool === 'eraser'
    ? 'cell'
    : selectedTool === 'spray' ? 'crosshair' : 'crosshair';

  return (
    <GameShell
      title="Magic Coloring Book"
      subtitle="Choose a picture, pick a tool & paint away!"
      theme="kids"
      onRestart={handleReset}
    >
      <div className="d-flex flex-column align-items-center gap-3 w-100" style={{ maxWidth: '600px' }}>

        {/* ── Picture Selector ── */}
        <div className="kids-card p-2 w-100 d-flex justify-content-center gap-2">
          {PICTURES.map((pic) => {
            const isSel = selectedPicture === pic.id;
            return (
              <button
                key={pic.id}
                onClick={() => handleSelectPicture(pic.id)}
                className={`btn rounded-pill px-3 py-2 fw-bold d-flex align-items-center gap-2 border-0 ${isSel ? 'btn-kids-primary' : 'btn-kids-secondary'}`}
                style={{ transform: isSel ? 'scale(1.06)' : 'scale(1)', boxShadow: isSel ? '0 4px 12px rgba(217,139,175,0.4)' : 'none', transition: 'all 0.15s' }}
              >
                <span style={{ fontSize: '1.2rem' }}>{pic.icon}</span>
                <span className="small">{pic.name}</span>
              </button>
            );
          })}
        </div>

        {/* ── Tool Selector ── */}
        <div className="kids-card p-2 w-100 d-flex flex-wrap justify-content-center gap-2">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setSelectedTool(t.id); playSound('click'); }}
              className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold border-0 ${selectedTool === t.id ? 'btn-kids-primary' : 'btn-kids-secondary'}`}
              style={{ transition: 'all 0.15s', transform: selectedTool === t.id ? 'scale(1.08)' : 'scale(1)' }}
            >
              {t.label}
            </button>
          ))}
          {/* Size pills */}
          <div className="d-flex align-items-center gap-1 ms-2">
            {SIZES.map((s, i) => (
              <button
                key={s}
                onClick={() => { setSelectedSize(i); playSound('click'); }}
                className={`btn btn-sm rounded-circle border-0 fw-bold ${selectedSize === i ? 'btn-kids-primary' : 'btn-kids-secondary'}`}
                style={{ width: '32px', height: '32px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* ── Color Palette (22 colors) ── */}
        <div className="kids-card p-3 w-100 d-flex flex-wrap justify-content-center gap-2">
          {COLORS.map((color) => {
            const isSel = selectedColor === color && selectedTool !== 'eraser';
            return (
              <button
                key={color}
                onClick={() => { setSelectedColor(color); setSelectedTool(prev => prev === 'eraser' ? 'crayon' : prev); playSound('click'); }}
                className="rounded-circle border-0"
                style={{
                  width: '34px', height: '34px',
                  backgroundColor: color,
                  border: isSel ? '3px solid #FF69B4' : color === '#FFFFFF' ? '2px solid #DDD' : '2px solid rgba(0,0,0,0.12)',
                  boxShadow: isSel ? `0 0 10px ${color === '#FFFFFF' ? '#ccc' : color}` : '0 2px 6px rgba(0,0,0,0.12)',
                  transform: isSel ? 'scale(1.2)' : 'scale(1)',
                  transition: 'all 0.15s ease',
                  cursor: 'pointer',
                }}
                aria-label={`Color ${color}`}
              />
            );
          })}
        </div>

        {/* ── Canvas ── */}
        <div
          className="kids-card p-2 w-100 d-flex justify-content-center align-items-center"
          style={{ backgroundColor: '#FFFFFF', border: '3px solid #F7C5D9', boxShadow: 'var(--kids-shadow)', borderRadius: '20px' }}
        >
          <canvas
            ref={canvasRef}
            width={400}
            height={340}
            style={{ width: '100%', maxWidth: '400px', height: 'auto', cursor: cursorStyle, display: 'block', borderRadius: '12px', touchAction: 'none' }}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
          />
        </div>

        {/* ── Reset button hint ── */}
        <p className="text-center small" style={{ color: '#B08FA0', margin: 0 }}>
          🎨 Drag to paint • Use the restart button ↺ to clear this picture
        </p>
      </div>
    </GameShell>
  );
};
