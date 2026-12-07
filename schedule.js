// 週間の配信予定表。日付の計算と、X に貼る文の組み立て。ブラウザと Node の両方で動く。
(function (root) {
  "use strict";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  // "2026-12-08" を Date(ローカル時刻の 0:00)に
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getMonth() === Number(m[2]) - 1 ? d : null;
  }

  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  // 今日を含む週の初日。startDay は 1 = 月曜始まり、0 = 日曜始まり
  function weekStart(today, startDay) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var back = (d.getDay() - startDay + 7) % 7;
    d.setDate(d.getDate() - back);
    return d;
  }

  function days(start) {
    var out = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      out.push({ date: d, md: (d.getMonth() + 1) + "/" + d.getDate(), wd: WD[d.getDay()], dow: d.getDay() });
    }
    return out;
  }

  function range(start) {
    var ds = days(start);
    return ds[0].md + " - " + ds[6].md;
  }

  // "21" "2100" "21:0" "２１：００" などを "21:00" に。読めなければそのまま返す
  function normTime(s) {
    s = String(s || "").replace(/[０-９：]/g, function (c) {
      return c === "：" ? ":" : String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    }).trim();
    if (!s) return "";
    var m = /^(\d{1,2})(?::?(\d{1,2}))?$/.exec(s);
    if (!m) return s;
    var h = Number(m[1]), mi = m[2] === undefined ? 0 : Number(m[2]);
    if (h > 29 || mi > 59) return s;
    return h + ":" + pad(mi);
  }

  /**
   * rows: [{ time, kind, title, off }] を 7つ
   * X に貼る文を作る。休みの日は「お休み」と書く
   */
  function postText(opts) {
    var ds = days(opts.start);
    var lines = [opts.heading || "今週の配信予定"];
    lines.push("");
    ds.forEach(function (d, i) {
      var r = opts.rows[i] || {};
      var head = d.md + "(" + d.wd + ")";
      if (r.off || (!r.time && !r.title)) { lines.push(head + " お休み"); return; }
      var t = normTime(r.time);
      var body = [t, r.kind ? "【" + r.kind + "】" : "", r.title || ""].join(" ").replace(/\s+/g, " ").trim();
      lines.push(head + " " + body);
    });
    if (opts.tag) lines.push("", opts.tag.trim());
    return lines.join("\n");
  }

  var api = { parseDate: parseDate, iso: iso, weekStart: weekStart, days: days, range: range, normTime: normTime, postText: postText, WD: WD };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Schedule = api;
})(this);
