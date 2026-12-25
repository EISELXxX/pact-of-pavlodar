import React, {useRef, useEffect} from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, Easing, Img, staticFile, AbsoluteFill} from 'remotion';
import {loadFont as cond} from '@remotion/google-fonts/FiraSansExtraCondensed';
import {loadFont as sans} from '@remotion/google-fonts/FiraSansCondensed';
export const T = cond('normal', {weights: ['800', '900'], subsets: ['cyrillic', 'latin']}).fontFamily;
export const B = sans('normal', {weights: ['500', '700'], subsets: ['cyrillic', 'latin']}).fontFamily;
// Цвета взяты с флагов мода
export const C = {bone: '#f2ede0', navy: '#16242f', slate: '#29343f', wine: '#6d1f31', red: '#8f2434', gold: '#d9a93f', green: '#1f6245', blood: '#7a1218'};
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
const out = Easing.bezier(0.16, 1, 0.3, 1);
export const go = (t, a, d = 0.5, from = 0, to = 1, e = out) => interpolate(t, [a, a + d], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const I = ({s, ...p}) => <Img src={staticFile(s)} {...p} />;
// Кадр из мода с медленным наездом
export const Shot = ({s, z = [1.04, 1.14], d = 4, o = '50% 40%', dim = 0, x = 0}) => {
  const t = useT();
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <I s={s} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: o, transform: `translateX(${x}px) scale(${interpolate(t, [0, d], z)})`}} />
    {dim > 0 && <AbsoluteFill style={{background: '#000', opacity: dim}} />}
  </AbsoluteFill>;
};
// Строка выезжает из-под линии
export const Line = ({children, at = 0, size = 120, color = C.bone, w = 900, f = T, lh = 0.98, style}) => {
  const t = useT(), r = useRef(null);
  // Проверка вёрстки: строка не должна быть шире своего места
  useEffect(() => { const e = r.current; if (e && e.scrollWidth > e.clientWidth + 2) console.log('ШИРЕ МЕСТА', e.textContent, e.scrollWidth, e.clientWidth); });
  return <div ref={r} style={{overflow: 'hidden', flexShrink: 0, padding: '0.06em 0 0.24em', marginBottom: '-0.22em', whiteSpace: 'nowrap', ...style}}>
    <div style={{fontFamily: f, fontWeight: w, fontSize: size, lineHeight: lh, color, transform: `translateY(${go(t, at - 0.14, 0.5, 118, 0)}%)`}}>{children}</div>
  </div>;
};
export const Text = ({children, at = 0, size = 44, color = C.bone, style}) => {
  const t = useT();
  return <div style={{fontFamily: B, fontWeight: 500, fontSize: size, lineHeight: 1.3, color, opacity: go(t, at - 0.1, 0.35), flexShrink: 0, ...style}}>{children}</div>;
};
export const Flash = ({at = 0, d = 0.35, c = '#fff', o = 0.85}) => {
  const t = useT();
  return t < at ? null : <AbsoluteFill style={{background: c, opacity: go(t, at, d, o, 0)}} />;
};
// Занавес цвета страны, которым открывается сцена
export const Wipe = ({c, at = 0}) => {
  const t = useT(), a = go(t, at - 0.06, 0.4, 0, 100);
  return a >= 100 ? null : <AbsoluteFill style={{background: c, clipPath: `inset(0 0 0 ${a}%)`}} />;
};
const P = {fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round'};
export const Icon = ({n, s = 120}) => <svg width={s} height={s} viewBox="0 0 100 100" {...P}>{[
  <><rect x="18" y="16" width="64" height="20" rx="3" /><rect x="18" y="40" width="64" height="20" rx="3" /><rect x="18" y="64" width="64" height="20" rx="3" /><path d="M28 26h1M28 50h1M28 74h1M50 26h22M50 50h22M50 74h22" /></>,
  <><path d="M16 72 12 30l22 18 16-28 16 28 22-18-4 42z" /><path d="M18 84h64" /></>,
  <><rect x="12" y="24" width="76" height="54" rx="3" /><path d="m13 28 37 28 37-28" /></>,
  <><path d="m12 26 25-9 26 9 25-9v57l-25 9-26-9-25 9zM37 17v57M63 26v57" /></>,
  <><rect x="20" y="12" width="60" height="76" rx="3" /><path d="M32 32h2M32 50h2M32 68h2M44 32h24M44 50h24M44 68h24" /></>,
][n]}</svg>;
// Флаги Данияла перерисованы в векторе по файлам мода
const Cat = ({y = 0}) => <g transform={`translate(0 ${y})`}><path fill={C.bone} d="M290 150 340 176 480 176 530 150 530 262C530 330 470 360 410 374 350 360 290 330 290 262Z" />
  <path fill="#111820" d="m328 226 58 26-10 16c-24 4-44-10-48-42zM492 226l-58 26 10 16c24 4 44-10 48-42zM398 300h24l-12 16z" /></g>;
export const CatFlag = () => <svg viewBox="0 0 820 520" width="100%" height="100%"><path fill={C.slate} d="M0 0h820v520H0z" /><path fill={C.navy} d="M0 135h820v250H0z" /><path stroke="#7f9296" strokeWidth="12" d="M0 135h820M0 385h820" /><Cat /></svg>;
export const OrderFlag = () => <svg viewBox="0 0 820 520" width="100%" height="100%"><path fill="#121216" d="M0 0h820v520H0z" /><path fill={C.blood} d="M0 105h820v310H0z" /><path stroke={C.gold} strokeWidth="14" d="M0 105h820M0 415h820" /><Cat y={22} />
  <path fill="#121216" stroke={C.gold} strokeWidth="8" d="M280 88h260l-34 74H314z" /><path fill={C.gold} d="M306 160h208v22H306z" /><circle cx="410" cy="124" r="15" fill={C.gold} /></svg>;
