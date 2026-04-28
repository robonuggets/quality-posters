#!/usr/bin/env node
/**
 * Quality Posters generator.
 *
 *   node generate.js "<brief>"                     # auto-pick style, 1 image
 *   node generate.js "<brief>" --style=<style_id>  # force a style
 *   node generate.js "<brief>" --n=3               # 3 variations
 *   node generate.js "<brief>" --ref=<image_url>   # for luxury-real-estate
 *   node generate.js --list                        # list all styles
 *
 * Reads FAL_KEY from .env (or process.env). Writes PNGs to ./out/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { styles, pickStyle } from './styles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'out');
fs.mkdirSync(OUT_DIR, { recursive: true });

function loadFalKey() {
  if (process.env.FAL_KEY) return process.env.FAL_KEY;
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const m = fs.readFileSync(envPath, 'utf8').match(/FAL_KEY=(.+)/);
    if (m) return m[1].trim();
  }
  throw new Error('FAL_KEY missing. Add it to .env or export it.');
}

function parseArgs(argv) {
  const args = { brief: '', style: null, n: 1, ref: null, list: false };
  for (const a of argv.slice(2)) {
    if (a === '--list') args.list = true;
    else if (a.startsWith('--style=')) args.style = a.slice(8);
    else if (a.startsWith('--n=')) args.n = Math.max(1, parseInt(a.slice(4), 10) || 1);
    else if (a.startsWith('--ref=')) args.ref = a.slice(6);
    else if (!a.startsWith('--') && !args.brief) args.brief = a;
  }
  return args;
}

function listStyles() {
  console.log('\nAvailable styles:\n');
  for (const [id, s] of Object.entries(styles)) {
    const photo = s.needsPhoto ? '  [needs --ref=<url>]' : '';
    console.log(`  ${id.padEnd(24)} ${s.label}${photo}`);
  }
  console.log(`\n${Object.keys(styles).length} total.\n`);
}

async function generateOne({ falKey, styleId, brief, ref, variant }) {
  const style = styles[styleId];
  if (!style) throw new Error(`Unknown style: ${styleId}`);

  // Parse the brief into structured fields. The brief is freeform — pass it
  // as the `subject` and let the style template fill in defaults for the rest.
  const input = { subject: brief || undefined };
  const prompt = style.build(input) + (variant > 0 ? ` (variation ${variant + 1}: subtly shift colour accent and framing)` : '');

  const usePhotoEdit = style.needsPhoto && ref;
  const endpoint = usePhotoEdit
    ? 'https://fal.run/openai/gpt-image-2/edit'
    : 'https://fal.run/openai/gpt-image-2';
  const body = {
    prompt,
    image_size: 'portrait_16_9',
    quality: 'medium',
    num_images: 1,
    output_format: 'png',
  };
  if (usePhotoEdit) body.image_urls = [ref];

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Key ${falKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.images?.length) throw new Error(`No images: ${JSON.stringify(json).slice(0, 300)}`);

  const ts = Date.now();
  const out = [];
  for (const img of json.images) {
    const fp = path.join(OUT_DIR, `${styleId}_${ts}_v${variant + 1}.png`);
    const buf = Buffer.from(await (await fetch(img.url)).arrayBuffer());
    fs.writeFileSync(fp, buf);
    out.push(fp);
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.list) return listStyles();
  if (!args.brief) {
    console.error('Usage: node generate.js "<brief>" [--style=ID] [--n=N] [--ref=<url>]');
    console.error('       node generate.js --list');
    process.exit(1);
  }

  const styleId = args.style || pickStyle(args.brief);
  if (!styleId) {
    console.error(`No style matched the brief. Pass --style=<id> or run --list to see options.`);
    process.exit(1);
  }
  const style = styles[styleId];
  console.log(`Style: ${styleId} (${style.label})`);
  if (style.needsPhoto && !args.ref) {
    console.error(`Style "${styleId}" needs --ref=<image_url>.`);
    process.exit(1);
  }

  const falKey = loadFalKey();
  const saved = [];
  for (let v = 0; v < args.n; v++) {
    process.stdout.write(`  generating ${v + 1}/${args.n}... `);
    try {
      const files = await generateOne({ falKey, styleId, brief: args.brief, ref: args.ref, variant: v });
      saved.push(...files);
      console.log(files.map((f) => path.relative(__dirname, f)).join(', '));
    } catch (e) {
      console.error(`FAILED: ${e.message}`);
    }
    if (v < args.n - 1) await new Promise((r) => setTimeout(r, 1500));
  }
  console.log(`\nDone. ${saved.length} file(s) in ${OUT_DIR}.`);
  console.log(`To layer for editing: open the PNG in Canva and run Magic Layers / Smart Layers.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
