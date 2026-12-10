import type { ThemePresetName } from '@/config/wedding';

export type MontageStyle = 'fusion' | 'double-arche' | 'medaillons' | 'diptyque';

export interface PhotoAdjustment {
  /** Position verticale du visage (0 = tout en haut, 0.5 = centre, 1 = bas) */
  offsetY: number;
  /** Position horizontale du sujet (0 = gauche, 0.5 = centre, 1 = droite) */
  offsetX: number;
  /** Zoom de recadrage (1.0 à 1.8) */
  zoom: number;
}

export interface MontageRenderOptions {
  leftImage: HTMLImageElement;
  rightImage: HTMLImageElement;
  leftAdj: PhotoAdjustment;
  rightAdj: PhotoAdjustment;
  style: MontageStyle;
  harmonizeColors: boolean;
  accentPreset: ThemePresetName;
}

export const DEFAULT_PHOTO_ADJUSTMENT: PhotoAdjustment = {
  offsetY: 0.08,
  offsetX: 0.5,
  zoom: 1.0,
};

export const MONTAGE_STYLES: Array<{
  id: MontageStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'fusion',
    label: 'Fusion lumineuse',
    description: 'Fondu doux cinématographique avec halo doré central',
  },
  {
    id: 'double-arche',
    label: 'Double Arche',
    description: 'Deux arches royales dorées côte à côte sur velours',
  },
  {
    id: 'medaillons',
    label: 'Médaillons dorés',
    description: 'Portraits entrelacés dans des anneaux d’or lumineux',
  },
  {
    id: 'diptyque',
    label: 'Diptyque élégant',
    description: 'Séparation diagonale en ruban d’or style magazine',
  },
];

// Dimensions 4:5 optimisées pour Hero mobile, Affiche (540x560) et Open Graph (440x562)
export const MONTAGE_WIDTH = 1080;
export const MONTAGE_HEIGHT = 1350;

function getPaletteColors(preset: ThemePresetName) {
  if (preset === 'burgundy' || preset === 'editorial-dusk') {
    return {
      deep: '#3D111B',
      mid: '#6B2434',
      soft: '#8F384B',
      gold: '#D4AF6A',
      goldLight: '#F3DFB2',
      goldDark: '#9A7432',
      ivory: '#FAF6F0',
    };
  }
  return {
    deep: '#10261E',
    mid: '#1E4235',
    soft: '#2E5D4C',
    gold: '#D4AF6A',
    goldLight: '#F3DFB2',
    goldDark: '#9A7432',
    ivory: '#FAF6F0',
  };
}

/**
 * Dessine une image en mode "cover" dans un rectangle cible avec contrôle fin
 * du cadrage visage (offsetX, offsetY) et du zoom, sans jamais la déformer.
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  adj: PhotoAdjustment,
  harmonize: boolean
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const baseScale = Math.max(dw / iw, dh / ih);
  const scale = baseScale * Math.max(1, Math.min(2, adj.zoom));
  const sw = dw / scale;
  const sh = dh / scale;

  const maxSx = Math.max(0, iw - sw);
  const maxSy = Math.max(0, ih - sh);
  const sx = Math.max(0, Math.min(maxSx, maxSx * adj.offsetX));
  const sy = Math.max(0, Math.min(maxSy, maxSy * adj.offsetY));

  ctx.save();
  if (harmonize) {
    // Harmonisation subtile de la colorimétrie (rendu éditorial chaud unifié)
    ctx.filter = 'contrast(1.04) saturate(0.95) brightness(1.02) sepia(0.08)';
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

function createGoldLinearGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colors: ReturnType<typeof getPaletteColors>
) {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, colors.goldDark);
  grad.addColorStop(0.32, colors.goldLight);
  grad.addColorStop(0.55, colors.gold);
  grad.addColorStop(0.82, colors.goldLight);
  grad.addColorStop(1, colors.goldDark);
  return grad;
}

/** Particules bokeh dorées subtiles pour l'effet lumineux */
function drawGoldenBokeh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: ReturnType<typeof getPaletteColors>,
  intensity = 1
) {
  const particles = [
    { x: 0.5, y: 0.14, r: 95, a: 0.16 },
    { x: 0.5, y: 0.44, r: 170, a: 0.14 },
    { x: 0.47, y: 0.25, r: 18, a: 0.32 },
    { x: 0.54, y: 0.31, r: 12, a: 0.38 },
    { x: 0.49, y: 0.52, r: 22, a: 0.26 },
    { x: 0.53, y: 0.61, r: 14, a: 0.3 },
    { x: 0.22, y: 0.16, r: 26, a: 0.16 },
    { x: 0.78, y: 0.18, r: 24, a: 0.16 },
    { x: 0.18, y: 0.72, r: 34, a: 0.14 },
    { x: 0.82, y: 0.74, r: 30, a: 0.14 },
    { x: 0.44, y: 0.18, r: 7, a: 0.5 },
    { x: 0.56, y: 0.22, r: 6, a: 0.45 },
    { x: 0.51, y: 0.39, r: 8, a: 0.45 },
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const p of particles) {
    const cx = p.x * w;
    const cy = p.y * h;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, p.r);
    g.addColorStop(0, `rgba(248, 232, 190, ${p.a * intensity})`);
    g.addColorStop(0.45, `rgba(212, 175, 106, ${p.a * 0.45 * intensity})`);
    g.addColorStop(1, 'rgba(212, 175, 106, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  void colors;
}

/** Cadre fin doré avec coins floraux géométriques */
function drawLuxuryFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: ReturnType<typeof getPaletteColors>
) {
  const goldGrad = createGoldLinearGradient(ctx, 0, 0, w, h, colors);
  ctx.save();

  // Double filet extérieur
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.78;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.45;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // Ornements aux 4 coins
  const drawCorner = (tx: number, ty: number, sx: number, sy: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(sx, sy);
    ctx.strokeStyle = colors.goldLight;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(0, 18);
    ctx.quadraticCurveTo(0, 0, 18, 0);
    ctx.lineTo(62, 0);
    ctx.stroke();

    ctx.fillStyle = colors.goldLight;
    ctx.beginPath();
    ctx.arc(16, 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawCorner(46, 46, 1, 1);
  drawCorner(w - 46, 46, -1, 1);
  drawCorner(46, h - 46, 1, -1);
  drawCorner(w - 46, h - 46, -1, -1);

  ctx.restore();
}

/** Médaillon central doré discret (étoile florale + anneaux entrelacés) */
function drawCenterEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colors: ReturnType<typeof getPaletteColors>
) {
  ctx.save();

  // Halo doux derrière le médaillon
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 2.1);
  glow.addColorStop(0, 'rgba(243, 223, 178, 0.45)');
  glow.addColorStop(1, 'rgba(243, 223, 178, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Disque profond bordé d'or
  ctx.fillStyle = colors.deep;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.strokeStyle = createGoldLinearGradient(
    ctx,
    cx - radius,
    cy - radius,
    cx + radius,
    cy + radius,
    colors
  );
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
  ctx.stroke();

  // Esperluette élégante dorée
  ctx.fillStyle = colors.goldLight;
  ctx.font = `italic 600 ${Math.round(radius * 1.15)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('&', cx, cy + 2);

  ctx.restore();
}

/** Style 1 : Fusion lumineuse (fondu cinématographique sans couture + lueur dorée) */
function renderFusionStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MontageRenderOptions,
  colors: ReturnType<typeof getPaletteColors>
) {
  // Fond riche profond
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, colors.mid);
  bg.addColorStop(1, colors.deep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Calque gauche sur canvas hors-écran avec dégradé alpha doux à droite
  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = w;
  leftCanvas.height = h;
  const lctx = leftCanvas.getContext('2d');
  if (lctx) {
    // Place le sujet gauche dans la zone sûre (0% à 62% de largeur, visage centré vers x=34%)
    drawCoverImage(
      lctx,
      opts.leftImage,
      0,
      0,
      Math.round(w * 0.62),
      h,
      opts.leftAdj,
      opts.harmonizeColors
    );
    lctx.globalCompositeOperation = 'destination-in';
    const mask = lctx.createLinearGradient(w * 0.36, 0, w * 0.60, 0);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.65, 'rgba(0,0,0,0.72)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = mask;
    lctx.fillRect(0, 0, w, h);
    ctx.drawImage(leftCanvas, 0, 0);
  }

  // Calque droit sur canvas hors-écran avec dégradé alpha doux à gauche
  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = w;
  rightCanvas.height = h;
  const rctx = rightCanvas.getContext('2d');
  if (rctx) {
    // Place le sujet droit dans la zone sûre (38% à 100%, visage centré vers x=66%)
    drawCoverImage(
      rctx,
      opts.rightImage,
      Math.round(w * 0.38),
      0,
      Math.round(w * 0.62),
      h,
      opts.rightAdj,
      opts.harmonizeColors
    );
    rctx.globalCompositeOperation = 'destination-in';
    const mask = rctx.createLinearGradient(w * 0.40, 0, w * 0.64, 0);
    mask.addColorStop(0, 'rgba(0,0,0,0)');
    mask.addColorStop(0.35, 'rgba(0,0,0,0.72)');
    mask.addColorStop(1, 'rgba(0,0,0,1)');
    rctx.fillStyle = mask;
    rctx.fillRect(0, 0, w, h);
    ctx.drawImage(rightCanvas, 0, 0);
  }

  // Voile chaleureux unifiant les deux portraits
  if (opts.harmonizeColors) {
    ctx.save();
    const warmWash = ctx.createRadialGradient(w * 0.5, h * 0.36, 60, w * 0.5, h * 0.45, w * 0.78);
    warmWash.addColorStop(0, 'rgba(243, 223, 178, 0.18)');
    warmWash.addColorStop(0.55, 'rgba(197, 160, 89, 0.06)');
    warmWash.addColorStop(1, 'rgba(16, 38, 30, 0.38)');
    ctx.fillStyle = warmWash;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Vignette cinématographique bas + bords pour lisibilité du texte en Hero
  const vignette = ctx.createLinearGradient(0, h * 0.56, 0, h);
  vignette.addColorStop(0, 'rgba(12, 24, 19, 0)');
  vignette.addColorStop(1, 'rgba(12, 24, 19, 0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Subtil faisceau doré vertical au point de fusion + bokeh
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(w * 0.43, 0, w * 0.57, 0);
  beam.addColorStop(0, 'rgba(243, 223, 178, 0)');
  beam.addColorStop(0.5, 'rgba(243, 223, 178, 0.24)');
  beam.addColorStop(1, 'rgba(243, 223, 178, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(w * 0.43, 0, w * 0.14, h);
  ctx.restore();

  drawGoldenBokeh(ctx, w, h, colors, 1.0);
  drawLuxuryFrame(ctx, w, h, colors);
  drawCenterEmblem(ctx, w * 0.5, h * 0.61, 40, colors);
}

/** Trace un chemin d'arche royale */
function traceArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  bottomRadius = 24
) {
  const archR = width / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + archR);
  ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false);
  ctx.lineTo(x + width, y + height - bottomRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - bottomRadius, y + height);
  ctx.lineTo(x + bottomRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - bottomRadius);
  ctx.closePath();
}

/** Style 2 : Double Arche Royale (2 arches dorées symétriques dans la zone sûre) */
function renderDoubleArchStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MontageRenderOptions,
  colors: ReturnType<typeof getPaletteColors>
) {
  // Fond velours profond radial
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.5, h * 0.8);
  bg.addColorStop(0, colors.soft);
  bg.addColorStop(0.55, colors.mid);
  bg.addColorStop(1, colors.deep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Motifs de lignes géométriques dorées très discrets en arrière-plan
  ctx.save();
  ctx.strokeStyle = colors.gold;
  ctx.globalAlpha = 0.12;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.44, 420, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.44, 455, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Arches hautes et généreuses remplissant élégamment le cadre 4:5
  const archW = 446;
  const archH = 1040;
  const archY = 120;
  const gap = 32;
  const leftX = Math.round((w - (archW * 2 + gap)) / 2);
  const rightX = leftX + archW + gap;

  const drawArchPortrait = (
    x: number,
    img: HTMLImageElement,
    adj: PhotoAdjustment
  ) => {
    // Ombre portée douce
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    traceArchPath(ctx, x, archY, archW, archH);
    ctx.fillStyle = colors.deep;
    ctx.fill();
    ctx.restore();

    // Photo clipsée dans l'arche
    ctx.save();
    traceArchPath(ctx, x, archY, archW, archH);
    ctx.clip();
    drawCoverImage(ctx, img, x, archY, archW, archH, adj, opts.harmonizeColors);
    ctx.restore();

    // Double bordure métallique dorée
    ctx.save();
    traceArchPath(ctx, x, archY, archW, archH);
    ctx.strokeStyle = createGoldLinearGradient(ctx, x, archY, x + archW, archY + archH, colors);
    ctx.lineWidth = 6;
    ctx.stroke();

    traceArchPath(ctx, x - 10, archY - 10, archW + 20, archH + 20, 30);
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.restore();
  };

  drawArchPortrait(leftX, opts.leftImage, opts.leftAdj);
  drawArchPortrait(rightX, opts.rightImage, opts.rightAdj);

  drawGoldenBokeh(ctx, w, h, colors, 0.85);
  drawLuxuryFrame(ctx, w, h, colors);
  drawCenterEmblem(ctx, w * 0.5, archY + archH - 96, 46, colors);
}

/** Style 3 : Médaillons Dorés Entrelacés */
function renderMedallionsStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MontageRenderOptions,
  colors: ReturnType<typeof getPaletteColors>
) {
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.5, h * 0.78);
  bg.addColorStop(0, colors.soft);
  bg.addColorStop(0.5, colors.mid);
  bg.addColorStop(1, colors.deep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Halo central lumineux
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.42, 440);
  halo.addColorStop(0, 'rgba(243, 223, 178, 0.28)');
  halo.addColorStop(1, 'rgba(243, 223, 178, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Deux médaillons ovales élégants légèrement superposés au centre (zone sûre mobile!)
  const rx = 215;
  const ry = 285;
  const cy = 530;
  const leftCx = w * 0.5 - 165;
  const rightCx = w * 0.5 + 165;

  const drawMedallion = (
    cx: number,
    img: HTMLImageElement,
    adj: PhotoAdjustment
  ) => {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = colors.deep;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    drawCoverImage(
      ctx,
      img,
      cx - rx,
      cy - ry,
      rx * 2,
      ry * 2,
      adj,
      opts.harmonizeColors
    );
    ctx.restore();

    // Triple anneau d'or
    const ringGrad = createGoldLinearGradient(ctx, cx - rx, cy - ry, cx + rx, cy + ry, colors);
    ctx.save();
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawMedallion(leftCx, opts.leftImage, opts.leftAdj);
  drawMedallion(rightCx, opts.rightImage, opts.rightAdj);

  drawGoldenBokeh(ctx, w, h, colors, 0.9);
  drawLuxuryFrame(ctx, w, h, colors);
  drawCenterEmblem(ctx, w * 0.5, cy + ry - 18, 46, colors);
}

/** Style 4 : Diptyque Cinéma (séparation diagonale dorée style éditorial) */
function renderDiptyqueStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MontageRenderOptions,
  colors: ReturnType<typeof getPaletteColors>
) {
  ctx.fillStyle = colors.deep;
  ctx.fillRect(0, 0, w, h);

  const topSplitX = Math.round(w * 0.56);
  const bottomSplitX = Math.round(w * 0.44);

  // Moitié gauche
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(topSplitX, 0);
  ctx.lineTo(bottomSplitX, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.clip();
  drawCoverImage(
    ctx,
    opts.leftImage,
    0,
    0,
    Math.round(w * 0.58),
    h,
    opts.leftAdj,
    opts.harmonizeColors
  );
  ctx.restore();

  // Moitié droite
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(topSplitX, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(bottomSplitX, h);
  ctx.closePath();
  ctx.clip();
  drawCoverImage(
    ctx,
    opts.rightImage,
    Math.round(w * 0.42),
    0,
    Math.round(w * 0.58),
    h,
    opts.rightAdj,
    opts.harmonizeColors
  );
  ctx.restore();

  // Voile bas pour contraste du texte Hero
  const bottomFade = ctx.createLinearGradient(0, h * 0.58, 0, h);
  bottomFade.addColorStop(0, 'rgba(12, 24, 19, 0)');
  bottomFade.addColorStop(1, 'rgba(12, 24, 19, 0.62)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);

  // Ruban diagonal doré métallique avec ombre douce
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = createGoldLinearGradient(ctx, topSplitX, 0, bottomSplitX, h, colors);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(topSplitX, 0);
  ctx.lineTo(bottomSplitX, h);
  ctx.stroke();
  ctx.restore();

  drawGoldenBokeh(ctx, w, h, colors, 0.85);
  drawLuxuryFrame(ctx, w, h, colors);
  drawCenterEmblem(ctx, w * 0.5, h * 0.52, 44, colors);
}

export function renderCoupleMontage(
  canvas: HTMLCanvasElement,
  options: MontageRenderOptions
) {
  canvas.width = MONTAGE_WIDTH;
  canvas.height = MONTAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const colors = getPaletteColors(options.accentPreset);
  ctx.clearRect(0, 0, MONTAGE_WIDTH, MONTAGE_HEIGHT);

  switch (options.style) {
    case 'double-arche':
      renderDoubleArchStyle(ctx, MONTAGE_WIDTH, MONTAGE_HEIGHT, options, colors);
      break;
    case 'medaillons':
      renderMedallionsStyle(ctx, MONTAGE_WIDTH, MONTAGE_HEIGHT, options, colors);
      break;
    case 'diptyque':
      renderDiptyqueStyle(ctx, MONTAGE_WIDTH, MONTAGE_HEIGHT, options, colors);
      break;
    case 'fusion':
    default:
      renderFusionStyle(ctx, MONTAGE_WIDTH, MONTAGE_HEIGHT, options, colors);
      break;
  }
}

/**
 * Exporte le canvas en JPEG optimisé sous ~200 Ko pour un chargement rapide sur mobile 4G.
 */
export function exportCanvasAsOptimizedJpeg(canvas: HTMLCanvasElement): {
  dataUrl: string;
  sizeKb: number;
} {
  let result = canvas.toDataURL('image/jpeg', 0.88);
  for (const quality of [0.86, 0.78, 0.70, 0.62, 0.54]) {
    const candidate = canvas.toDataURL('image/jpeg', quality);
    result = candidate;
    // Longueur base64 ~ 4/3 de la taille binaire -> 266_000 chars ≈ 195 Ko
    if (candidate.length <= 266_000) {
      break;
    }
  }
  const base64Part = result.split(',')[1] ?? '';
  const bytes = Math.round((base64Part.length * 3) / 4);
  return {
    dataUrl: result,
    sizeKb: Math.max(1, Math.round(bytes / 1024)),
  };
}

export function loadImageFromFile(file: File): Promise<{
  image: HTMLImageElement;
  objectUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ image: img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de lire cette image.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Redimensionne et compresse une photo unique côté navigateur en JPEG <= 200 Ko.
 */
export async function compressSingleImageFile(file: File): Promise<{
  dataUrl: string;
  sizeKb: number;
}> {
  const { image, objectUrl } = await loadImageFromFile(file);
  try {
    const maxDimension = 1400;
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas indisponible');
    ctx.drawImage(image, 0, 0, width, height);
    return exportCanvasAsOptimizedJpeg(canvas);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
