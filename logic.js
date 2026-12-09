/* =========================================================
   MAAI 採点ロジック（画面に依存しない純粋な関数）
   1) レーダー: 各軸の得点を 0〜100 に換算。でたらめに答えたときの平均点を 50 とし、
      最小点→0、最大点→100 になるよう前後を別々に伸ばす（どの軸も「ふつう」が50に来る）
   2) 対の軸: +1/-1 の合計で左右を判定。強さ = 50 + 50 × 合計 ÷ その軸に触れた問題数
   3) 同点(合計0): 対応するレーダー2軸を比べて決める。それも同じなら左側
   4) 偏り: 同じ記号(A〜D)を答えた問題の7割以上 → 注意書き / レーダーの最大と最小の差が15未満 → バランス型
   ========================================================= */
window.MAAI = window.MAAI || {};

/* 換算の基準（最小・最大・でたらめに答えたときの平均）は、実際に答えた問題だけで計算する。
   20問だけ答えた人と、追加の10問まで答えた人のどちらでも、同じものさしで0〜100になる */
MAAI.rangeFor = function (answers) {
  const r = {};
  MAAI.axes.forEach(a => {
    let mn = 0, mx = 0, mean = 0;
    MAAI.questions.forEach((q, i) => {
      if (answers[i] == null) return;
      const v = q.o.map(o => o.s[a.id] || 0);
      mn += Math.min(...v); mx += Math.max(...v); mean += v.reduce((x, y) => x + y, 0) / v.length;
    });
    r[a.id] = [mn, mx, mean];
  });
  return r;
};

MAAI.compute = function (answers) {
  const raw = {}; MAAI.axes.forEach(a => raw[a.id] = 0);
  const dsum = { a: 0, b: 0, c: 0, d: 0 }, dn = { a: 0, b: 0, c: 0, d: 0 };
  const picks = [], range = MAAI.rangeFor(answers);
  MAAI.questions.forEach((q, i) => {
    const k = answers[i];
    if (k == null) return;
    Object.keys(dn).forEach(key => { if (q.o.some(o => o.d[key])) dn[key]++; });
    const o = q.o[k];
    picks.push({ qi: i, o });
    for (const ax in o.s) raw[ax] += o.s[ax];
    for (const key in o.d) dsum[key] += o.d[key];
  });
  const score = {};
  MAAI.axes.forEach(a => {
    const [mn, mx, mean] = range[a.id], v = raw[a.id];
    score[a.id] = mx === mn ? 50 : Math.round(v >= mean ? 50 + 50 * (v - mean) / (mx - mean) : 50 * (v - mn) / (mean - mn));
  });
  const dims = {}; let code = '';
  Object.keys(MAAI.dims).forEach(key => {
    const def = MAAI.dims[key];
    let plus = dsum[key] > 0, tie = false;
    if (dsum[key] === 0) {
      tie = true;
      const [x, y] = def.tiebreak;
      plus = score[x] >= score[y];
    }
    const pct = Math.round(50 + 50 * dsum[key] / Math.max(1, dn[key]));
    dims[key] = { sum: dsum[key], pct, plus, tie, close: Math.abs(pct - 50) <= 6 };
    code += plus ? def.plus : def.minus;
  });
  const vals = MAAI.axes.map(a => score[a.id]);
  const sorted = MAAI.axes.map(a => a.id).sort((x, y) => score[y] - score[x]);
  const counts = [0, 0, 0, 0];
  answers.forEach(k => { if (k != null) counts[k]++; });
  return {
    score, dims, code, type: MAAI.types[code], top: sorted.slice(0, 2), low: sorted.slice(-2).reverse(),
    flat: Math.max(...vals) - Math.min(...vals) < 15,
    skewed: Math.max(...counts) >= Math.ceil(picks.length * .7), picks, answered: picks.length
  };
};

/* 回答の中から、その軸に最も効いた選択肢を1つ返す（結果文の具体例に使う） */
MAAI.evidence = function (res, axis) {
  let best = null;
  res.picks.forEach(p => { const v = p.o.s[axis] || 0; if (v >= 2 && (!best || v > (best.o.s[axis] || 0))) best = p; });
  return best;
};
