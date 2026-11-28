import fs from 'node:fs';
import path from 'node:path';
import { wedding } from '@/config/wedding';

function resolvePublicPath(relativeUrl: string): string {
  const clean = relativeUrl.replace(/^\/+/, '');
  return path.join(process.cwd(), 'public', clean);
}

/**
 * Vérifie côté serveur si le fichier photo des mariés (public/images/couple.jpg) existe déjà.
 */
export function hasCouplePhotoFile(): boolean {
  try {
    const filePath = resolvePublicPath(wedding.couple.photo);
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

/**
 * Lit la photo des mariés en data URI base64 pour next/og (ImageResponse),
 * afin d'éviter toute requête HTTP locale et de garantir le rendu hors-ligne.
 */
export function readCouplePhotoDataUri(): string | null {
  try {
    const filePath = resolvePublicPath(wedding.couple.photo);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return null;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
    const buffer = fs.readFileSync(filePath);
    return `data:${mime};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}
