// Картинки из Astra в игру.
//   node Development/tools/pact_art.mjs refs   выгружает образцы (флаги и портреты) в Development/astra/refs
//   node Development/tools/pact_art.mjs        берёт Development/astra/in/*.png|jpg|webp и ставит их в игру
// Имя файла решает всё: QDN_fascism.png станет флагом, leader_QMD_hall.png станет портретом.
import {createRequire} from 'module';
import {fileURLToPath} from 'url';
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const need = createRequire(path.join(root, 'promo/package.json'));
let sharp;
try { sharp = need('sharp'); } catch { console.error('Нет библиотеки sharp. Выполни: npm install --prefix promo'); process.exit(1); }
const gfx = path.join(root, 'Development/campaign-user/mod/pact_nations/gfx');
const flags = path.join(gfx, 'flags'), faces = path.join(gfx, 'leaders/PACT');
const inbox = path.join(root, 'Development/astra/in'), refs = path.join(root, 'Development/astra/refs');
const SIZES = [['', 82, 52], ['medium', 41, 26], ['small', 10, 7]];

function readTga(file) {
  const b = fs.readFileSync(file), w = b.readUInt16LE(12), h = b.readUInt16LE(14), start = 18 + b[0], out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = start + 4 * (((b[17] & 32) ? y : h - 1 - y) * w + x), o = 4 * (y * w + x);
    out[o] = b[i + 2]; out[o + 1] = b[i + 1]; out[o + 2] = b[i]; out[o + 3] = b[i + 3];
  }
  return {data: out, info: {width: w, height: h, channels: 4}};
}
function writeTga(file, rgba, w, h) {
  const b = Buffer.alloc(18 + w * h * 4); b[2] = 2; b.writeUInt16LE(w, 12); b.writeUInt16LE(h, 14); b[16] = 32; b[17] = 8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = 4 * (y * w + x), o = 18 + 4 * ((h - 1 - y) * w + x);
    b[o] = rgba[i + 2]; b[o + 1] = rgba[i + 1]; b[o + 2] = rgba[i]; b[o + 3] = 255;
  }
  fs.writeFileSync(file, b);
}
const fit = (img, w, h) => sharp(img).rotate().flatten({background: '#000'}).resize(w, h, {fit: 'cover', kernel: 'lanczos3'}).sharpen({sigma: 0.6}).ensureAlpha().raw().toBuffer();

if (process.argv[2] === 'refs') {
  fs.mkdirSync(refs, {recursive: true});
  let n = 0;
  for (const [dir, pre, size] of [[flags, 'flag_', 1312], [faces, 'leader_', 936]]) for (const f of fs.readdirSync(dir).filter(f => /^Q[A-Z]{2}\.tga$/.test(f))) {
    const t = readTga(path.join(dir, f));
    await sharp(t.data, {raw: t.info}).resize({width: size, kernel: 'lanczos3'}).png().toFile(path.join(refs, pre + f.replace('.tga', '.png'))); n++;
  }
  console.log('образцов', n, '->', refs); process.exit();
}
let ok = 0, bad = 0;
for (const f of fs.existsSync(inbox) ? fs.readdirSync(inbox) : []) {
  if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
  const key = f.replace(/\.\w+$/, ''), src = path.join(inbox, f), face = key.startsWith('leader_'), name = face ? key.slice(7) : key;
  const target = path.join(face ? faces : flags, name + '.tga');
  if (!/^[A-Za-z0-9_]+$/.test(name) || !fs.existsSync(target)) { console.log('НЕ ЗНАЮ', f, '— проверь имя по таблице в docs/astra-prompt.md'); bad++; continue; }
  if (face) writeTga(target, await fit(src, 156, 210), 156, 210);
  else for (const [d, w, h] of SIZES) writeTga(path.join(flags, d, name + '.tga'), await fit(src, w, h), w, h);
  console.log('готово', f, face ? '-> портрет' : '-> флаг'); ok++;
}
console.log(`поставлено ${ok}, непонятных имён ${bad}`);
process.exit(bad ? 1 : 0);
