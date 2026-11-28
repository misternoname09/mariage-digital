import fs from 'node:fs';
import path from 'node:path';

const baseUrl = (process.env.EXPORT_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const outDir = path.join(process.cwd(), 'exports');

const targets = [
  { url: `${baseUrl}/affiche`, file: 'affiche-mariage-1080x1350.png', expected: [1080, 1350] },
  {
    url: `${baseUrl}/affiche?format=story`,
    file: 'affiche-mariage-story-1080x1920.png',
    expected: [1080, 1920],
  },
];

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  for (const target of targets) {
    const res = await fetch(target.url);
    if (!res.ok) {
      throw new Error(`Échec sur ${target.url} (HTTP ${res.status})`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width !== target.expected[0] || height !== target.expected[1]) {
      throw new Error(
        `Dimensions inattendues pour ${target.file} : ${width}x${height} (attendu ${target.expected.join('x')})`
      );
    }

    const outPath = path.join(outDir, target.file);
    fs.writeFileSync(outPath, buf);
    console.log(`OK ${target.file} (${width}x${height}, ${(buf.byteLength / 1024).toFixed(1)} Ko)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
