import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate} from 'remotion';
import {T, B, C, I, Shot, Line, Text, Flash, Wipe, Icon, CatFlag, OrderFlag, useT, go} from './kit';
import trees from './trees.json';

const W = ['QIM', 'QDV', 'QDN', 'QAD', 'QMD'], N = ['Имран', 'Давид', 'Даниял', 'Адам', 'Мадияр'];

// 0–4: лобби пустеет ровно в полночь
const Lobby = () => {
  const t = useT(), s = Math.floor(t), mid = t >= 3;
  return <AbsoluteFill style={{background: '#000'}}>
    <Shot s="bg_menu.jpg" dim={0.72} />
    <AbsoluteFill style={{padding: '90px 120px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div><Line size={106}>Лобби «Мясорубка»</Line><Text at={0.2} size={42}>31 декабря 1935 года, в игре {mid ? Math.max(0, 5 - Math.floor((t - 3) / 0.15) - 1) : 5} из 5</Text></div>
        <div style={{fontFamily: T, fontWeight: 900, fontSize: 190, lineHeight: 0.9, color: mid ? C.gold : C.bone, fontVariantNumeric: 'tabular-nums'}}>{mid ? '00:00:00' : `23:59:5${7 + s}`}</div>
      </div>
      <div style={{display: 'flex', gap: 30, marginTop: 56}}>{W.map((k, i) => {
        const gone = t >= 3 + i * 0.15, a = go(t, 0.15 + i * 0.1, 0.5);
        return <div key={k} style={{flex: 1, opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
          <div style={{height: 500, background: '#0c0c0c', overflow: 'hidden'}}>
            <I s={`p_${k}.png`} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%', filter: gone ? 'grayscale(1) brightness(.16)' : 'none'}} /></div>
          <div style={{fontFamily: T, fontWeight: 800, fontSize: 66, color: gone ? '#6b6b6b' : C.bone, marginTop: 14, lineHeight: 1}}>{N[i]}</div>
          <div style={{fontFamily: B, fontWeight: 700, fontSize: 32, color: gone ? '#c9505f' : '#79b894'}}>{gone ? 'вышел из игры' : 'готов'}</div>
        </div>; })}</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
// 4–6
const Slam = () => {
  const t = useT();
  return <AbsoluteFill><Shot s="bg_airfield.jpg" z={[1.18, 1.08]} d={2} dim={0.45} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: T, fontWeight: 900, fontSize: 290, lineHeight: 0.9, color: C.bone, whiteSpace: 'nowrap', transform: `scale(${go(t, 0, 0.35, 1.5, 1) + t * 0.015})`}}>Лобби закрыто</div>
    </AbsoluteFill><Flash /></AbsoluteFill>;
};
// 6–10: настоящий кадр из игры
const Secret = () => {
  const t = useT(), a = go(t, 0.05, 0.8);
  return <AbsoluteFill style={{background: '#000'}}><Shot s="bg_telephone.jpg" dim={0.82} />
    <div style={{position: 'absolute', left: 120, top: 200, width: 900}}>
      <Line at={0.1} size={162}>Это сделал</Line><Line at={0.2} size={162}>один из вас</Line>
      <Text at={0.9} size={52} style={{marginTop: 50, width: 700}}>Игра сама выбирает виновника и говорит об этом только ему.</Text>
      <Text at={1.9} size={52} color={C.gold} style={{marginTop: 30, width: 700}}>Остальные ищут его по страницам журнала.</Text>
    </div>
    <I s="g_event.png" style={{position: 'absolute', right: 110, top: 105, width: 890, opacity: a, transform: `translateX(${(1 - a) * 200}px) rotate(${1.6 - t * 0.2}deg)`, boxShadow: '0 30px 90px #000'}} />
  </AbsoluteFill>;
};
// 10–20: пять частей, по такту на каждую
const PARTS = [
  {i: 0, bg: 'wager', c: C.wine, side: 'l', part: 'Сервер', what: 'Подключает друзей к исследованиям и отключает врагов'},
  {i: 1, bg: 'courier', c: '#234a86', side: 'r', part: 'Права админа', two: ['Права', 'админа'], what: 'Мут на 90 дней или кик из альянса'},
  {i: 2, bg: 'horseman', c: C.navy, side: 'l', part: 'Приглашение', what: 'Зовёт в альянс любую малую страну', z: [1.3, 1.36], o: '0% 0%'},
  {i: 3, bg: 'telephone', c: C.red, side: 'r', part: 'Карта', what: 'Дорисовывает границу и даёт повод для войны'},
  {i: 4, bg: 'harbor', c: '#1d3a5e', side: 'l', part: 'Список состава', two: ['Список', 'состава'], what: 'Четыре готовые дивизии себе или другу'},
];
const Part = ({p}) => {
  const t = useT(), a = go(t, 0.02, 0.45), w = 760;
  return <AbsoluteFill><Shot s={`bg_${p.bg}.jpg`} d={2} z={p.z || [1.03, 1.1]} o={p.o || (p.side === 'l' ? '80% 30%' : '20% 30%')} />
    <div style={{position: 'absolute', top: 0, bottom: 0, [p.side === 'l' ? 'left' : 'right']: 0, width: w, background: p.c, transform: `translateX(${(1 - a) * (p.side === 'l' ? -w : w)}px)`, padding: '110px 80px 0', boxSizing: 'border-box'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}><I s={`f_${W[p.i]}.png`} style={{width: 164, height: 104}} /><Line at={0.1} size={96} w={800}>{N[p.i]}</Line></div>
      <div style={{color: C.gold, marginTop: p.two ? 50 : 90}}><Icon n={p.i} s={180} /></div>
      <div style={{marginTop: 24}}>{(p.two || [p.part]).map((x, j) => <Line key={x} at={0.18 + j * 0.08} size={p.part === 'Приглашение' ? 110 : 164}>{x}</Line>)}</div>
      <Text at={0.35} size={50} style={{marginTop: 34}}>{p.what}</Text>
    </div></AbsoluteFill>;
};
// 20–24
const Rule = () => {
  const t = useT();
  return <AbsoluteFill style={{background: '#000'}}><Shot s="bg_menu.jpg" dim={0.78} />
    <AbsoluteFill style={{padding: '130px 120px'}}>
      <Line size={160}>Собери три части из пяти</Line>
      <div style={{display: 'flex', gap: 34, margin: '70px 0 60px'}}>{PARTS.map((p, i) => {
        const on = [0, 2, 3].includes(i) && t > 0.5 + [0, 2, 3].indexOf(i) * 0.5, k = on ? go(t, 0.5 + [0, 2, 3].indexOf(i) * 0.5, 0.35, 1.14, 1) : 1;
        return <div key={i} style={{flex: 1, height: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: on ? C.gold : '#1c1c1c', color: on ? '#000' : '#8b877e', transform: `scale(${k})`}}>
          <Icon n={i} s={130} /><div style={{fontFamily: B, fontWeight: 700, fontSize: 32}}>{p.part}</div></div>; })}</div>
      <Text at={2} size={56}>Удержи их до полуночи 1 января 1940 года.</Text>
      <Text at={2.4} size={56} color={C.gold} style={{marginTop: 10}}>Откроешь лобби заново и станешь админом.</Text>
    </AbsoluteFill></AbsoluteFill>;
};
// Настоящее дерево фокусов из файлов мода
const Tree = ({k, from, to, d, line, box, ink}) => {
  const t = useT(), f = trees[k], id = Object.fromEntries(f.map(q => [q.id, q])), X = 160, Y = 210;
  const p = interpolate(t, [0, d], [0, 1], {extrapolateRight: 'clamp'}), cx = from[0] + (to[0] - from[0]) * p, cy = from[1] + (to[1] - from[1]) * p, z = from[2] + (to[2] - from[2]) * p;
  return <AbsoluteFill style={{overflow: 'hidden'}}><div style={{position: 'absolute', left: 960, top: 440, transform: `scale(${z}) translate(${-cx * X}px, ${-cy * Y}px)`, transformOrigin: '0 0'}}>
    <svg style={{position: 'absolute', overflow: 'visible'}} width="1" height="1">{f.flatMap(q => q.pre.filter(r => id[r]).map(r => { const a = id[r], m = (a.y + 0.5) * Y;
      return <path key={q.id + r} d={`M${a.x * X} ${a.y * Y}V${Math.max(m, a.y * Y + 95)}H${q.x * X}V${q.y * Y}`} fill="none" stroke={line} strokeWidth="5" opacity={go(t, -0.35 + a.y * 0.09, 0.4)} />; }))}</svg>
    {f.map(q => { const a = go(t, -0.4 + q.y * 0.09, 0.4);
      return <div key={q.id} style={{position: 'absolute', left: q.x * X - 148, top: q.y * Y - 58, width: 296, height: 116, boxSizing: 'border-box', background: box, border: `4px solid ${line}`, color: ink, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 10px', fontFamily: B, fontWeight: 700, fontSize: q.n.length > 26 ? 31 : 37, lineHeight: 1.08, opacity: a, transform: `scale(${0.7 + 0.3 * a})`}}>{q.n}</div>; })}
  </div></AbsoluteFill>;
};
const Head = ({k, name, c}) => <div style={{display: 'flex', alignItems: 'center', gap: 30}}><I s={`f_${k}.png`} style={{width: 164, height: 104}} /><Line size={110} w={800} color={c}>{name}</Line></div>;
// 24–28
const Shifts = () => {
  const t = useT(), on = t < 1.5 ? 0 : t < 2.5 ? 1 : 2, S = [['p_QIM', 'Имран', 'Армия бьёт на 10% сильнее'], ['p_egor', 'Егор', 'Заводы дают на 15% больше'], ['p_ruslan', 'Руслан', 'Снабжения уходит на 20% меньше']];
  return <AbsoluteFill style={{background: C.wine, padding: '80px 110px', boxSizing: 'border-box'}}>
    <div style={{display: 'flex', gap: 80}}><div style={{width: 640}}><Head k="QIM" name="Имран" /><Line at={0.15} size={138} style={{marginTop: 90}}>Компьютер</Line><Line at={0.25} size={138}>один</Line><Line at={0.35} size={138}>на троих</Line>
      <Text at={0.9} size={46} style={{marginTop: 46}}>Кто из братьев за ним сидит, тот и правит. Каждые 120 дней смена.</Text></div>
      <div style={{flex: 1, display: 'flex', gap: 26, alignItems: 'center'}}>{S.map(([f, n, b], i) => { const o = on === i, a = go(t, 0.2 + i * 0.1, 0.5);
        return <div key={n} style={{flex: 1, opacity: a, transform: `translateY(${(1 - a) * 80 - (o ? 24 : 0)}px)`}}>
          <div style={{border: `10px solid ${o ? C.gold : '#4c1522'}`, height: 440, background: '#4c1522'}}><I s={`${f}.png`} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%', filter: o ? 'none' : 'grayscale(1) brightness(.5)'}} /></div>
          <div style={{fontFamily: T, fontWeight: 900, fontSize: 84, color: o ? C.gold : '#b58a90', marginTop: 16, lineHeight: 1}}>{n}</div>
          <div style={{fontFamily: B, fontWeight: 500, fontSize: 36, lineHeight: 1.2, height: 130, color: C.bone, opacity: o ? 1 : 0.35}}>{b}</div></div>; })}</div></div>
    <Wipe c={C.gold} /></AbsoluteFill>;
};
const Banner = ({c, children}) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: c, padding: '26px 110px 40px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>{children}</div>;
// 28–31
const Ways = ({bg, name, k, rows, c, h: H = 235, step = 0.25}) => { const t = useT();
  return <AbsoluteFill style={{background: bg, padding: '80px 110px', boxSizing: 'border-box'}}><Head k={k} name={name} />
    <div style={{marginTop: 60}}>{rows.map(([h, b, f], i) => { const a = go(t, 0.1 + i * step, 0.5);
      return <div key={h} style={{display: 'flex', alignItems: 'center', gap: 60, height: H, borderTop: `4px solid ${c}`, transform: `translateX(${(1 - a) * -300}px)`, opacity: a}}>
        {f && <I s={f} style={{width: 176, height: 112}} />}<div style={{width: f ? 800 : 960, fontFamily: T, fontWeight: 900, fontSize: f ? 90 : 98, lineHeight: 0.95, color: C.bone, whiteSpace: 'nowrap'}}>{h}</div>
        <div style={{flex: 1, fontFamily: B, fontWeight: 500, fontSize: 42, lineHeight: 1.25, color: C.bone}}>{b}</div></div>; })}</div></AbsoluteFill>; };
// 31–34: шесть поясов загораются по очереди
const BELTS = [['Жёлтый', '30 дивизий'], ['Оранжевый', '22 завода'], ['Зелёный', '5000 винтовок'], ['Синий', '60 опыта армии'], ['Красный', 'спарринг с другом'], ['Чёрный', 'большая армия']];
const Belts = () => { const t = useT();
  return <AbsoluteFill style={{background: '#1d3a5e', padding: '80px 110px', boxSizing: 'border-box'}}><Head k="QMD" name="Мадияр" />
    <Line at={0.1} size={168} style={{marginTop: 40}}>Шесть экзаменов на пояс</Line>
    <div style={{display: 'flex', gap: 24, marginTop: 60}}>{BELTS.map(([n, q], i) => { const at = 0.5 + i * 0.25, on = t > at, s = on ? go(t, at, 0.3, 1.18, 1) : 1;
      return <div key={n} style={{flex: '1 1 0', minWidth: 0, opacity: go(t, 0.1 + i * 0.05, 0.4)}}><I s={on ? `belt_${i + 1}.png` : `belt_${i + 1}_off.png`} style={{width: '100%', display: 'block', transform: `scale(${s})`}} />
        <div style={{fontFamily: T, fontWeight: 900, fontSize: 54, lineHeight: 1, marginTop: 22, color: on ? C.gold : '#8fa3b8'}}>{n}</div><div style={{fontFamily: B, fontWeight: 500, fontSize: 32, marginTop: 8, color: C.bone}}>{q}</div></div>; })}</div>
    <Text at={0.6} size={54} style={{marginTop: 56}}>Каждый пояс учит игре и даёт бонус до конца партии.</Text><Wipe c={C.bone} /></AbsoluteFill>; };
// 34–36
const MadTree = () => <AbsoluteFill style={{background: '#13263d'}}><Tree k="qmd" d={2} from={[38, 1.6, 1.05]} to={[37, 3.4, 0.44]} line="#6f8fb3" box="#1d3a5e" ink={C.bone} /><Banner c={C.gold}><Line size={150} color="#000">79 фокусов, четыре дороги</Line></Banner></AbsoluteFill>;
// 38–42
const K = [['Уайтхолм', 'четыре верфи'], ['Вельдфьорд', '14 кораблей'], ['Кошачья Гавань', 'береговые форты'], ['Рикхольм', 'хорошие дороги'], ['Порт Монро', '25 конвоев'], ['Кокшетау', 'военный завод'], ['Бухта Белого Флага', 'мир до 1937 года']];
const ORD = [0, 2, 4, 5];
const Cantons = () => { const t = useT(), votes = ORD.filter((_, j) => t > 1 + j * 0.5).length;
  return <AbsoluteFill style={{background: C.navy, padding: '80px 110px', boxSizing: 'border-box'}}><Head k="QDN" name="Даниял" />
    <Line at={0.15} size={168} style={{marginTop: 40}}>Семь кантонов голосуют</Line>
    <div style={{display: 'flex', gap: 20, marginTop: 50}}>{K.map(([n, q], i) => { const j = ORD.indexOf(i), on = j >= 0 && t > 1 + j * 0.5, a = go(t, 0.2 + i * 0.06, 0.5), s = on ? go(t, 1 + j * 0.5, 0.35, 1.3, 1) : 1;
      return <div key={n} style={{flex: '1 1 0', textAlign: 'center', opacity: a}}><I s={on ? 'canton_on.png' : 'canton_off.png'} style={{width: 176, height: 176, transform: `scale(${s})`}} />
        <div style={{fontFamily: B, fontWeight: 700, fontSize: 33, lineHeight: 1.1, height: 76, marginTop: 16, color: on ? C.bone : '#93a0a8'}}>{n}</div><div style={{fontFamily: B, fontSize: 29, color: '#93a0a8'}}>{q}</div></div>; })}</div>
    <div style={{display: 'flex', alignItems: 'baseline', gap: 46, marginTop: 44}}><div style={{fontFamily: T, fontWeight: 900, fontSize: 150, lineHeight: 1, color: votes > 3 ? C.gold : C.bone, whiteSpace: 'nowrap'}}>{votes} из 7</div>
      <Text at={2.55} size={54}>Четыре голоса открывают войну, альянсы и новый строй.</Text></div>
    <Wipe c="#7f9296" /></AbsoluteFill>; };
// 42–45: флаг меняется на первом ударе
const Order = () => { const t = useT(), sw = go(t, 1, 0.5, 0, 100), dark = t > 1;
  return <AbsoluteFill style={{background: dark ? '#121216' : C.navy}}>
    <div style={{position: 'absolute', left: 110, top: 190, width: 1010, height: 640, boxShadow: '0 30px 80px #0009', transform: `scale(${1 + t * 0.012})`}}><div style={{position: 'absolute', inset: 0}}><CatFlag /></div><div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - sw}% 0 0)`}}><OrderFlag /></div></div>
    <div style={{position: 'absolute', left: 1200, top: 185, width: 640}}><Line size={162}>Приказ</Line><Line at={0.1} size={162}>адмирала</Line>
      <Text at={1.2} size={46} color={C.gold} style={{marginTop: 40}}>Собрание распущено. Голосов больше нет.</Text>
      <Text at={1.5} size={46} style={{marginTop: 26}}>Назови город друга и возьми его за 300 дней.</Text></div><Flash at={1} o={0.5} /></AbsoluteFill>; };
// 45–48: у каждого правителя свой бонус
const LEAD = ['Наука идёт быстрее', 'Шифры и разведка', 'Верфи и флот', 'Танки бьют сильнее', 'Армия быстро учится'];
const Leaders = () => { const t = useT();
  return <AbsoluteFill style={{background: C.blood, padding: '80px 110px', boxSizing: 'border-box'}}><Line size={150}>У правителей свои бонусы</Line>
    <div style={{display: 'flex', gap: 28, marginTop: 50}}>{W.map((k, i) => { const a = go(t, 0.15 + i * 0.12, 0.45);
      return <div key={k} style={{flex: '1 1 0', opacity: a, transform: `translateY(${(1 - a) * 70}px)`}}><div style={{height: 440, overflow: 'hidden', background: '#000'}}><I s={`p_${k}.png`} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%'}} /></div>
        <div style={{fontFamily: T, fontWeight: 900, fontSize: 74, lineHeight: 1, marginTop: 18, color: C.bone}}>{N[i]}</div><div style={{fontFamily: B, fontWeight: 700, fontSize: 36, lineHeight: 1.15, marginTop: 8, color: C.gold}}>{LEAD[i]}</div></div>; })}</div></AbsoluteFill>; };
// 48–54: доли фокусов у троих
const NUM = [['Временные баффы', [70, 0], [80, 0], [74, 0]], ['Постоянные духи', [14, 42], [10, 47], [10, 47]], ['Фокусы с условием', [9, 76], [11, 79], [10, 73]]];
const Numbers = () => { const t = useT(), Bar = ({v, at, n}) => { const p = go(t, at, 0.9), x = v[0] + (v[1] - v[0]) * p;
  return <div style={{display: 'flex', alignItems: 'center', height: 62}}><div style={{width: 170, fontFamily: B, fontSize: 38, color: C.bone}}>{n}</div>
    <div style={{flex: 1, height: 40, position: 'relative', background: '#232323'}}><div style={{position: 'absolute', inset: 0, width: `${v[0]}%`, background: '#5a5a5a'}} /><div style={{position: 'absolute', inset: 0, width: `${x}%`, background: C.gold}} /></div>
    <div style={{width: 440, textAlign: 'right', fontFamily: T, fontWeight: 900, fontSize: 66, lineHeight: 1, color: C.bone, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}><span style={{color: '#8d8d8d', fontWeight: 800}}>{v[0]}% → </span>{Math.round(x)}%</div></div>; };
  return <AbsoluteFill style={{background: '#000', padding: '50px 120px', boxSizing: 'border-box'}}><Line size={128}>Теперь фокусы меняют игру</Line>
    <Text at={0.3} size={38} color="#a9a9a9" style={{marginTop: 8}}>Доля фокусов в дереве. Серым было, золотым стало.</Text>
    <div style={{marginTop: 20}}>{NUM.map(([h, a, b, c], i) => <div key={h} style={{marginBottom: 18, opacity: go(t, 0.4 + i * 1, 0.3)}}><div style={{fontFamily: T, fontWeight: 800, fontSize: 58, lineHeight: 1.05, color: C.bone}}>{h}</div><Bar n="Имран" v={a} at={0.7 + i} /><Bar n="Даниял" v={b} at={0.8 + i} /><Bar n="Мадияр" v={c} at={0.9 + i} /></div>)}</div></AbsoluteFill>; };
// 54–60
const End = () => { const t = useT();
  return <AbsoluteFill><Shot s="bg_airfield.jpg" d={6} z={[1.02, 1.12]} dim={0.35} />
    <AbsoluteFill style={{background: 'linear-gradient(transparent 20%, #000 88%)'}} />
    {t < 3 ? <div style={{position: 'absolute', left: 120, bottom: 110}}><Line size={180}>Трое готовы</Line><Text at={0.4} size={56}>Имран, Даниял и Мадияр. Адам и Давид на очереди.</Text></div>
      : <div style={{position: 'absolute', left: 120, right: 120, bottom: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}><div><End2 /></div></div>}
    <AbsoluteFill style={{background: '#000', opacity: go(t, 5.5, 0.5)}} /></AbsoluteFill>; };
const End2 = () => { const t = useT() - 2.9, L = ({a, s, c, children}) => <div style={{fontFamily: T, fontWeight: 900, fontSize: s, lineHeight: 1.05, color: c, opacity: go(t, a, 0.25), whiteSpace: 'nowrap'}}>{children}</div>;
  return <><L a={0} s={260} c={C.bone}>Заходи в лобби</L><L a={1} s={130} c={C.gold}>Кто его закрыл?</L><div style={{fontFamily: B, fontWeight: 700, fontSize: 40, color: C.bone, opacity: go(t, 0.3, 0.3), marginTop: 26}}>PACT OF PAVLODAR, версия 0.14</div></>; };

// Толчок камеры на каждой склейке, вместе с ударом музыки
const Punch = ({children}) => { const t = useT(); return <AbsoluteFill style={{transform: `scale(${1 + 0.05 * Math.exp(-t * 8)})`}}>{children}</AbsoluteFill>; };
const S = ({a, b, children}) => <Sequence from={a * 60} durationInFrames={(b - a) * 60}><Punch>{children}</Punch></Sequence>;
export const Promo = () => <AbsoluteFill style={{background: '#000'}}>
  <Audio src={staticFile('music.wav')} />
  <S a={0} b={4}><Lobby /></S><S a={4} b={6}><Slam /></S><S a={6} b={10}><Secret /></S>
  {PARTS.map((p, i) => <S key={i} a={10 + i * 2} b={12 + i * 2}><Part p={p} /></S>)}
  <S a={20} b={24}><Rule /></S><S a={24} b={28}><Shifts /></S><S a={28} b={31}><Ways k="QIM" name="Имран" bg={C.wine} c="#a85a68" rows={[['Федерация трёх домов', 'По компьютеру каждому брату, и все три смены работают сразу'], ['Царство Первой Смены', 'Отобрать ключи и пережить гражданскую войну'], ['Сервер в аренду', 'Выбрать покровителя среди друзей и победить вместе с ним']]} /></S>
  <S a={31} b={34}><Belts /></S><S a={34} b={36}><MadTree /></S>
  <S a={36} b={38}><Ways k="QMD" name="Мадияр" bg="#1d3a5e" c="#6f8fb3" h={180} step={0.12} rows={[['Единый зал', 'Вернуться к тренеру и собрать альянс', 'f_pact_qmd_flag_hall.png'], ['Вольная Республика', 'Выборы капитана и наука', 'f_pact_vi_m52.png'], ['Тульская Коммуна', 'Один котёл на всех', 'f_pact_qmd_flag_kettle.png'], ['Протекторат Зала', 'Вызвать соседа на поклон', 'f_pact_vi_m51.png']]} /></S>
  <S a={38} b={42}><Cantons /></S><S a={42} b={45}><Order /></S><S a={45} b={48}><Leaders /></S><S a={48} b={54}><Numbers /></S><S a={54} b={60}><End /></S>
</AbsoluteFill>;
