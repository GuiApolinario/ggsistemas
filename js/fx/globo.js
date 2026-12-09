/* ============================================================================
   Globo em wireframe — canvas 2D, sem bibliotecas.
   Pontos numa esfera (espiral de Fibonacci), paralelos, meridianos e arcos
   de conexão com pulsos de luz. Só anima enquanto está na tela; com
   movimento reduzido, desenha um único quadro parado.
   ============================================================================ */

const TAU = Math.PI * 2;

/* Pseudoaleatório determinístico: o globo é sempre o mesmo */
function semente(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function criarGlobo(canvas, { estatico = false } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { ativo() {} };

  /* ---------- Geometria (unitária) ---------- */
  const pontos = [];
  const N = 540, ouro = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pontos.push([Math.cos(ouro * i) * r, y, Math.sin(ouro * i) * r]);
  }

  const linhas = [];
  for (const lat of [-60, -30, 0, 30, 60]) {
    const f = lat * Math.PI / 180, seg = [];
    for (let k = 0; k <= 72; k++) {
      const t = (k / 72) * TAU;
      seg.push([Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t)]);
    }
    linhas.push(seg);
  }
  for (let m = 0; m < 10; m++) {
    const lon = (m / 10) * Math.PI, seg = [];
    for (let k = 0; k <= 72; k++) {
      const t = (k / 72) * TAU;
      seg.push([Math.cos(t) * Math.cos(lon), Math.sin(t), Math.cos(t) * Math.sin(lon)]);
    }
    linhas.push(seg);
  }

  const rnd = semente(7);
  const arcos = [];
  for (let a = 0; a < 9; a++) {
    const p = pontos[Math.floor(rnd() * N)], q = pontos[Math.floor(rnd() * N)];
    const dot = p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const om = Math.acos(Math.max(-1, Math.min(1, dot)));
    if (om < 0.5 || om > 2.4) { a--; continue; }
    const amostras = [];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40;
      const s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
      const h = 1 + 0.2 * Math.sin(Math.PI * t) * (om / 2);
      amostras.push([(p[0] * s1 + q[0] * s2) * h, (p[1] * s1 + q[1] * s2) * h, (p[2] * s1 + q[2] * s2) * h]);
    }
    arcos.push({ amostras, fase: rnd(), vel: 0.08 + rnd() * 0.1 });
  }

  /* ---------- Estado ---------- */
  let w = 0, h = 0, dpr = 1, R = 0, cx = 0, cy = 0;
  let giro = 0.6, inclX = 0, inclY = 0, alvoX = 0, alvoY = 0;
  let rodando = false, ultimo = 0, raf = 0, visivel = false;

  function medir() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = Math.max(1, Math.round(r.width * dpr));
    h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    R = Math.min(w, h) * 0.34;
    cx = w / 2; cy = h / 2;
  }

  let cy0 = 1, sy0 = 0, cx0 = 1, sx0 = 0;
  const proj = (v, out) => {
    const x1 = v[0] * cy0 + v[2] * sy0;
    const z1 = -v[0] * sy0 + v[2] * cy0;
    const y2 = v[1] * cx0 - z1 * sx0;
    const z2 = v[1] * sx0 + z1 * cx0;
    const p = 1 / (1 - z2 * 0.16);
    out[0] = cx + x1 * R * p;
    out[1] = cy - y2 * R * p;
    out[2] = z2;
    return out;
  };

  const A = [0, 0, 0], B = [0, 0, 0];

  function desenhar(tempo) {
    const ry = giro + inclX * 0.5;
    const rx = 0.42 + inclY * 0.3;
    cy0 = Math.cos(ry); sy0 = Math.sin(ry); cx0 = Math.cos(rx); sx0 = Math.sin(rx);

    ctx.clearRect(0, 0, w, h);

    // Atmosfera
    const g = ctx.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.32);
    g.addColorStop(0, 'rgba(51,102,255,0)');
    g.addColorStop(0.35, 'rgba(51,102,255,0.10)');
    g.addColorStop(0.62, 'rgba(34,211,238,0.05)');
    g.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Linhas da esfera: atrás (fracas) e na frente (mais fortes)
    ctx.lineWidth = Math.max(1, dpr * 0.8);
    const tras = new Path2D(), frente = new Path2D();
    for (const seg of linhas) {
      proj(seg[0], A);
      for (let k = 1; k < seg.length; k++) {
        proj(seg[k], B);
        const alvo = A[2] + B[2] > 0 ? frente : tras;
        alvo.moveTo(A[0], A[1]);
        alvo.lineTo(B[0], B[1]);
        A[0] = B[0]; A[1] = B[1]; A[2] = B[2];
      }
    }
    ctx.strokeStyle = 'rgba(106,161,255,0.07)';
    ctx.stroke(tras);
    ctx.strokeStyle = 'rgba(106,161,255,0.2)';
    ctx.stroke(frente);

    // Pontos
    const tam = 1.5 * dpr;
    const baldes = [[], [], []];
    for (const v of pontos) {
      proj(v, A);
      if (A[2] < -0.15) continue;
      baldes[A[2] > 0.55 ? 2 : A[2] > 0.15 ? 1 : 0].push(A[0], A[1]);
    }
    const cores = ['rgba(103,232,249,0.18)', 'rgba(103,232,249,0.42)', 'rgba(165,243,252,0.8)'];
    baldes.forEach((b, i) => {
      ctx.fillStyle = cores[i];
      for (let k = 0; k < b.length; k += 2) ctx.fillRect(b[k] - tam / 2, b[k + 1] - tam / 2, tam, tam);
    });

    // Arcos de conexão com pulso
    ctx.lineWidth = Math.max(1, dpr);
    for (const arco of arcos) {
      const pts = arco.amostras;
      ctx.beginPath();
      let frenteArco = 0;
      for (let k = 0; k < pts.length; k++) {
        proj(pts[k], A);
        frenteArco += A[2];
        if (k) ctx.lineTo(A[0], A[1]); else ctx.moveTo(A[0], A[1]);
      }
      const vis = frenteArco / pts.length;
      if (vis < -0.25) continue;
      ctx.strokeStyle = `rgba(34,211,238,${(0.12 + Math.max(0, vis) * 0.4).toFixed(3)})`;
      ctx.stroke();

      const t = ((tempo / 1000) * arco.vel + arco.fase) % 1;
      proj(pts[Math.floor(t * (pts.length - 1))], A);
      if (A[2] > -0.1) {
        ctx.fillStyle = 'rgba(103,232,249,0.18)';
        ctx.beginPath(); ctx.arc(A[0], A[1], 7 * dpr, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(224,250,255,0.95)';
        ctx.beginPath(); ctx.arc(A[0], A[1], 2 * dpr, 0, TAU); ctx.fill();
      }
    }
  }

  function quadro(t) {
    raf = 0;
    const dt = Math.min(64, t - (ultimo || t));
    ultimo = t;
    giro += dt * 0.00011;
    inclX += (alvoX - inclX) * 0.04;
    inclY += (alvoY - inclY) * 0.04;
    desenhar(t);
    if (rodando) raf = requestAnimationFrame(quadro);
  }

  function ligar(v) {
    const deve = v && !estatico && !document.hidden;
    if (deve && !rodando) {
      rodando = true; ultimo = 0;
      raf = requestAnimationFrame(quadro);
    } else if (!deve && rodando) {
      rodando = false;
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  medir();
  desenhar(0);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { medir(); if (!rodando) desenhar(performance.now()); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => ligar(visivel));
  if (!estatico && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      if (!rodando) return;
      alvoX = e.clientX / innerWidth - 0.5;
      alvoY = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  return {
    ativo(v) { visivel = v; ligar(v); }
  };
}
