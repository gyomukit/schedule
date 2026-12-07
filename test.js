// node test.js
const assert = require("assert");
const S = require("./schedule.js");
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("月曜始まり", () => assert.strictEqual(S.iso(S.weekStart(new Date(2026, 11, 10), 1)), "2026-12-07"));
t("月曜当日", () => assert.strictEqual(S.iso(S.weekStart(new Date(2026, 11, 7), 1)), "2026-12-07"));
t("日曜は前の月曜へ", () => assert.strictEqual(S.iso(S.weekStart(new Date(2026, 11, 13), 1)), "2026-12-07"));
t("日曜始まり", () => assert.strictEqual(S.iso(S.weekStart(new Date(2026, 11, 10), 0)), "2026-12-06"));
t("月またぎ", () => {
  const d = S.days(S.parseDate("2026-12-28"));
  assert.deepStrictEqual(d.map(x => x.md), ["12/28", "12/29", "12/30", "12/31", "1/1", "1/2", "1/3"]);
  assert.strictEqual(d[0].wd, "月");
});
t("範囲", () => assert.strictEqual(S.range(S.parseDate("2026-12-07")), "12/7 - 12/13"));
t("日付の読み取り", () => {
  assert.strictEqual(S.parseDate("2026-02-30"), null);
  assert.strictEqual(S.parseDate("abc"), null);
});
t("時刻の整形", () => {
  assert.strictEqual(S.normTime("21"), "21:00");
  assert.strictEqual(S.normTime("2130"), "21:30");
  assert.strictEqual(S.normTime("２１：００"), "21:00");
  assert.strictEqual(S.normTime("25:00"), "25:00");
  assert.strictEqual(S.normTime("未定"), "未定");
  assert.strictEqual(S.normTime(""), "");
});
t("X 用の文", () => {
  const rows = [
    { time: "21", kind: "歌枠", title: "冬の歌" },
    { off: true },
    {}, {}, {}, {},
    { time: "20:00", kind: "", title: "雑談" },
  ];
  const s = S.postText({ start: S.parseDate("2026-12-07"), rows, tag: "#配信予定" });
  assert.strictEqual(s, [
    "今週の配信予定", "",
    "12/7(月) 21:00 【歌枠】 冬の歌",
    "12/8(火) お休み", "12/9(水) お休み", "12/10(木) お休み", "12/11(金) お休み", "12/12(土) お休み",
    "12/13(日) 20:00 雑談", "", "#配信予定",
  ].join("\n"));
});
console.log(n + " 件すべて通りました");
