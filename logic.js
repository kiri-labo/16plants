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

/* 相性モード: 2人の結果から、ふたりの相性％といいところ・コツを出す（だれとだれでも使える一般向け）
   先導/寄り添い … 役割が分かれるほど◎（2人の合計が100に近いほど高い）
   表現/気配り・対話/整理・信念/柔軟 … 近いほど◎（対話/整理はいちばん重く見る）
   さらに、2人の「想像力・配慮」と「関係修復」の育ち具合を少しだけ足す */
/* ふたりの組み合わせ: 4つの間合いごとの一言とあるある。P=ふたりとも左側、M=ふたりとも右側、S=分かれる（{X}が左側、{Y}が右側） */
MAAI.PAIR_DIM = {
  a: { N: ['ふたりとも、ちょうどまんなかあたり。場面に合わせて、どちら側にも動ける組み合わせです。', 'その日の気分で、引っぱる役と乗っかる役が入れかわる'],
       P: ['どちらも引っぱりたいタイプ。予定がどんどん決まるぶん、意見がぶつかったら交代で決めるのがおすすめ。', 'ふたり同時に「ここ行こう！」と言い出す'],
       M: ['どちらも相手に合わせがち。やさしい空気のぶん、「どっちでもいいよ」が続いたら、決める係を交代で。', 'お店選びで「どこでもいいよ」「わたしも」が続く'],
       S: ['{X}が引っぱって、{Y}が寄り添う。役割が自然に分かれやすい組み合わせ。', '予定はだいたい{X}が決めて、{Y}がいい感じに乗っかる'] },
  b: { N: ['ふたりとも、ちょうどまんなかあたり。場面に合わせて、どちら側にも動ける組み合わせです。', '言葉で伝える日もあれば、行動で伝える日もある'],
       P: ['うれしいも楽しいも、言葉にするふたり。気持ちが伝わりやすく、会話がにぎやか。', '「ありがとう」「それいいね」が一日に何回も飛び交う'],
       M: ['言葉より、さりげない行動で伝えるふたり。気づいたら相手の好きなものが用意されていそう。', '言わなくても、相手の分の飲みものを買ってきている'],
       S: ['{X}は言葉で、{Y}は行動で伝えるタイプ。{Y}の「してくれたこと」に気づいて、{X}の言葉を素直に受け取れると◎。', '{X}にほめられると、{Y}はちょっと照れて話をそらす'] },
  c: { N: ['ふたりとも、ちょうどまんなかあたり。場面に合わせて、どちら側にも動ける組み合わせです。', 'すぐ話すときもあれば、ひと晩おいてから話すときもある'],
       P: ['モヤモヤしたら、すぐ話して解決したいふたり。気まずくなっても、その日のうちに元どおりになりやすい。', '気まずくなっても、5分後には「で、さっきのさ」と話している'],
       M: ['モヤモヤは、まずひとりで整理したいふたり。おたがいのペースを待てるので、落ち着いて話し合える。', '気まずいとき、ふたりとも黙ってお茶を飲んでいる'],
       S: ['{X}はすぐ話したい、{Y}は少し時間がほしいタイプ。「あとで話そう」の時間を決めておくと、すれ違いにくい。', '{X}の「ちょっと話そ！」に、{Y}は「ちょっと待って」と考えこむ'] },
  d: { N: ['ふたりとも、ちょうどまんなかあたり。場面に合わせて、どちら側にも動ける組み合わせです。', 'こだわる日もあれば、あっさりゆずる日もある'],
       P: ['どちらも「これは大事」がはっきりしているふたり。価値観が合うと心強く、ちがうときは相手のこだわりも大切に。', '好きなものの話になると、ふたりとも止まらない'],
       M: ['どちらもその場に合わせて動けるふたり。予定変更にも強く、ゆるっと楽しめる。', '予定がなくなっても「じゃあ別のとこ行こ」とすぐ切りかえる'],
       S: ['芯のある{X}と、しなやかな{Y}。{X}がぶれない軸をくれて、{Y}が場をやわらげてくれる。', '{X}こだわりのお店に、{Y}は「いいね、行こ」とあっさり乗る'] }
};
MAAI.PAIR_TALK = {
  a: 'ふたりで出かけるとき、行き先はどっちが決めることが多い？',
  b: '最近言われて、いちばんうれしかったひと言は？',
  c: '気まずくなったとき、すぐ話したい？少し時間がほしい？',
  d: 'これだけはゆずれない、っていうこだわりは？',
  x: ['おたがいの第一印象、どうだった？', '相手の結果、当たってると思う？', 'ふたりで今度やってみたいことは？']
};
MAAI.pair = function (A, B) {
  const p = k => [A.dims[k].pct, B.dims[k].pct];
  const [a1, a2] = p('a'), [b1, b2] = p('b'), [c1, c2] = p('c'), [d1, d2] = p('d');
  const sa = 100 - Math.abs(a1 + a2 - 100), sb = 100 - .6 * Math.abs(b1 - b2), sc = 100 - Math.abs(c1 - c2), sd = 100 - .5 * Math.abs(d1 - d2);
  const base = .25 * sa + .2 * sb + .35 * sc + .2 * sd;
  const skill = (A.score.emp + A.score.rep + B.score.emp + B.score.rep) / 4;
  const pct = Math.max(55, Math.min(98, Math.round(78 + 1.6 * (base - 91.6) + .3 * (skill - 47))));
  /* 判定ことば: 点数の高い低いではなく、4つの記号がいくつ同じかで「どんな組み合わせか」を表す */
  /* 間合いごとの関係: 点が近ければ（20以内）ふたりの平均で、離れていれば記号で判定（棒グラフの見た目と食いちがわないように）
     P=ふたりとも左側 / M=ふたりとも右側 / N=ふたりともまんなか / S=分かれる（aLeft: Aのほうが左側） */
  const cases = Object.keys(MAAI.dims).map((k, i) => { const va = A.dims[k].pct, vb = B.dims[k].pct, avg = (va + vb) / 2;
    const c = Math.abs(va - vb) <= 20 ? (avg >= 56 ? 'P' : avg <= 44 ? 'M' : 'N') : A.code[i] === B.code[i] ? (A.code[i] === MAAI.dims[k].plus ? 'P' : 'M') : 'S';
    return { k, c, aLeft: va >= vb }; });
  const same = cases.filter(x => x.c !== 'S').length;
  const word = ['正反対でおもしろいふたり', 'おぎない合うふたり', '半分似てるふたり', 'よく似たふたり', 'そっくりなふたり'][same];
  const goods = [], tips = [];
  const side = v => v > 56 ? 1 : v < 44 ? -1 : 0;
  if (sa >= 75) goods.push('引っぱる人と寄り添う人で、役割が自然に分かれるふたり。');
  else if (side(a1) === 1 && side(a2) === 1) tips.push('ふたりとも引っぱり役。行き先や予定は、交代で決めるとぶつかりにくい。');
  else if (side(a1) === -1 && side(a2) === -1) tips.push('ふたりとも相手に合わせがち。たまにはどちらかが「こうしたい」を言ってみて。');
  if (Math.abs(b1 - b2) <= 25) goods.push('気持ちの伝え方が似ていて、愛情がすれ違いにくい。');
  else tips.push('言葉で伝えたい人と、行動で示したい人。「ありがとう」は言葉と行動の両方で返すと伝わりやすい。');
  if (Math.abs(c1 - c2) <= 25) goods.push('モヤモヤの片づけ方が同じ。ケンカしても長引きにくい。');
  else tips.push('すぐ話したい人と、少し整理したい人。「あとで話そう」の時間を決めておくと◎。');
  if (Math.abs(d1 - d2) <= 25) goods.push('大事にしたいことの感覚が近くて、決めごとがスムーズ。');
  else goods.push('芯のある人と柔らかい人で、バランスがいいふたり。');
  if (!tips.length) tips.push('相手の「あたりまえ」をときどき聞いてみると、もっと仲良くなれる。');
  const about = [
    '考え方も、気持ちの出し方も、ほぼ反対のふたり。最初は「なんでそうなるの？」と思うこともありそうですが、そのぶん、一緒にいると見える世界がぐっと広がる組み合わせです。相手のやり方を一度まねしてみると、意外な発見があるかも。',
    'ちがうところが多いぶん、自分にないものを相手が持っているふたり。ひとりだと苦手なことも、ふたりならカバーし合えます。ちがいを「直すところ」ではなく「頼れるところ」と思えると、ぐっと心強いペアに。',
    '似ているところと、ちがうところが半分ずつ。「わかる！」と共感できる場面もあれば、「そう考えるんだ」と新しい発見もある、バランスのいい組み合わせです。似ているところで安心して、ちがうところで刺激し合えます。',
    '大事なところの感覚が近く、話していて「わかる！」が多いふたり。説明しなくても通じる場面が多いので、一緒にいて疲れにくい組み合わせです。ひとつだけちがうところが、ちょうどいいスパイスになります。',
    '考え方も、気持ちの出し方も、ほとんど同じふたり。言わなくても伝わることが多く、一緒にいていちばんラクな組み合わせかもしれません。似ているぶん苦手なことも同じになりやすいので、そこはお互いに声をかけ合って。'
  ][same];
  return { pct, word, same, about, cases, goods: goods.slice(0, 3), tips: tips.slice(0, 2) };
};
