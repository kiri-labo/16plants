/* =========================================================
   植物キャラクター（SVG）
   MAAI.drawChar(code) で、そのタイプのキャラのSVG文字列を返す
   鉢の色・表情・植物の形は MAAI.chars で変更できます
   ========================================================= */
window.MAAI = window.MAAI || {};

MAAI.pots = {
  pink: ['#ffc4d0', '#ffabbe'], peach: ['#ffe2b3', '#ffd08a'], sky: ['#d6eaff', '#bad9ff'], lilac: ['#e9ddff', '#d6c2ff'],
  butter: ['#fff0b8', '#ffe183'], mint: ['#d4f2df', '#b4e6c6'], latte: ['#f7e1d0', '#ecc9ae'], rose: ['#ffd6e7', '#ffbad5']
};

MAAI.chars = {
  LETP: { pot: 'sky', face: 'grin', top: 'sunflower' },
  LETF: { pot: 'lilac', face: 'wink', top: 'dandelion' },
  LESP: { pot: 'latte', face: 'calm', top: 'rose' },
  LESF: { pot: 'butter', face: 'grin', top: 'asagao' },
  LCTP: { pot: 'pink', face: 'smile', top: 'cactus' },
  LCTF: { pot: 'peach', face: 'grin', top: 'mint' },
  LCSP: { pot: 'rose', face: 'smile', top: 'olive' },
  LCSF: { pot: 'butter', face: 'wink', top: 'pothos' },
  AETP: { pot: 'mint', face: 'smile', top: 'tulip' },
  AETF: { pot: 'sky', face: 'grin', top: 'gerbera' },
  AESP: { pot: 'lilac', face: 'calm', top: 'suzuran' },
  AESF: { pot: 'mint', face: 'calm', top: 'cosmos' },
  ACTP: { pot: 'rose', face: 'smile', top: 'aloe' },
  ACTF: { pot: 'peach', face: 'grin', top: 'clover' },
  ACSP: { pot: 'pink', face: 'smile', top: 'succulent' },
  ACSF: { pot: 'butter', face: 'calm', top: 'monstera' }
};

(function () {
  const G1 = '#6fbf86', G2 = '#4fa66e', G3 = '#9ad7a8', INK = '#4a3239';
  let uid = 0;
  const el = (cx, cy, rx, ry, rot, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${rot} ${cx} ${cy})" ${extra}/>`;
  const petals = (cx, cy, n, dist, rx, ry, fill, off = 0) => {
    let s = '';
    for (let i = 0; i < n; i++) { const a = off + i * 360 / n; s += `<ellipse cx="${cx}" cy="${cy - dist}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${a} ${cx} ${cy})"/>`; }
    return s;
  };
  const stem = (d, w = 6, c = G2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const heart = (x, y, s, rot, fill) => `<path d="M0 10 C-12 2 -11 -10 0 -5 C11 -10 12 2 0 10Z" fill="${fill}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"/>`;

  const tops = {
    sunflower: () => stem('M100 136 C100 112 100 96 100 74') + el(84, 112, 16, 7, -30, G1) + el(116, 100, 16, 7, 30, G1) +
      petals(100, 60, 14, 21, 7, 14, '#ffc93c') + petals(100, 60, 14, 17, 5, 10, '#ffb31f', 12) + `<circle cx="100" cy="60" r="14" fill="#9a6233"/><circle cx="95" cy="56" r="2" fill="#c08850"/><circle cx="104" cy="62" r="2" fill="#c08850"/><circle cx="100" cy="53" r="1.6" fill="#c08850"/>`,
    dandelion: () => el(78, 130, 20, 6, -18, G1) + el(122, 130, 20, 6, 18, G1) + stem('M100 136 C96 112 104 92 100 76', 4) +
      petals(100, 68, 24, 16, 3.6, 13, '#ffd84d') + petals(100, 68, 18, 9, 3.4, 9, '#ffc21a', 8) + `<circle cx="100" cy="68" r="6" fill="#f5a800"/>` +
      `<g stroke="#e8d9c8" stroke-width="1.2" fill="#fff"><line x1="150" y1="58" x2="150" y2="70"/><circle cx="150" cy="56" r="4"/><line x1="160" y1="38" x2="160" y2="48"/><circle cx="160" cy="36" r="3.4"/></g>`,
    rose: () => stem('M100 136 C100 116 100 100 100 86') + el(86, 112, 14, 6, -30, G1) + el(114, 104, 14, 6, 30, G1) +
      petals(100, 72, 6, 14, 13, 11, '#f6a0b4', 15) + `<circle cx="100" cy="72" r="18" fill="#f27b98"/><circle cx="101" cy="71" r="12" fill="#f591a8"/><path d="M100 64 C108 64 110 74 102 76 C95 78 93 70 99 69" fill="none" stroke="#e0607f" stroke-width="2.4" stroke-linecap="round"/>`,
    asagao: () => `<line x1="132" y1="136" x2="132" y2="30" stroke="#d2ad86" stroke-width="4" stroke-linecap="round"/>` +
      stem('M100 136 C100 110 126 112 130 92 C134 74 118 70 124 54 C128 44 134 40 132 34', 3) + heart(112, 100, 1.1, 30, G1) + heart(140, 70, 1, -30, G1) +
      [[86, 74, 18], [122, 46, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8f9bff"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="#c9cdff"/><g stroke="#fff" stroke-width="1.4" opacity=".9">${[0, 72, 144, 216, 288].map(a => `<line x1="${x}" y1="${y}" x2="${x + Math.cos((a - 90) * Math.PI / 180) * r * .9}" y2="${y + Math.sin((a - 90) * Math.PI / 180) * r * .9}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join(''),
    cactus: () => `<g fill="${G1}"><rect x="56" y="82" width="16" height="32" rx="8"/><rect x="56" y="102" width="32" height="13" rx="6.5"/><rect x="128" y="70" width="16" height="30" rx="8"/><rect x="112" y="88" width="32" height="13" rx="6.5"/><rect x="77" y="56" width="46" height="84" rx="23"/></g>` +
      `<g stroke="${G3}" stroke-width="2" stroke-linecap="round"><line x1="92" y1="66" x2="92" y2="132"/><line x1="108" y1="66" x2="108" y2="132"/></g><g fill="#e9f7ee">${[[86, 78], [100, 92], [114, 80], [86, 108], [114, 112], [62, 92], [138, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>` +
      petals(100, 52, 5, 6, 5, 7, '#ff8fab') + `<circle cx="100" cy="52" r="3" fill="#ffd77a"/>`,
    mint: () => stem('M100 136 C96 110 86 92 82 72', 4) + stem('M100 136 C100 110 100 80 100 56', 4) + stem('M100 136 C104 112 116 96 120 78', 4) +
      [[82, 72], [100, 56], [120, 78], [90, 100], [100, 86], [112, 104]].map(([x, y]) => el(x - 9, y + 4, 10, 7, -25, '#7dd3a0') + el(x + 9, y + 4, 10, 7, 25, '#7dd3a0') + el(x, y - 4, 7, 10, 0, '#94deb0')).join(''),
    olive: () => stem('M100 136 C98 112 104 88 100 50', 4, '#9b7b5b') + stem('M100 104 C90 96 80 92 70 80', 3, '#9b7b5b') + stem('M101 88 C112 82 122 76 132 64', 3, '#9b7b5b') +
      [[70, 80, -40], [78, 90, 30], [86, 84, -70], [132, 64, 40], [120, 78, -20], [116, 66, 60], [100, 50, 0], [92, 62, -50], [108, 60, 50], [96, 118, -60], [106, 112, 50]].map(([x, y, r]) => el(x, y, 13, 4, r, '#a3bf93')).join('') +
      `<ellipse cx="82" cy="98" rx="5" ry="6.5" fill="#6b7f45"/><ellipse cx="122" cy="84" rx="5" ry="6.5" fill="#556536"/><ellipse cx="112" cy="94" rx="4.5" ry="6" fill="#6b7f45"/>`,
    pothos: () => stem('M76 136 C56 146 52 168 46 196', 3, G2) + stem('M124 136 C144 146 150 170 154 192', 3, G2) + stem('M100 136 C98 116 92 100 86 84', 3, G2) + stem('M102 136 C106 118 114 104 118 92', 3, G2) +
      [[50, 160, 160], [46, 192, 170], [150, 160, 200], [154, 188, 190], [86, 82, -20], [118, 90, 20], [96, 108, -10], [70, 140, 120]].map(([x, y, r]) => heart(x, y, 1.15, r, '#8fd16f') + heart(x, y, .5, r, '#d9f2a6')).join(''),
    tulip: () => el(86, 112, 8, 26, -20, G1) + el(114, 112, 8, 26, 20, G1) + stem('M100 136 C100 110 100 96 100 84') +
      `<path d="M78 56 Q76 92 100 92 Q124 92 122 56 L111 70 L100 52 L89 70 Z" fill="#ff8aa8"/><path d="M89 70 L100 52 L111 70 Q106 86 100 86 Q94 86 89 70Z" fill="#ffa6bc"/>`,
    gerbera: () => stem('M100 136 C100 112 100 96 100 82') + el(84, 118, 16, 7, -25, G1) + el(116, 118, 16, 7, 25, G1) +
      petals(100, 66, 18, 20, 6, 14, '#ff9b85') + petals(100, 66, 18, 12, 4, 8, '#ffbaa8', 10) + `<circle cx="100" cy="66" r="9" fill="#ffd77a"/><circle cx="100" cy="66" r="5" fill="#e0a43a"/>`,
    suzuran: () => el(84, 98, 13, 38, -12, G2) + el(116, 96, 13, 38, 12, G1) + stem('M100 136 C100 84 118 52 146 58', 3) +
      [[108, 72], [122, 60], [137, 56], [150, 62]].map(([x, y]) => `<path d="M${x - 7} ${y + 4} Q${x - 7} ${y - 6} ${x} ${y - 6} Q${x + 7} ${y - 6} ${x + 7} ${y + 4} Q${x + 4} ${y + 1} ${x + 2} ${y + 5} Q${x} ${y + 1} ${x - 2} ${y + 5} Q${x - 4} ${y + 1} ${x - 7} ${y + 4}Z" fill="#fffaf2" stroke="#d9cfc4" stroke-width=".8" transform="translate(${x} ${y + 8}) scale(1.7) translate(${-x} ${-y})"/>`).join(''),
    cosmos: () => stem('M96 136 C90 110 82 90 82 70', 3) + stem('M104 136 C112 116 122 100 124 88', 3) + el(92, 112, 12, 3, -50, G1) + el(112, 118, 12, 3, 50, G1) +
      petals(82, 62, 8, 13, 7, 12, '#f6a5c0', 22) + `<circle cx="82" cy="62" r="5" fill="#ffd77a"/>` + petals(124, 82, 8, 11, 6, 10, '#ffd1e0') + `<circle cx="124" cy="82" r="4.5" fill="#ffd77a"/>`,
    aloe: () => [-62, -40, -18, 0, 18, 40, 62].map((a, i) => `<g transform="rotate(${a} 100 138)"><path d="M100 138 C${90 - (i % 2) * 2} 112 94 ${84 - (i % 3) * 6} 100 ${62 - (i % 3) * 8} C106 ${84 - (i % 3) * 6} ${110 + (i % 2) * 2} 112 100 138Z" fill="${i % 2 ? '#8cc7a1' : '#7bbd93'}"/><circle cx="95" cy="110" r="1.5" fill="#e3f3e8"/><circle cx="105" cy="98" r="1.5" fill="#e3f3e8"/></g>`).join(''),
    clover: () => stem('M100 136 C94 116 84 100 80 84', 3) + stem('M100 136 C100 112 104 88 104 66', 3) + stem('M100 136 C108 118 120 104 124 92', 3) +
      [[80, 82, 3], [104, 62, 4], [124, 90, 3]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => heart(x, y, .95, i * 360 / n, i % 2 ? '#74c08a' : '#86cc9a').replace('translate(', `translate(${x + Math.sin(i * 2 * Math.PI / n) * 9 - x} ${y - Math.cos(i * 2 * Math.PI / n) * 9 - y}) translate(`)).join('') + `<circle cx="${x}" cy="${y}" r="2" fill="#5aa874"/>`).join(''),
    succulent: () => petals(100, 106, 10, 20, 10, 17, '#9fd3b2') + [0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(a => `<circle cx="${100 + Math.sin(a * Math.PI / 180) * 35}" cy="${106 - Math.cos(a * Math.PI / 180) * 35}" r="3.2" fill="#ffb3c4"/>`).join('') +
      petals(100, 104, 8, 11, 8, 12, '#b9e2c6', 22) + petals(100, 102, 5, 5, 6, 8, '#d0efd9', 10),
    monstera: () => {
      const id = 'ms' + (++uid);
      const leaf = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="26" ry="31" fill="${G2}" mask="url(#${id})"/><line x1="0" y1="-28" x2="0" y2="28" stroke="${G1}" stroke-width="2"/></g>`;
      const slits = [-16, -2, 12].map(y => `<ellipse cx="-20" cy="${y}" rx="11" ry="2.6" transform="rotate(${-y / 2 - 8} -20 ${y})" fill="#000"/><ellipse cx="20" cy="${y}" rx="11" ry="2.6" transform="rotate(${y / 2 + 8} 20 ${y})" fill="#000"/>`).join('');
      return `<defs><mask id="${id}" maskContentUnits="userSpaceOnUse" x="-40" y="-40" width="80" height="80" maskUnits="userSpaceOnUse"><rect x="-40" y="-40" width="80" height="80" fill="#fff"/>${slits}<circle cx="-9" cy="22" r="3" fill="#000"/><circle cx="9" cy="-20" r="3" fill="#000"/></mask></defs>` +
        stem('M98 136 C90 118 80 104 74 94', 4) + stem('M102 136 C110 116 120 100 128 88', 4) + stem('M100 136 C100 110 100 80 100 66', 4) +
        leaf(70, 84, -38, 1) + leaf(132, 76, 32, 1) + leaf(100, 52, 0, .95);
    }
  };

  const face = type => {
    const eye = (x) => type === 'calm' ? `<path d="M${x - 5} 172 Q${x} 167 ${x + 5} 172" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="171" rx="3.6" ry="4.4" fill="${INK}"/><circle cx="${x + 1.2}" cy="169.4" r="1.2" fill="#fff"/>`;
    const left = type === 'wink' ? `<path d="M81 172 Q86 167 91 172" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : eye(86);
    const mouth = type === 'grin' ? `<path d="M93 180 Q100 190 107 180 Z" fill="#e0607f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : `<path d="M94 181 Q100 187 106 181" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    return left + eye(114) + `<ellipse cx="75" cy="182" rx="7" ry="4" fill="#ff9fb2" opacity=".75"/><ellipse cx="125" cy="182" rx="7" ry="4" fill="#ff9fb2" opacity=".75"/>` + mouth;
  };

  MAAI.drawChar = function (code, cls = '') {
    const c = MAAI.chars[code], [p, rim] = MAAI.pots[c.pot];
    return `<svg class="${cls}" viewBox="0 0 200 220" role="img" aria-label="${MAAI.types[code].plant}のキャラクター">` +
      `<ellipse cx="100" cy="212" rx="54" ry="6" fill="#000" opacity=".07"/>` + tops[c.top]() +
      `<path d="M60 146 L140 146 L132 202 Q131 210 123 210 L77 210 Q69 210 68 202 Z" fill="${p}"/>` +
      `<rect x="52" y="130" width="96" height="22" rx="11" fill="${rim}"/><rect x="60" y="134" width="40" height="5" rx="2.5" fill="#fff" opacity=".45"/>` +
      face(c.face) + `</svg>`;
  };
})();
