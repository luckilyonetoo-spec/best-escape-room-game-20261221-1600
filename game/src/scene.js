// The study, drawn as one hand-built SVG frame. Every lock, clue and hiding
// place the player needs is visible in this single picture; the state flags
// swing the painting, light the keypad, drop the chain and open the door.

const BOOK_COLORS = ['#7a3b2e', '#2e5a50', '#8a6a2f', '#3c4a72', '#6b3550', '#4a5d23', '#93502c', '#33555e'];

function bookRow(x, y, width, seed) {
  let out = '';
  let cx = x;
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  while (cx < x + width - 14) {
    const w = 13 + Math.floor(rnd() * 12);
    const h = 52 + Math.floor(rnd() * 22);
    const c = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
    const lean = rnd() > 0.92 ? ` transform="rotate(9 ${cx} ${y})"` : '';
    out += `<g${lean}><rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="rgba(242,201,107,.55)"/>` +
      `<rect x="${cx + 2}" y="${y - 12}" width="${w - 4}" height="3" fill="rgba(0,0,0,.35)"/></g>`;
    cx += w + 2;
  }
  return out;
}

function stars() {
  let out = '';
  let s = 4242;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 42; i++) {
    const x = 82 + rnd() * 184, y = 88 + rnd() * 240, r = 0.8 + rnd() * 1.5;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#e8f0ff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

function dustMotes() {
  let out = '';
  const spots = [[300, 200], [470, 320], [640, 180], [760, 380], [920, 240], [380, 460], [1080, 420], [560, 90]];
  spots.forEach(([x, y], i) => {
    out += `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffe9b8" opacity="0.35">` +
      `<animate attributeName="cy" values="${y};${y - 26};${y}" dur="${7 + i}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0.1;0.45;0.1" dur="${7 + i}s" repeatCount="indefinite"/></circle>`;
  });
  return out;
}

export function roomSvg(st) {
  const paintingTransform = st.paintingOpen
    ? 'transform="translate(612 92) scale(0.30 1) skewY(-4) translate(-612 -92)"' : '';
  const keypadScreen = st.boltOpen ? '#8df0b2' : st.keypadPowered ? '#ffd98a' : '#33413a';
  const keypadGlow = st.keypadPowered && !st.boltOpen
    ? '<rect x="928" y="262" width="62" height="116" rx="12" fill="rgba(255,205,110,.16)"/>' : '';
  const boltLight = st.boltOpen ? '#7fc76a' : st.keypadPowered ? '#e8b34e' : '#5a4a3a';

  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A lamplit study with a chained, keypad-locked door">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b4a44"/><stop offset="0.62" stop-color="#21403a"/><stop offset="1" stop-color="#18302c"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3d22"/><stop offset="1" stop-color="#33200f"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7c5527"/><stop offset="1" stop-color="#54381a"/>
    </linearGradient>
    <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5d3f1e"/><stop offset="1" stop-color="#3c2812"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffdf9e" stop-opacity="0.55"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#cfe2ff" stop-opacity="0.5"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1b33"/><stop offset="1" stop-color="#27405e"/>
    </linearGradient>
    <linearGradient id="doorLight" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#c98f3d"/>
    </linearGradient>
    <pattern id="paper" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M28 6 L50 28 L28 50 L6 28 Z" fill="none" stroke="rgba(242,201,107,0.07)" stroke-width="2"/>
      <circle cx="28" cy="28" r="2.4" fill="rgba(242,201,107,0.10)"/>
    </pattern>
  </defs>

  <rect x="0" y="0" width="1280" height="528" fill="url(#wall)"/>
  <rect x="0" y="0" width="1280" height="528" fill="url(#paper)"/>
  <rect x="0" y="428" width="1280" height="100" fill="#1a332f"/>
  <rect x="0" y="422" width="1280" height="9" fill="#6b4c24"/>
  <rect x="0" y="514" width="1280" height="14" fill="#4a3319"/>
  <polygon points="0,528 1280,528 1280,720 0,720" fill="url(#floor)"/>
  ${[560, 596, 638, 688].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`).join('')}
  ${[-300, 60, 420, 780, 1140, 1500].map((x) => `<line x1="${640 + (x - 640) * 0.55}" y1="528" x2="${x}" y2="720" stroke="rgba(0,0,0,.28)" stroke-width="3"/>`).join('')}
  <ellipse cx="660" cy="648" rx="330" ry="58" fill="#6e2f2a"/>
  <ellipse cx="660" cy="648" rx="296" ry="46" fill="#7d3830"/>
  <ellipse cx="660" cy="648" rx="238" ry="34" fill="none" stroke="#d9a441" stroke-width="3" stroke-dasharray="10 7" opacity="0.7"/>

  <!-- window with moonlight -->
  <g>
    <rect x="56" y="60" width="236" height="352" rx="10" fill="#3c2812"/>
    <rect x="70" y="74" width="208" height="324" fill="url(#night)"/>
    ${stars()}
    <circle cx="222" cy="138" r="62" fill="url(#moonGlow)"/>
    <circle cx="222" cy="138" r="27" fill="#f4ecd2"/>
    <circle cx="212" cy="130" r="6" fill="#ddd2ae"/><circle cx="232" cy="148" r="4.5" fill="#ddd2ae"/>
    <path d="M70 348 Q140 300 205 338 T278 330 L278 398 L70 398 Z" fill="#16283e"/>
    <path d="M70 372 Q160 332 278 366 L278 398 L70 398 Z" fill="#0f1e30"/>
    <line x1="174" y1="74" x2="174" y2="398" stroke="#3c2812" stroke-width="9"/>
    <line x1="70" y1="236" x2="278" y2="236" stroke="#3c2812" stroke-width="9"/>
    <polygon points="86,398 262,398 430,640 150,660" fill="rgba(160,195,255,0.07)"/>
    <path d="M56 60 h52 v300 q-26 26 -52 4 Z" fill="#5d2f35"/>
    <path d="M292 60 h-52 v300 q26 26 52 4 Z" fill="#5d2f35"/>
    <path d="M70 70 v280 M88 70 v292 M258 70 v292 M276 70 v280" stroke="rgba(0,0,0,.3)" stroke-width="5"/>
    <rect x="44" y="46" width="260" height="14" rx="7" fill="#6b4c24"/>
    <circle cx="44" cy="53" r="11" fill="#d9a441"/><circle cx="304" cy="53" r="11" fill="#d9a441"/>
  </g>

  <!-- bookshelf -->
  <g>
    <rect x="318" y="104" width="186" height="424" fill="url(#woodDark)"/>
    <rect x="330" y="116" width="162" height="400" fill="#241708"/>
    ${[208, 300, 392, 484].map((y) => `<rect x="330" y="${y}" width="162" height="10" fill="url(#wood)"/>`).join('')}
    ${bookRow(336, 208, 150, 111)}${bookRow(336, 300, 150, 222)}
    ${bookRow(336, 392, 96, 333)}
    <g><rect x="440" y="352" width="42" height="40" rx="4" fill="#33555e"/><circle cx="461" cy="368" r="11" fill="#d9a441"/><rect x="452" y="382" width="18" height="4" fill="#f3e9d2"/></g>
    ${bookRow(336, 484, 150, 444)}
    <rect x="318" y="104" width="186" height="14" fill="#6b4c24"/>
  </g>

  <!-- calendar: the clue in plain sight -->
  <g>
    <rect x="512" y="116" width="86" height="142" rx="4" fill="#f1e5c8"/>
    <rect x="512" y="116" width="86" height="30" rx="4" fill="#7d3830"/>
    <text x="555" y="137" text-anchor="middle" font-family="Verdana" font-size="15" font-weight="bold" fill="#f6ecd2">APRIL</text>
    ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => {
      const d = r * 7 + c + 1;
      return d <= 30 ? `<text x="${521 + c * 11.6}" y="${164 + r * 22}" font-family="Verdana" font-size="8.6" fill="#5a4a3a">${d}</text>` : '';
    }).join('')).join('')}
    <ellipse cx="571" cy="222" rx="10" ry="9.5" fill="none" stroke="#c94f42" stroke-width="3"/>
    <rect x="547" y="106" width="16" height="16" rx="3" fill="#3c2812"/>
  </g>

  <!-- wall safe behind the painting -->
  <g>
    <rect x="632" y="112" width="140" height="168" rx="8" fill="#22262a"/>
    <rect x="642" y="122" width="120" height="148" rx="6" fill="#31373d"/>
    ${st.safeOpen
      ? `<rect x="654" y="134" width="96" height="124" fill="#1a2026"/>
         <rect x="654" y="134" width="96" height="124" fill="rgba(255,217,138,.08)"/>
         <rect x="654" y="196" width="96" height="7" fill="#454e56"/>
         <rect x="664" y="168" width="34" height="28" rx="3" fill="#e9d9b4"/>
         <path d="M668 178 h26 M668 186 h20" stroke="#9a8560" stroke-width="3"/>
         <rect x="706" y="176" width="36" height="20" rx="3" fill="#7d3830"/>
         <rect x="664" y="222" width="44" height="26" rx="3" fill="#33555e"/>
         <circle cx="728" cy="232" r="13" fill="none" stroke="#d9a441" stroke-width="4"/>
         <text x="702" y="162" text-anchor="middle" font-size="17" fill="#ffe9b8">✦</text>`
      : `<circle cx="702" cy="196" r="34" fill="#1d2126" stroke="#8b95a1" stroke-width="4"/>
         ${[0, 60, 120, 180, 240, 300].map((a) => `<line x1="702" y1="196" x2="${702 + 30 * Math.cos(a * Math.PI / 180)}" y2="${196 + 30 * Math.sin(a * Math.PI / 180)}" stroke="#8b95a1" stroke-width="5"/>`).join('')}
         <circle cx="702" cy="196" r="9" fill="#d9a441"/>
         <rect x="660" y="140" width="84" height="20" rx="4" fill="#14181c"/>
         <text x="702" y="155" text-anchor="middle" font-family="Courier New" font-size="15" font-weight="bold" fill="#ffd98a">· · · ·</text>`}
  </g>
  <!-- painting of the orchard -->
  <g ${paintingTransform}>
    <rect x="612" y="92" width="180" height="210" rx="6" fill="#8a6a2f"/>
    <rect x="622" y="102" width="160" height="190" fill="#a8c8d8"/>
    <rect x="622" y="102" width="160" height="96" fill="#cfe0e2"/>
    <circle cx="742" cy="138" r="19" fill="#f2c96b"/>
    <path d="M622 220 Q680 178 730 206 T782 196 L782 292 L622 292 Z" fill="#5d7d3a"/>
    <path d="M622 252 Q700 220 782 244 L782 292 L622 292 Z" fill="#47652c"/>
    ${[[656, 226], [700, 214], [744, 232], [676, 250], [724, 256]].map(([x, y]) => `
      <rect x="${x - 3}" y="${y}" width="6" height="20" fill="#5d3f1e"/>
      <circle cx="${x}" cy="${y - 8}" r="17" fill="#6d9448"/>
      <circle cx="${x - 8}" cy="${y - 2}" r="3.4" fill="#e8a7bf"/><circle cx="${x + 7}" cy="${y - 14}" r="3.4" fill="#f3c3d4"/><circle cx="${x + 2}" cy="${y + 2}" r="3.4" fill="#e8a7bf"/>`).join('')}
    <rect x="612" y="92" width="180" height="210" rx="6" fill="none" stroke="#5d451a" stroke-width="4"/>
  </g>

  <!-- grandfather clock, stopped at 11:47 -->
  <g>
    <rect x="824" y="86" width="92" height="474" rx="10" fill="url(#woodDark)"/>
    <path d="M824 108 Q870 62 916 108 L916 128 L824 128 Z" fill="#54381a"/>
    <circle cx="870" cy="92" r="10" fill="#d9a441"/>
    <circle cx="870" cy="176" r="47" fill="#f1e5c8" stroke="#8a6a2f" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6;
      return `<line x1="${870 + 38 * Math.sin(a)}" y1="${176 - 38 * Math.cos(a)}" x2="${870 + 43 * Math.sin(a)}" y2="${176 - 43 * Math.cos(a)}" stroke="#4a3820" stroke-width="3"/>`;
    }).join('')}
    <line x1="870" y1="176" x2="862" y2="146" stroke="#2a2015" stroke-width="6" stroke-linecap="round"/>
    <line x1="870" y1="176" x2="837" y2="190" stroke="#2a2015" stroke-width="4" stroke-linecap="round"/>
    <circle cx="870" cy="176" r="5" fill="#8a6a2f"/>
    <rect x="844" y="240" width="52" height="190" rx="24" fill="#1d1308"/>
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-7 870 248;7 870 248;-7 870 248" dur="2s" repeatCount="indefinite"/>
      <line x1="870" y1="248" x2="870" y2="386" stroke="#8a6a2f" stroke-width="4"/>
      <circle cx="870" cy="398" r="17" fill="#d9a441"/>
    </g>
    <line x1="852" y1="248" x2="852" y2="330" stroke="#57452a" stroke-width="3"/>
    <rect x="844" y="330" width="16" height="34" rx="7" fill="#8b95a1"/>
    <line x1="888" y1="248" x2="888" y2="306" stroke="#57452a" stroke-width="3"/>
    <rect x="880" y="306" width="16" height="34" rx="7" fill="#8b95a1"/>
    <rect x="838" y="448" width="64" height="88" rx="6" fill="${st.clockOpen ? '#17100a' : 'url(#wood)'}"/>
    ${st.clockOpen
      ? '<circle cx="870" cy="492" r="15" fill="rgba(255,217,138,.25)"/><text x="870" y="500" text-anchor="middle" font-size="20" fill="#ffd98a">✦</text>'
      : '<circle cx="870" cy="492" r="7" fill="none" stroke="#d9a441" stroke-width="3"/><circle cx="870" cy="492" r="2.4" fill="#d9a441"/>'}
    <rect x="816" y="552" width="108" height="16" rx="4" fill="#3c2812"/>
  </g>

  <!-- fuse box + keypad beside the door -->
  <g>
    <rect x="934" y="146" width="52" height="82" rx="6" fill="#3a4046"/>
    <rect x="942" y="156" width="36" height="44" rx="4" fill="#22262a"/>
    ${st.keypadPowered
      ? '<rect x="954" y="162" width="12" height="32" rx="5" fill="#bfe3ff"/><circle cx="960" cy="216" r="4.5" fill="#7fc76a"/>'
      : '<rect x="954" y="162" width="12" height="32" rx="5" fill="#14181c" stroke="#57452a"/><circle cx="960" cy="216" r="4.5" fill="#5a4a3a"/>'}
    <text x="960" y="142" text-anchor="middle" font-family="Verdana" font-size="10" letter-spacing="2" fill="#c9b896">FUSE</text>
  </g>
  ${keypadGlow}
  <g>
    <rect x="932" y="264" width="56" height="112" rx="9" fill="#22262a"/>
    <rect x="940" y="274" width="40" height="24" rx="4" fill="#0c1a14"/>
    <text x="960" y="292" text-anchor="middle" font-family="Courier New" font-size="15" font-weight="bold" fill="${keypadScreen}">${st.boltOpen ? 'OPEN' : st.keypadPowered ? '····' : '----'}</text>
    ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) =>
      `<circle cx="${948 + c * 12}" cy="${312 + r * 15}" r="4.6" fill="${st.keypadPowered ? '#4a5a52' : '#333a40'}"/>`).join('')).join('')}
    ${st.keypadPowered && !st.boltOpen ? '<circle cx="960" cy="368" r="3.6" fill="#e8b34e"><animate attributeName="opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/></circle>' : ''}
  </g>

  <!-- the door: chain, padlock, bolt -->
  <g>
    <rect x="994" y="84" width="212" height="482" fill="#3c2812"/>
    ${st.doorOpen
      ? `<rect x="1006" y="96" width="188" height="458" fill="url(#doorLight)"/>
         <polygon points="1006,554 1194,554 1280,720 940,720" fill="rgba(255,222,150,.20)"/>
         <g transform="translate(1194 96) scale(0.34 1) skewY(3) translate(-1194 -96)">
           <rect x="1006" y="96" width="188" height="458" fill="url(#wood)"/>
           <rect x="1030" y="130" width="140" height="150" rx="8" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="6"/>
           <rect x="1030" y="320" width="140" height="190" rx="8" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="6"/>
         </g>`
      : `<rect x="1006" y="96" width="188" height="458" fill="url(#wood)"/>
         <rect x="1032" y="128" width="136" height="156" rx="8" fill="rgba(0,0,0,.16)" stroke="rgba(0,0,0,.45)" stroke-width="6"/>
         <rect x="1032" y="322" width="136" height="196" rx="8" fill="rgba(0,0,0,.16)" stroke="rgba(0,0,0,.45)" stroke-width="6"/>
         <circle cx="1034" cy="330" r="11" fill="#d9a441"/><circle cx="1034" cy="330" r="5" fill="#8a6a2f"/>
         <rect x="1024" y="330" width="34" height="9" rx="4" fill="#b98a34"/>
         ${st.chainOff ? '' : `
         <path d="M1000 292 Q1090 348 1200 300" fill="none" stroke="#6e7880" stroke-width="9" stroke-dasharray="13 7"/>
         <path d="M1000 356 Q1096 306 1200 362" fill="none" stroke="#59636b" stroke-width="9" stroke-dasharray="13 7"/>
         <g>
           <path d="M1082 330 v-16 a18 18 0 0 1 36 0 v16" fill="none" stroke="#9aa4ae" stroke-width="8"/>
           <rect x="1074" y="328" width="52" height="46" rx="9" fill="#c9973a"/>
           <rect x="1074" y="328" width="52" height="14" rx="7" fill="#e0aa4a"/>
           <circle cx="1100" cy="348" r="7" fill="#4a3319"/>
           <rect x="1097" y="348" width="6" height="13" fill="#4a3319"/>
         </g>`}`}
    <circle cx="1100" cy="66" r="9" fill="${boltLight}"/>
    <text x="1100" y="50" text-anchor="middle" font-family="Verdana" font-size="11" letter-spacing="3" fill="#c9b896">BOLT</text>
  </g>

  <!-- desk -->
  <g>
    <ellipse cx="238" cy="452" rx="190" ry="150" fill="url(#lampGlow)">
      <animate attributeName="opacity" values="0.9;1;0.86;1" dur="3.4s" repeatCount="indefinite"/>
    </ellipse>
    <polygon points="140,486 596,486 640,528 104,528" fill="url(#wood)"/>
    <rect x="128" y="528" width="500" height="20" fill="#54381a"/>
    <rect x="150" y="548" width="26" height="118" fill="#3c2812"/>
    <rect x="580" y="548" width="26" height="118" fill="#3c2812"/>
    <rect x="346" y="548" width="54" height="86" fill="#2e1f10"/>
    <rect x="196" y="634" width="368" height="12" fill="#2e1f10"/>
    <rect x="196" y="548" width="150" height="86" fill="url(#woodDark)"/>
    <rect x="210" y="562" width="122" height="26" rx="4" fill="rgba(0,0,0,.22)"/>
    <rect x="210" y="596" width="122" height="26" rx="4" fill="rgba(0,0,0,.22)"/>
    <!-- the locked drawer -->
    <rect x="400" y="548" width="164" height="86" fill="url(#woodDark)"/>
    <rect x="414" y="562" width="136" height="58" rx="5" fill="${st.drawerOpen ? '#17100a' : 'rgba(0,0,0,.20)'}"/>
    ${st.drawerOpen ? '<rect x="414" y="596" width="136" height="24" fill="#2a1c0e"/><text x="482" y="590" text-anchor="middle" font-size="17" fill="#ffd98a">✦</text>' : ''}
    <circle cx="482" cy="578" r="8" fill="#d9a441"/>
    <circle cx="482" cy="600" r="4.6" fill="#2a1c0e"/><rect x="480" y="600" width="4.4" height="9" fill="#2a1c0e"/>
    <!-- lamp -->
    <ellipse cx="238" cy="486" rx="34" ry="8" fill="#2a2015"/>
    <path d="M238 486 Q230 428 258 404" fill="none" stroke="#8a6a2f" stroke-width="8"/>
    <circle cx="258" cy="404" r="8" fill="#6b4c24"/>
    <polygon points="218,398 292,378 306,420 232,438" fill="#2e5a50"/>
    <polygon points="232,438 306,420 292,436 240,450" fill="#ffdf9e"/>
    <!-- papers, books, teacup, globe -->
    <g transform="rotate(-6 360 478)"><rect x="316" y="456" width="88" height="34" rx="3" fill="#f1e5c8"/><path d="M326 468 h66 M326 478 h52" stroke="#9a8560" stroke-width="3"/></g>
    <g transform="rotate(4 452 482)"><rect x="420" y="464" width="66" height="30" rx="3" fill="#e9d9b4"/><circle cx="438" cy="479" r="9" fill="none" stroke="#7a3b2e" stroke-width="2.6"/><path d="M454 472 h24 M454 482 h18" stroke="#9a8560" stroke-width="3"/></g>
    <rect x="300" y="462" width="58" height="13" rx="3" fill="#7a3b2e"/>
    <rect x="306" y="450" width="48" height="12" rx="3" fill="#33555e"/>
    <path d="M540 470 h34 l-5 18 h-24 Z" fill="#e8e0cc"/><path d="M574 474 q14 4 0 13" fill="none" stroke="#e8e0cc" stroke-width="4"/>
    <path d="M548 458 q4 -8 0 -14 M562 458 q4 -8 0 -14" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>
    <g>
      <circle cx="612" cy="438" r="36" fill="#7fb2c9"/>
      <path d="M584 420 q22 -14 38 2 q-8 16 -30 12 q-14 -4 -8 -14Z" fill="#6d9448"/>
      <path d="M600 458 q24 -8 40 6 q-16 14 -36 4 q-10 -4 -4 -10Z" fill="#5d7d3a"/>
      <path d="M612 402 a36 36 0 0 1 0 72" fill="none" stroke="#8a6a2f" stroke-width="4"/>
      <polygon points="596,486 628,486 618,472 606,472" fill="#54381a"/>
    </g>
  </g>

  <!-- plant with something glinting in the soil -->
  <g>
    <path d="M66 560 h104 l-14 96 h-76 Z" fill="#8a4a32"/>
    <rect x="58" y="544" width="120" height="22" rx="6" fill="#a05a3c"/>
    <ellipse cx="118" cy="548" rx="52" ry="9" fill="#33200f"/>
    ${st.plantKeyTaken ? '' : '<g transform="translate(146 540) rotate(24)"><circle cx="0" cy="0" r="7" fill="none" stroke="#f2c96b" stroke-width="4"/><rect x="6" y="-2.4" width="20" height="4.8" fill="#f2c96b"/><rect x="19" y="2" width="4.4" height="7" fill="#f2c96b"/></g><text x="160" y="524" font-size="17" fill="#ffe9b8">✦</text>'}
    ${[[-38, -96], [-14, -128], [14, -118], [40, -88], [0, -152]].map(([dx, dy]) =>
      `<path d="M118 548 Q${118 + dx * 0.4} ${548 + dy * 0.6} ${118 + dx} ${548 + dy}" fill="none" stroke="#3f6b35" stroke-width="7" stroke-linecap="round"/>
       <ellipse cx="${118 + dx}" cy="${548 + dy}" rx="17" ry="9" fill="#4d7d40" transform="rotate(${dx} ${118 + dx} ${548 + dy})"/>`).join('')}
  </g>

  <!-- cat asleep on the rug -->
  <g>
    <ellipse cx="742" cy="656" rx="62" ry="24" fill="#4a4038"/>
    <circle cx="694" cy="644" r="21" fill="#55483e"/>
    <polygon points="680,630 686,612 696,628" fill="#55483e"/>
    <polygon points="698,626 708,612 712,630" fill="#55483e"/>
    <path d="M684 646 q6 5 12 0 M700 646 q6 5 12 0" stroke="#2a2015" stroke-width="2.6" fill="none"/>
    <path d="M798 650 q34 4 30 -20" fill="none" stroke="#4a4038" stroke-width="11" stroke-linecap="round"/>
    <text x="668" y="614" font-family="Georgia" font-style="italic" font-size="17" fill="#c9b896">z</text>
    <text x="656" y="596" font-family="Georgia" font-style="italic" font-size="23" fill="#c9b896">z</text>
  </g>

  <rect x="0" y="0" width="1280" height="720" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="26"/>
  ${dustMotes()}
</svg>`;
}

export const ITEM_ART = {
  'brass-key': `<svg viewBox="0 0 64 64"><g transform="translate(14 40) rotate(-32)"><circle cx="0" cy="0" r="10" fill="none" stroke="#f2c96b" stroke-width="6"/><rect x="9" y="-3" width="34" height="6" rx="3" fill="#f2c96b"/><rect x="32" y="3" width="6" height="11" fill="#f2c96b"/><rect x="41" y="3" width="6" height="8" fill="#f2c96b"/></g></svg>`,
  'iron-key': `<svg viewBox="0 0 64 64"><g transform="translate(12 42) rotate(-32)"><circle cx="0" cy="0" r="11" fill="none" stroke="#c8d2dc" stroke-width="7"/><rect x="10" y="-3.6" width="38" height="7.2" rx="3" fill="#c8d2dc"/><rect x="36" y="3.6" width="7" height="13" fill="#c8d2dc"/><rect x="45" y="3.6" width="6" height="9" fill="#c8d2dc"/></g></svg>`,
  crank: `<svg viewBox="0 0 64 64"><path d="M14 50 L34 50 L34 30 L50 30" fill="none" stroke="#d9a441" stroke-width="7" stroke-linecap="round"/><rect x="44" y="18" width="13" height="24" rx="6" fill="#7a4a2c"/><circle cx="14" cy="50" r="8" fill="#8b95a1"/><circle cx="14" cy="50" r="3.4" fill="#2a2015"/></svg>`,
  fuse: `<svg viewBox="0 0 64 64"><rect x="24" y="10" width="16" height="44" rx="8" fill="#bfe3ff" opacity="0.9"/><path d="M32 16 v10 l-6 6 12 6 -6 6 v4" fill="none" stroke="#e8b34e" stroke-width="3.4"/><rect x="22" y="6" width="20" height="9" rx="3" fill="#9aa4ae"/><rect x="22" y="49" width="20" height="9" rx="3" fill="#9aa4ae"/></svg>`,
  note: `<svg viewBox="0 0 64 64"><g transform="rotate(-6 32 32)"><rect x="13" y="10" width="38" height="46" rx="3" fill="#f1e5c8"/><path d="M20 22 h24 M20 31 h24 M20 40 h16" stroke="#9a8560" stroke-width="3.4" stroke-linecap="round"/><circle cx="42" cy="48" r="5" fill="none" stroke="#c94f42" stroke-width="2.4"/></g></svg>`,
};

export const ITEM_INFO = {
  'brass-key': { name: 'Small brass key', text: 'Warm from the plant soil. Small, neat, desk-drawer sized.' },
  'iron-key': { name: 'Heavy iron key', text: 'Cold and serious. This is the padlock-and-chain kind of key.' },
  crank: { name: 'Winding crank', text: 'A clockmaker\'s crank with a worn wooden grip. It fits something with a square socket.' },
  fuse: { name: 'Glass fuse', text: 'The filament inside is whole. Somewhere in this room, something is dead for want of it.' },
  note: { name: 'Tomas\'s note', text: 'His handwriting, hurried: "The hour the house fell silent keeps my savings. Mara\'s day keeps the door. Forgive the locks — I had my reasons. — T."' },
};
