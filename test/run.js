// 排盘与解盘回归测试：node test/run.js
const assert = require('assert');
const Q = require('../web/qimen.js'), J = require('../web/interpret.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };

// 日柱锚点：1949-10-01 甲子，2000-01-01 戊午
eq(Q.paipan(1949, 10, 1, 12, 0).pillars.day, '甲子');
eq(Q.paipan(2000, 1, 1, 12, 0).pillars.day, '戊午');
// 立春换年、交节换月（2024 立春 2/4 16:27）
eq(Q.paipan(2024, 2, 4, 17, 0).pillars.year, '甲辰');
eq(Q.paipan(2024, 2, 4, 15, 0).pillars.year, '癸卯');
eq(Q.paipan(2024, 2, 4, 17, 0).pillars.month, '丙寅');
// 子时换日两种设定
eq(Q.paipan(2026, 12, 7, 23, 30).pillars.day, '丙辰');
eq(Q.paipan(2026, 12, 7, 23, 30, { zi: 'midnight' }).pillars.day, '乙卯');
eq(Q.paipan(2026, 12, 7, 23, 30, { zi: 'midnight' }).pillars.hour, '戊子');

// 手工核对的一局：2026-12-07 10:30 小雪中元 阴遁八局
const r = Q.paipan(2026, 12, 7, 10, 30);
eq([r.term, r.yuan, r.yang, r.ju], ['小雪', '中元', false, 8]);
eq([r.zhifu, r.zhishi, r.zhifuTo, r.zhishiTo], ['天柱', '惊门', 2, 9]);
eq([4, 9, 2, 3, 7, 8, 1, 6].map(p => r.palaces[p].god), ['太阴', '腾蛇', '值符', '六合', '九天', '白虎', '玄武', '九地']);
eq([4, 9, 2, 3, 7, 8, 1, 6].map(p => r.palaces[p].door), ['死门', '惊门', '开门', '景门', '休门', '杜门', '伤门', '生门']);
eq(r.kong, ['申', '酉']); eq(r.ma, '亥');

// 随机时刻：九星、八门、八神齐全不重复，解盘能出结果
for (let i = 0; i < 1500; i++) {
  const d = new Date(1990, 0, 1); d.setHours(i * 211);
  const x = Q.paipan(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), 0);
  const ps = Object.values(x.palaces);
  ok(ps.flatMap(p => p.stars).length === 9, 'stars');
  ok(new Set(ps.map(p => p.door).filter(Boolean)).size === 8, 'doors');
  ok(new Set(ps.map(p => p.god).filter(Boolean)).size === 8, 'gods');
  ok(x.dayPalace && x.hourPalace, 'stem palaces');
  for (const t of J.TOPICS) { const it = J.interpret(x, t.id); ok(it.ys.length && isFinite(it.score) && it.summary, t.id); }
}
// 择时
const zs = J.chooseTime({ y: 2026, m: 12, d: 12, h: 9, mi: 20 }, 'wealth', 72);
eq(zs.length, 36);
console.log(`全部通过：${n} 项断言`);
