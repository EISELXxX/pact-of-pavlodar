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
const icons = path.join(gfx, 'interface/ideas'), screens = path.join(gfx, 'loadingscreens');
// Иконки эффектов ложатся поверх картинок обычной игры по тому же пути, поэтому код духов менять не нужно
const ODD = {generic_research_bonus: 'generic_research_bonus.dds', generic_infantry_bonus: 'generic_infantry_bonus.dds', generic_morale_bonus: 'generic_morale_bonus.dds', generic_production_bonus: 'generic_production_bonus.dds', generic_goods_red_bonus: 'generic_goods_red_bonus.dds', generic_constitutional_guarantees: 'idea_generic_constitutional_guarantee.dds', generic_spy_intel: 'generic_spy_intel.dds', generic_victors_of_ww1: 'generic_victors_of_ww1.dds', generic_disjointed_gov: 'generic_disjointed_gov.dds', generic_wall_line: 'generic_wall_line.dds', generic_fascism_drift_bonus: 'generic_fascism_drift_bonus.dds', generic_volunteer_expedition_bonus: 'generic_volunteer_expedition_bonus.dds', generic_navy_bonus: 'generic_navy_bonus.dds', generic_democratic_drift_bonus: 'generic_democratic_drift_bonus.dds', generic_manpower_bonus: 'generic_manpower_bonus.dds', generic_intel_bonus: 'generic_intel_bonus.dds', generic_communism_drift_bonus: 'generic_communism_drift_bonus.dds', generic_air_bonus: 'generic_air_bonus.dds', generic_pp_unity_bonus: 'generic_pp_unity_bonus.dds', generic_spy_political: 'generic_spy_political.dds', generic_economic_increase: 'generic_economic_increase.dds'};
const SIZES = [['', 82, 52], ['medium', 41, 26], ['small', 10, 7]];

function readTga(file) {
  const b = fs.readFileSync(file), w = b.readUInt16LE(12), h = b.readUInt16LE(14), start = 18 + b[0], out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = start + 4 * (((b[17] & 32) ? y : h - 1 - y) * w + x), o = 4 * (y * w + x);
    out[o] = b[i + 2]; out[o + 1] = b[i + 1]; out[o + 2] = b[i]; out[o + 3] = b[i + 3];
  }
  return {data: out, info: {width: w, height: h, channels: 4}};
}
function writeTga(file, rgba, w, h, alpha = false) {
  const b = Buffer.alloc(18 + w * h * 4); b[2] = 2; b.writeUInt16LE(w, 12); b.writeUInt16LE(h, 14); b[16] = 32; b[17] = 8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = 4 * (y * w + x), o = 18 + 4 * ((h - 1 - y) * w + x);
    b[o] = rgba[i + 2]; b[o + 1] = rgba[i + 1]; b[o + 2] = rgba[i]; b[o + 3] = alpha ? rgba[i + 3] : 255;
  }
  fs.writeFileSync(file, b);
}
function writeDds(file, rgba, w, h) {
  const b = Buffer.alloc(128 + w * h * 4); b.write('DDS '); [124, 0x100F, h, w, w * 4].forEach((v, i) => b.writeUInt32LE(v, 4 + i * 4));
  [32, 0x41, 0, 32, 0xFF0000, 0xFF00, 0xFF].forEach((v, i) => b.writeUInt32LE(v, 76 + i * 4)); b.writeUInt32LE(0xFF000000, 104); b.writeUInt32LE(0x1000, 108);
  for (let i = 0; i < rgba.length; i += 4) { b[128 + i] = rgba[i + 2]; b[129 + i] = rgba[i + 1]; b[130 + i] = rgba[i]; b[131 + i] = rgba[i + 3]; }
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
  if (/^generic_\w+$/.test(key)) {
    const px = await sharp(src).resize(74, 74, {fit: 'contain', background: '#0000', kernel: 'lanczos3'}).ensureAlpha().raw().toBuffer();
    writeDds(path.join(icons, ODD[key] || `idea_${key}.dds`), px, 74, 74); console.log('готово', f, '-> иконка'); ok++; continue;
  }
  if (/^pact_regime_\w+$/.test(key) && fs.existsSync(path.join(icons, key + '.tga'))) {
    const px = await sharp(src).resize(74, 74, {fit: 'contain', background: '#0000', kernel: 'lanczos3'}).ensureAlpha().raw().toBuffer();
    writeTga(path.join(icons, key + '.tga'), px, 74, 74, true); console.log('готово', f, '-> иконка строя'); ok++; continue;
  }
  if (/^load_pact_\w+$/.test(key)) {
    const pic = await sharp(src).resize(2048, 1152, {fit: 'cover'}).png().toBuffer();
    const px = await sharp({create: {width: 2048, height: 1536, channels: 4, background: '#000'}}).composite([{input: pic, left: 0, top: 192}]).raw().toBuffer();
    writeDds(path.join(screens, key + '.dds'), px, 2048, 1536); console.log('готово', f, '-> загрузочный экран'); ok++; continue;
  }
  const target = path.join(face ? faces : flags, name + '.tga');
  if (!/^[A-Za-z0-9_]+$/.test(name) || !fs.existsSync(target)) { console.log('НЕ ЗНАЮ', f, '— проверь имя по таблице в docs/astra-prompt.md'); bad++; continue; }
  if (face) writeTga(target, await fit(src, 156, 210), 156, 210);
  else for (const [d, w, h] of SIZES) writeTga(path.join(flags, d, name + '.tga'), await fit(src, w, h), w, h);
  console.log('готово', f, face ? '-> портрет' : '-> флаг'); ok++;
}
console.log(`поставлено ${ok}, непонятных имён ${bad}`);
process.exit(bad ? 1 : 0);
