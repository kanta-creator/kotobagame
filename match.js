// 表記ゆれ判定（ブラウザ／Node 両対応）
(function (g) {
  // 全角英数→半角・半角カナ→全角（NFKC）、小文字化、カタカナ→ひらがな、長音ゆれ統一、空白・記号除去
  function base(s) {
    s = String(s == null ? "" : s);
    if (s.normalize) s = s.normalize("NFKC");
    s = s.toLowerCase();
    s = s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    s = s.replace(/[ヽヾ]/g, ""); // まれな文字
    s = s.replace(/[\s　]/g, "");
    // 長音のゆれ（－ ‐ ― 〜 ~ など）：かなの直後なら「ー」に統一（記号除去より先に行う）
    var LONG = /([ぁ-ゖー])[\-－‐‑–—―─〜～~]/g;
    s = s.replace(LONG, "$1ー").replace(LONG, "$1ー");
    // 残った空白・句読点・記号を除去（ひらがな・長音・漢字・英数字は残す）
    s = s.replace(/[!-\/:-@\[-`{-~、。・「」『』【】（）！？，．…‥＿＝＋＊＆％＄＃＠：；“”‘’－‐‑–—―─〜～]/g, "");
    s = s.replace(/^ー+/, "").replace(/ー{2,}/g, "ー");
    return s;
  }
  // 比較用キー：長音記号のゆれ（－ ～ ‐ など）は「ー」に統一して残す。
  // ※「ー」を削除すると サッカー＝作家（さっか）のような誤一致が起きるため削除しない
  function normalizeAnswer(s) {
    return base(s);
  }
  // 長音を直前の母音に展開した形（けーき→けえき）。ゆれ吸収用
  var V = { a: "あかさたなはまやらわがざだばぱぁゃゎ", i: "いきしちにひみりぎじぢびぴぃ", u: "うくすつぬふむゆるぐずづぶぷぅゅっ", e: "えけせてねへめれげぜでべぺぇ", o: "おこそとのほもよろをごぞどぼぽぉょ" };
  var VK = { a: "あ", i: "い", u: "う", e: "え", o: "お" };
  function vowelOf(c) { for (var k in V) if (V[k].indexOf(c) >= 0) return VK[k]; return ""; }
  function expandLong(s) {
    var b = base(s), r = "";
    for (var i = 0; i < b.length; i++) r += (b[i] === "ー") ? vowelOf(r.slice(-1)) : b[i];
    return r;
  }
  // 比較キー：①正規化形 ②長音を母音に展開した形（けーき＝けえき）。お/う のゆれ等は誤判定防止のため吸収しない
  function keys(s) {
    var a = normalizeAnswer(s), b = expandLong(s), out = [];
    if (a) out.push(a);
    if (b && b !== a) out.push(b);
    return out;
  }
  function isSameAnswer(input, word) {
    if (!word) return false;
    var ik = keys(input);
    if (!ik.length) return false;
    var targets = [];
    if (typeof word === "string") targets = keys(word);
    else targets = keys(word.kana).concat(keys(word.w));
    for (var i = 0; i < ik.length; i++)
      for (var j = 0; j < targets.length; j++)
        if (ik[i] === targets[j]) return true;
    return false;
  }
  g.normalizeAnswer = normalizeAnswer;
  g.isSameAnswer = isSameAnswer;
})(typeof window !== "undefined" ? window : globalThis);
