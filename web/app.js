{
'use strict';
const Q = window.Qimen, J = window.QimenJie;
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('qm-' + k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem('qm-' + k, JSON.stringify(v)) } catch (e) { } } };
const NUM = '〇一二三四五六七八九', WK = '日一二三四五六', ZHI = '子丑寅卯辰巳午未申酉戌亥';
const LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const STAR_INFO = { 天蓬: ['水', '凶', '智谋、胆大，亦主盗贼、冒险'], 天任: ['土', '吉', '稳重、诚信，宜置产、求财'], 天冲: ['木', '吉', '勇猛、迅速，宜出击、竞争'], 天辅: ['木', '吉', '文教、礼仪，宜求学、考试'], 天英: ['火', '平', '文明、声名，亦主血光、急躁'], 天芮: ['土', '凶', '病符，主疾病、问题、学生'], 天柱: ['金', '凶', '口舌、破坏，宜坚守、修缮'], 天心: ['金', '吉', '谋略、医药，宜治病、管理'], 天禽: ['土', '吉', '中正、统领，寄坤随天芮行'] };
const DOOR_INFO = { 休门: ['水', '吉', '休养、求见贵人、婚嫁'], 生门: ['土', '吉', '生财、置业、营造'], 伤门: ['木', '凶', '捕猎、讨债、竞技'], 杜门: ['木', '平', '躲避、隐藏、保密'], 景门: ['火', '平', '文书、考试、宣传'], 死门: ['土', '凶', '吊丧、刑戮，诸事不宜'], 惊门: ['金', '凶', '惊恐、官讼、口舌'], 开门: ['金', '吉', '开业、出行、求职'] };
const GOD_INFO = { 值符: ['吉', '诸神之首，贵人扶助'], 腾蛇: ['凶', '虚诈、怪异、惊恐'], 太阴: ['吉', '阴佑、暗中相助、谋划'], 六合: ['吉', '和合、婚姻、交易中介'], 白虎: ['凶', '刑伤、争斗、道路'], 玄武: ['凶', '盗贼、遗失、暧昧'], 九地: ['吉', '坚守、藏伏、宜屯守'], 九天: ['吉', '扬威、远行、宜进攻'] };
const GR = { 生: '天盘生地盘，外力相助，事易推进', 克: '天盘克地盘，主动一方占优，宜进取', 比和: '天地同气，事情平稳', 被生: '地盘生天盘，需自己多付出', 被克: '地盘克天盘，静守一方占优，宜以守为攻' };
const SR = { 生: '星生门，天时助人事', 克: '星克门，天时压制人事，事倍功半', 比和: '星门比和，天时人事相合', 被生: '门生星，宜主动顺势', 被克: '门克星，人为努力可扭转局面' };
const CITIES = [['off', '不使用（按北京时间）'], ['116.4', '北京'], ['121.5', '上海'], ['113.3', '广州'], ['114.1', '深圳'], ['104.1', '成都'], ['106.5', '重庆'], ['108.9', '西安'], ['114.3', '武汉'], ['118.8', '南京'], ['120.2', '杭州'], ['126.6', '哈尔滨'], ['102.7', '昆明'], ['87.6', '乌鲁木齐'], ['114.2', '香港'], ['113.5', '澳门'], ['121.5', '台北'], ['103.8', '新加坡'], ['101.7', '吉隆坡'], ['100.3', '槟城'], ['110.3', '古晋'], ['116.1', '亚庇'], ['custom', '自定义经度']];

// 事项与常见场景：[id, 标题, 解盘事项, [吉, 平, 凶 时的白话答案]]
const CATS = [
  { id: 'career', name: '事业工作', desc: '求职面试、跳槽、升职、项目', scens: [
    ['interview', '面试或求职能否成功', 'career', ['有望成功，放心去准备', '机会一半一半，准备是关键', '这次难度较大，可以多投几家']],
    ['jobchange', '要不要换工作', 'career', ['换的时机不错，可以认真考虑', '利弊参半，先别急着辞职', '现在换不是好时机，先稳住']],
    ['promote', '能否升职加薪', 'career', ['有望如愿，可以主动争取', '有机会，但还要多做准备', '这一轮希望不大，先积累实力']],
    ['project', '手上的项目能否顺利', 'career', ['项目推进会比较顺', '会有些波折，但能推下去', '阻力较多，要预留后手']],
    ['boss', '和上司、同事的关系', 'career', ['关系向好，可以多沟通', '关系平稳，注意分寸', '近期容易有摩擦，少说多做']]] },
  { id: 'wealth', name: '钱财投资', desc: '投资、生意、借贷、财运', scens: [
    ['invest', '这笔投资能不能做', 'wealth', ['可以做，但仍要控制仓位', '可以小额尝试，不宜重仓', '暂时不要投，风险偏大']],
    ['biz', '生意能否赚钱', 'wealth', ['有财可求，可以放手经营', '能赚，但利润有限', '近期不易赚钱，先控成本']],
    ['loan', '借出去的钱能否收回', 'wealth', ['有望收回，可以去催', '能收回一部分，要多跟进', '较难收回，保留好凭证']],
    ['fortune', '近期财运如何', 'wealth', ['财运不错，正财偏旺', '财运平稳，守住即可', '财运偏弱，少花钱、少冒险']]] },
  { id: 'love', name: '感情婚姻', desc: '缘分、复合、婚姻', scens: [
    ['future', '我们之间有没有结果', 'love', ['缘分不浅，有望修成正果', '还有变数，需要时间磨合', '阻碍较多，结果不太乐观']],
    ['mind', '对方是怎么想的', 'love', ['对方对你是有心的', '对方态度摇摆，还在观望', '对方目前心思不在这段感情上']],
    ['back', '能否复合', 'love', ['有复合的机会', '有可能，但需要一方主动', '复合的机会不大']],
    ['meet', '什么时候能遇到对的人', 'love', ['桃花渐近，多出去走走', '缘分要再等一等', '近期桃花较弱，先经营好自己']],
    ['marriage', '婚姻关系如何', 'love', ['关系和顺', '小有摩擦，多沟通即可', '矛盾较多，需要认真面对']]] },
  { id: 'deal', name: '合作签约', desc: '谈判、合同、合伙', scens: [
    ['negotiate', '这个合作能否谈成', 'deal', ['有望谈成', '能谈，但要多让一步', '不容易谈成，别抱太大期望']],
    ['sign', '合同能不能签', 'deal', ['可以签，条款整体有利', '可以签，但细节要再推敲', '暂缓签字，条款有隐患']],
    ['partner', '合作方是否可靠', 'deal', ['对方比较可靠', '可以合作，但要留个心眼', '需要提防，多做背景调查']]] },
  { id: 'exam', name: '考试学业', desc: '考试、录取、证书', scens: [
    ['pass', '这次考试能否通过', 'exam', ['有望通过', '在及格线附近，冲刺很重要', '难度较大，需要加倍努力']],
    ['admit', '能否被录取', 'exam', ['录取希望较大', '有希望，但要准备备选', '希望不大，多准备几个选择']]] },
  { id: 'health', name: '身体健康', desc: '病情、治疗、手术', scens: [
    ['illness', '病情会怎样发展', 'health', ['病情可控，会慢慢好转', '病情会有反复，需持续治疗', '需要高度重视，尽快就医']],
    ['treat', '治疗或手术是否顺利', 'health', ['治疗有望顺利', '过程会有波折，遵医嘱', '风险偏高，多听几位医生的意见']]] },
  { id: 'travel', name: '出行搬家', desc: '出差、旅行、搬家、移居', scens: [
    ['trip', '这次出行是否顺利', 'travel', ['出行顺利', '小有波折，提前做好准备', '容易出状况，可以考虑改期']],
    ['move', '搬家或换住处好不好', 'travel', ['搬过去会更好', '差别不大，看实际需要', '暂时不宜搬']],
    ['abroad', '出国或移居是否合适', 'travel', ['时机合适，可以推进', '可以考虑，但要准备充分', '暂时不宜，条件还不成熟']]] },
  { id: 'lawsuit', name: '官司纠纷', desc: '诉讼、争议、和解', scens: [
    ['win', '官司能否赢', 'lawsuit', ['形势对你有利', '胜负难料，证据是关键', '形势不利，可以考虑和解']],
    ['settle', '纠纷能否和解', 'lawsuit', ['有望和解', '可以谈，但需要让步', '和解难度大，做好两手准备']]] },
  { id: 'lost', name: '寻人寻物', desc: '失物、走失的人或宠物', scens: [
    ['item', '丢的东西能否找回', 'lost', ['有望找回', '可能找回，要仔细找', '较难找回']],
    ['pet', '走失的人或宠物能否找到', 'lost', ['有望找到，尽快去找', '能找到，但要花些时间', '比较难找，多方求助']]] },
  { id: 'other', name: '其他事情', desc: '写下你想问的任何事', scens: [
    ['any', '我想问别的事（在下面写下来）', 'thing', ['事情会往好的方向发展', '好坏参半，关键看你怎么做', '事情阻力较大，要多做准备']]] }
];
const LEVELS = [['new', '初', '刚接触', '只看白话结论，不讲术语'], ['some', '知', '略懂一些', '看结论，也想知道依据'], ['pro', '精', '比较熟悉', '要完整盘面和专业分析']];
const FOCUS = [['result', '能不能成'], ['when', '什么时候有结果'], ['how', '我该怎么做'], ['where', '往哪个方向']];
const STAGE = [['think', '还在考虑'], ['doing', '已经开始'], ['wait', '在等结果']];
const STAGE_TIP = {
  think: ['条件不错，可以着手去做', '先别急着决定，多收集些信息再说', '先放一放，等更好的时机'],
  doing: ['保持节奏，顺势推进', '边做边看，随时调整', '及时调整方案，控制投入'],
  wait: ['耐心等待，结果偏向理想', '结果还有变数，做好两种准备', '别把希望押在一处，准备好备选']
};

let R = null, sel = 1, lastRes = null;
const CFG = Object.assign({ teacher: {}, services: [], contact: {}, pricesAreSample: true, payNote: '' }, window.QM_CONFIG || {});
const tName = () => (CFG.teacher.name || '').trim() || '奇门老师';
const tAvatar = () => CFG.teacher.avatar ? `<img src="${esc(CFG.teacher.avatar)}" alt="">` : esc(tName().slice(0, 1) === '奇' ? '师' : tName().slice(0, 1));
const SH = { svc: '', attach: null };
let SHARED = false;
// 盘面链接：把起局时间、所问之事和排盘设置写进网址，对方点开即看到同一张盘
const siteBase = () => /^https?:$/.test(location.protocol) && !/claude|anthropic/.test(location.hostname) ? location.origin + location.pathname : (CFG.siteUrl || 'https://zhiming-qimen.semua-a.workers.dev/');
function setParams(p) { if (S.birth) p.set('b', S.birth); if (S.birthTime) p.set('bt', S.birthTime); if (S.gender) p.set('g', S.gender); if (S.zi !== 'late') p.set('zi', S.zi); if (S.city !== 'off') { p.set('city', S.city); if (S.city === 'custom') p.set('lon', S.lon) } return p }
function readingLink(t, m) { const p = new URLSearchParams({ v: 'r', dt: localValue(t), c: m.cat, s: m.scen, f: m.focus || 'result', st: m.stage || 'think' }); if (m.q) p.set('q', m.q); return siteBase() + '?' + setParams(p) }
function mingLink() { const p = new URLSearchParams({ v: 'm', mode: M.mode }); if (M.mode === 'now') p.set('dt', localValue(M.t)); return siteBase() + '?' + setParams(p) }
const S = Object.assign({ zi: 'late', city: 'off', lon: 120, birth: '', birthTime: '', gender: '', level: '' }, store.get('settings', {}));
const W = { step: 0, cat: null, scen: null, focus: 'result', stage: 'think' };

// ---------- 时间 ----------
function localValue(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }
function beijingNow() { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 480) * 60000) }
function parse(v) { const m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(v || ''); return m ? m.slice(1).map(Number) : null }
function lonSetting() { return S.city === 'off' ? null : S.city === 'custom' ? +S.lon : +S.city }
function solarAdjust(d) {
  const lon = lonSetting();
  if (lon == null || isNaN(lon)) return { d, diff: 0 };
  const N = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (N - 81) / 365;
  const diff = (lon - 120) * 4 + 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  return { d: new Date(d.getTime() + diff * 60000), diff };
}
function chartAt(t) { const { d } = solarAdjust(t); return Q.paipan(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), { zi: S.zi }) }
function ming() { const m = /^(\d{4})-(\d+)-(\d+)/.exec(S.birth || ''); if (!m) return null; try { return Q.mingGan(+m[1], +m[2], +m[3]) } catch (e) { return null } }
function jopt() { const mg = ming(); return { zi: S.zi, ming: mg ? mg.gan : '', gender: S.gender } }
function hourRange(z) { const h = (ZHI.indexOf(z) * 2 + 23) % 24; return `${pad(h)}:00–${pad((h + 2) % 24)}:00` }
const vcls = lv => lv.includes('吉') ? 'g' : lv.includes('凶') ? 'b' : 'm';
const cls = v => v === '吉' || v === '大吉' ? 'ji' : v === '凶' || v === '大凶' ? 'xiong' : 'ping';
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 1800) }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('已复制') } catch (e) { toast('无法访问剪贴板') } }
function saveS() { if (!SHARED) store.set('settings', S) }

// ---------- 罗盘插画 ----------
function compassSVG(id) {
  const T = { 离: '101', 坤: '000', 兑: '110', 乾: '111', 坎: '010', 艮: '001', 震: '100', 巽: '011' };
  const order = ['离', '坤', '兑', '乾', '坎', '艮', '震', '巽'];
  let s = `<svg class="compass" id="${id}" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="${id}g"><stop offset="0" stop-color="#d4b47a" stop-opacity=".22"/><stop offset=".7" stop-color="#d4b47a" stop-opacity=".04"/><stop offset="1" stop-color="#d4b47a" stop-opacity="0"/></radialGradient></defs>`;
  s += `<circle cx="200" cy="200" r="198" fill="url(#${id}g)"/>`;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 28; i++) { const x = rnd() * 400, y = rnd() * 400; if (Math.hypot(x - 200, y - 200) < 192) continue; s += `<circle class="twinkle" style="animation-delay:${(rnd() * 3).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rnd() * 1.4 + .4).toFixed(2)}" fill="#ecd6a6"/>` }
  s += `<g fill="none" stroke="#d4b47a"><circle cx="200" cy="200" r="190" stroke-opacity=".45"/><circle cx="200" cy="200" r="185" stroke-opacity=".18"/></g><g class="ring" stroke="#d4b47a" fill="none">`;
  for (let a = 0; a < 360; a += 5) { const L = a % 45 === 0 ? 12 : a % 15 === 0 ? 7 : 4; s += `<line x1="200" y1="${200 - 181}" x2="200" y2="${200 - 181 + L}" stroke-opacity="${a % 45 === 0 ? .9 : .4}" transform="rotate(${a} 200 200)"/>` }
  s += `<circle cx="200" cy="200" r="166" stroke-opacity=".5"/><circle cx="200" cy="200" r="132" stroke-opacity=".35"/>`;
  order.forEach((g, k) => {
    let lines = '';
    [...T[g]].forEach((bit, i) => { const y = 200 - 140 - i * 8; lines += bit === '1' ? `<line x1="186" y1="${y}" x2="214" y2="${y}"/>` : `<line x1="186" y1="${y}" x2="197" y2="${y}"/><line x1="203" y1="${y}" x2="214" y2="${y}"/>` });
    s += `<g transform="rotate(${k * 45} 200 200)" stroke-width="3.2" stroke-linecap="round" stroke="#e3c68c">${lines}</g>`;
  });
  s += `</g><g class="ring2">`;
  [...ZHI].forEach((z, i) => { s += `<text transform="rotate(${180 + i * 30} 200 200)" x="200" y="${200 - 110}" text-anchor="middle" font-family="Noto Serif SC,Songti SC,serif" font-size="15" fill="#d4b47a" fill-opacity=".85">${z}</text>` });
  s += `<circle cx="200" cy="200" r="96" fill="none" stroke="#d4b47a" stroke-opacity=".3"/></g>`;
  s += `<g stroke="#d4b47a" stroke-opacity=".55" fill="none"><rect x="146" y="146" width="108" height="108" rx="4"/><path d="M182 146v108M218 146v108M146 182h108M146 218h108"/></g>`;
  [[164, 164], [200, 164], [236, 164], [164, 200], [236, 200], [164, 236], [200, 236], [236, 236]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="3" fill="#d4b47a" fill-opacity=".7"/>` });
  s += `<circle cx="200" cy="200" r="13" fill="#d4b47a" fill-opacity=".18"/><circle cx="200" cy="200" r="7" fill="#ecd6a6"/></svg>`;
  return s;
}

// ---------- 向导 ----------
const scenOf = () => W.cat && W.scen ? CATS.find(c => c.id === W.cat).scens.find(x => x[0] === W.scen) : null;
function showStep(n) {
  W.step = n;
  document.querySelectorAll('#v-ce .step').forEach(s => s.classList.toggle('on', +s.dataset.s === n));
  $('wzbar').hidden = n === 0;
  const k = Math.min(n, 5);
  $('progBar').style.width = (n >= 6 ? 100 : k / 5 * 100) + '%';
  $('progTxt').textContent = n >= 6 ? '解读' : n >= 1 ? `${k}/5` : '';
  scrollTo({ top: 0 });
}
function renderLevels() { $('levels').innerHTML = LEVELS.map(([v, c, t, d]) => `<button type="button" class="opt" data-lv="${v}" aria-pressed="${S.level === v}"><span class="ic" style="font:700 20px var(--serif)">${c}</span><span><b>${t}</b><span>${d}</span></span></button>`).join('') }
function renderCats() { $('cats').innerHTML = CATS.map(c => `<button type="button" class="cat" data-c="${c.id}"><span class="ic"><svg><use href="#i-${c.id}"/></svg></span><b>${c.name}</b><span>${c.desc}</span></button>`).join('') }
function renderScens() {
  const c = CATS.find(x => x.id === W.cat);
  $('catEyebrow').textContent = `第二步 · ${c.name}`;
  $('scens').innerHTML = c.scens.map(x => `<button type="button" class="opt" data-sc="${x[0]}" aria-pressed="${W.scen === x[0]}"><span><b style="font-size:17px">${x[1]}</b></span></button>`).join('');
  checkS3();
}
function checkS3() { $('toS4').disabled = !(W.scen && (W.cat !== 'other' || $('qtext').value.trim())) }
function chipRow(id, list, key) { $(id).innerHTML = list.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${W[key] === v}">${t}</button>`).join('') }
function renderS4() {
  chipRow('focus', FOCUS, 'focus'); chipRow('stage', STAGE, 'stage');
  $('genderBlock').hidden = !(W.cat === 'love' && !S.gender);
  $('gender').innerHTML = [['m', '男'], ['f', '女']].map(([v, t]) => `<button type="button" class="chip" data-g="${v}" aria-pressed="${S.gender === v}">${t}</button>`).join('');
  $('birthBlock').hidden = !!S.birth; $('wBirth').value = S.birth || ''; $('wBirthTime').value = S.birthTime || '';
}
function question() { const sc = scenOf(); return $('qtext').value.trim() || (sc ? sc[1] : '') }

function cast(t) {
  const art = $('rc');
  if (art) art.classList.add('fast');
  $('cast').disabled = true; $('cast').textContent = '起局中…';
  const go = () => { if (art) art.classList.remove('fast'); $('cast').disabled = false; $('cast').textContent = '起局'; showResult(t); };
  matchMedia('(prefers-reduced-motion: reduce)').matches ? go() : setTimeout(go, 1500);
}
function daysTo(r, targets) {
  const di = r.idx.day % 12, base = new Date(r.input.y, r.input.m - 1, r.input.d);
  for (let k = 1; k <= 12; k++) if (targets.includes(ZHI[(di + k) % 12])) { const d = new Date(base.getTime() + k * 864e5); return { k, label: `${d.getMonth() + 1}月${d.getDate()}日` } }
  return null;
}
function whenText(r, it) {
  const w = it.when, out = [];
  if (w.fu) out.push('事情进展会比较慢，短期内不宜催促。');
  if (w.fan) out.push('事情可能来回反复，结果会有变化。');
  if (w.kong) { const d = daysTo(r, w.kongZhi); out.push(`眼下还不会有明确结果${d ? `，大约 ${d.k} 天后（${d.label}）前后才会渐渐明朗` : '，要再等一等'}。`); if (w.ma) out.push('时机一到，会来得很快。'); }
  else if (w.ma) out.push('近几天就会有动静，事情来得快。');
  else { const d = daysTo(r, w.zs); if (d) out.push(`留意 ${d.k} 天后（${d.label}）前后的变化。`); }
  return out.length ? out : ['按正常节奏推进即可。'];
}
function showResult(t) {
  const sc = scenOf(); if (!sc) return;
  R = chartAt(t); $('dt').value = localValue(t); renderPan();
  const it = J.interpret(R, sc[2], jopt());
  const vi = it.level.includes('吉') ? 0 : it.level === '平' ? 1 : 2;
  const ans = sc[3][vi], q = question(), level = SHARED ? 'pro' : (S.level || 'new');
  lastRes = { t, it, sc, ans, q, when: whenText(R, it) };
  const P = R.palaces, mg = ming();
  const tips = [STAGE_TIP[W.stage][vi], ...it.tips].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 3);
  const dirs = it.topic.id === 'lost' ? `往<b>${P[it.ys[0].p].dir}</b>方向找，重点看${P[it.ys[0].p].door === '杜门' ? '隐蔽、被遮挡的地方' : '平时常去的地方'}。` : it.best.length ? `有利的方向是<b>${it.best.map(d => d.dir).join('、')}</b>，办事、见人、出行可优先往这些方位。` : '各方位差别不大。';
  const avoid = it.avoid.length && it.topic.id !== 'lost' ? `<p class="mute small">尽量避开${it.avoid.map(d => d.dir).join('、')}方。</p>` : '';
  const cards = {
    result: `<p class="k"><svg><use href="#i-res"/></svg>整体形势</p><p>${it.summary.replace(/^[^：]+：[^。]+。/, '')}</p>${it.self ? `<p class="mute small">${it.self.plain}。</p>` : ''}`,
    when: `<p class="k"><svg><use href="#i-time"/></svg>什么时候</p>${lastRes.when.map(x => `<p>${x}</p>`).join('')}`,
    how: `<p class="k"><svg><use href="#i-act"/></svg>怎么做</p>${tips.map(x => `<p>· ${x}。</p>`).join('')}`,
    where: `<p class="k"><svg><use href="#i-dir"/></svg>方向</p><p>${dirs}</p>${avoid}`
  };
  const order = [W.focus, ...['result', 'when', 'how', 'where'].filter(k => k !== W.focus)];
  const fac = [];
  it.parts.forEach((x, i) => x.why.forEach(w => fac.push({ v: w.v * (i ? .6 : 1), plain: w.plain, t: w.t })));
  if (it.self) fac.push({ v: it.self.v, plain: it.self.plain, t: it.self.t });
  const seen = new Set();
  const why = fac.filter(f => Math.abs(f.v) >= .3 && f.plain && !seen.has(f.plain) && seen.add(f.plain)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 5);
  const warn = sc[2] === 'health' ? '<p class="warn">身体的事请以医生的诊断为准。本解读只作参考，不能代替就医。</p>' : sc[2] === 'lawsuit' ? '<p class="warn">法律问题请咨询专业律师。本解读只作参考。</p>' : sc[2] === 'wealth' ? '<p class="note">投资有风险，本解读不构成投资建议。</p>' : '';
  const yong = new Set(it.ys.map(y => y.p));
  $('res').innerHTML = `${SHARED ? '<p class="shared">这是分享来的盘面：按对方的起局时间、出生资料和排盘设置排出，与对方看到的完全一致。</p>' : ''}
    <div class="card verdict"><p class="vq">「${esc(q)}」</p><div class="seal ${vcls(it.level)}">${it.level}</div><p class="ans">${ans}</p>
      <p class="vmeta">${t.getMonth() + 1}月${t.getDate()}日 ${pad(t.getHours())}:${pad(t.getMinutes())} 起局 · ${R.term} · ${R.yang ? '阳' : '阴'}遁${NUM[R.ju]}局${mg ? ' · 年命' + mg.gan : ''}</p></div>
    ${warn}
    <div class="ins">${order.map((k, i) => `<div class="card inc${i === 0 ? ' first' : ''}">${cards[k]}</div>`).join('')}</div>
    <div class="card"><h3>为什么这样说</h3><ul class="why">${why.map(f => `<li><i class="${f.v > 0 ? 'p' : 'n'}">${f.v > 0 ? '✓' : '!'}</i><span>${f.plain}${level !== 'new' ? `<small>${f.t}</small>` : ''}</span></li>`).join('')}</ul></div>
    ${(() => { const y = it.ys[0], rep = y && J.palaceReport(R, y.p); return rep ? palaceCard({ id: 'res', name: `${y.as}所在宫`, desc: '宫位体检', by: y.label, rep }, false) : '' })()}
    ${CFG.services.length ? `<div class="card teach"><div class="tav">${tAvatar()}</div><div><p class="eyebrow">想听老师怎么说</p><h3>请${esc(tName())}一对一详细解读</h3></div><ul><li>程序解读按规则推算；老师会结合你的具体处境，把细节和对策讲清楚</li><li>这次的问题、解读和盘面会自动附上，不用重复描述</li><li>${esc(CFG.services[0].price)} 起${CFG.pricesAreSample ? '（示例价格）' : ''}，老师确认后再付款</li></ul><div class="acts"><button type="button" class="pri" id="rTeach">请老师详细解读</button></div></div>` : ''}
    <details class="pro"${level === 'pro' ? ' open' : ''}><summary>专业盘面与分析</summary><div class="in">
      <div class="board" id="resBoard" role="grid" aria-label="本局九宫盘（亮框为用神）">${boardHTML(R, yong, 'res')}</div>
      <p class="note" style="margin:8px 0 14px">亮框为用神所在宫。点宫位可在“排盘”页看详解。</p>
      ${it.parts.map((x, i) => `<h3 style="font-size:17px;margin:14px 0 6px">${i ? '副' : '主'}用神 · ${x.y.as}（${x.y.label}，落${P[x.y.p].gua}宫）<span class="lv ${J.levelOf(x.s)}">${J.levelOf(x.s)}</span></h3><ul class="why">${x.why.map(w => `<li><i class="${w.v > 0.05 ? 'p' : 'n'}">${w.v > 0 ? '+' : '−'}</i><span>${w.t}<small>${w.v > 0 ? '+' : ''}${w.v.toFixed(1)}</small></span></li>`).join('')}</ul>`).join('')}
      ${it.self ? `<p style="margin-top:12px">${it.self.t}。</p>` : ''}
      <p class="note" style="margin-top:12px">应期：${it.timing.join(' ')}</p>
      <p class="note">综合分 ${it.score}，按传统规则自动计算，权重可能与各流派不同。</p>
    </div></details>
    <div class="acts2"><button type="button" class="pri" id="rSave">保存记录</button><button type="button" id="rShare">生成分享图</button><button type="button" id="rZe">挑个好时间</button><button type="button" id="rAgain">再问一件事</button><button type="button" id="rLink" style="grid-column:1/-1">复制盘面链接</button></div>
    <p class="note" style="text-align:center">解读由程序依传统规则生成，仅供文化学习与娱乐参考。</p>`;
  showStep(6);
}

// ---------- 九宫盘 ----------
const prevBoard = {};
const csTag = (g, p) => { const c = Q.palaceCS(g, p); return c ? `<sub class="cs ${c.group === '旺' ? 'csw' : c.group === '弱' ? 'csr' : ''}" title="${g}：${c.text}">${c.main}</sub>` : '' };
function boardHTML(r, yong, key, showCS) {
  const P = r.palaces, mg = ming(), mp = mg ? r.tianOf(mg.gan) : 0;
  const prev = prevBoard[key] || {}, next = {};
  const html = LAYOUT.map((n, i) => {
    const c = P[n];
    if (n === 5) return `<div class="cell c5" role="gridcell"><div><div class="big">${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局</div><div class="gan">${c.di}</div></div></div>`;
    const di = DOOR_INFO[c.door], sig = c.god + c.stars + c.door + c.tian;
    next[n] = sig;
    const flip = key && prev[n] && prev[n] !== sig;
    const tags = [...c.tags, ...(mp === n ? ['命'] : [])];
    return `<div class="cell${sel === n && !yong ? ' on' : ''}${yong && yong.has(n) ? ' yong' : ''}${flip ? ' flip' : ''}" style="${flip ? `animation-delay:${i * 35}ms` : ''}" role="gridcell" tabindex="0" data-p="${n}" aria-label="${c.gua}${NUM[n]}宫">
      <div class="r"><span class="god${c.god === '值符' ? ' zf' : ''}">${c.god}</span><span class="tags">${tags.map(t => `<span class="${t === '马' ? 'ma' : t === '命' ? 'ming' : ''}">${t}</span>`).join('')}</span></div>
      <div class="r mid"><span class="star">${c.stars.map(s => s.slice(1)).join('·')}</span><span class="gan t">${c.tian.join('')}${showCS ? csTag(c.tian[0], n) : ''}</span></div>
      <div class="r"><span class="door ${cls(di[1])}">${c.door}</span><span class="gan">${c.di}${showCS ? csTag(c.di, n) : ''}</span></div>
      <span class="pn">${c.gua}${NUM[n]} · ${c.dir}</span></div>`;
  }).join('');
  if (key) prevBoard[key] = next;
  return html;
}

// ---------- 排盘 ----------
function runPan() {
  const a = parse($('dt').value); if (!a) return;
  const t = new Date(a[0], a[1] - 1, a[2], a[3], a[4]), { d, diff } = solarAdjust(t);
  R = chartAt(t);
  $('solar').textContent = diff ? `真太阳时 ${pad(d.getHours())}:${pad(d.getMinutes())}（校正 ${diff > 0 ? '+' : ''}${Math.round(diff)} 分钟）` : '';
  renderPan();
}
function shift(h) { const a = parse($('dt').value); if (!a) return; $('dt').value = localValue(new Date(a[0], a[1] - 1, a[2], a[3] + h, a[4])); runPan() }
function renderPan() {
  const r = R, P = r.palaces, mg = ming();
  $('board').innerHTML = boardHTML(r, null, 'pan', true);
  const order = [4, 9, 2, 3, 7, 8, 1, 6];
  $('pJie').innerHTML = order.map(n => { const rep = J.palaceReport(r, n); return rep ? palaceCard({ id: 'p' + n, name: `${P[n].god} · ${P[n].door}`, desc: P[n].stars.join('、'), by: `天盘${P[n].tian.join('')}`, rep }, n === sel) : '' }).join('');
  $('pCS').innerHTML = '<tr><th>宫位</th><th>地支</th><th>天盘干</th><th>地盘干</th></tr>' + order.map(n => {
    const ts = P[n].tian.map(g => { const c = Q.palaceCS(g, n); return c ? `${g} ${c.text} <span class="lv ${c.group === '旺' ? '吉' : c.group === '弱' ? '凶' : '平'}">${c.group}</span>` : g }).join('<br>');
    const d = Q.palaceCS(P[n].di, n);
    return `<tr data-p="${n}"><td>${P[n].gua}${NUM[n]}</td><td>${d ? d.items.map(x => x.zhi).join('') : ''}</td><td>${ts}</td><td>${d ? `${P[n].di} ${d.text} <span class="lv ${d.group === '旺' ? '吉' : d.group === '弱' ? '凶' : '平'}">${d.group}</span>` : P[n].di}</td></tr>`;
  }).join('');
  $('pillars').innerHTML = [['年', r.pillars.year], ['月', r.pillars.month], ['日', r.pillars.day], ['时', r.pillars.hour]].map(([k, v]) => `<div><small>${k}柱</small><b>${v}</b></div>`).join('');
  $('ju').textContent = `${r.term}${r.yuan} · ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`;
  const f = t => `${t.m}月${t.d}日 ${pad(t.h)}:${pad(t.mi)}`;
  const kv = [['节气', `${r.term}（${f(r.termStart)} 交）`], ['值符', `${r.zhifu}，落${P[r.zhifuTo].gua}宫`], ['值使', `${r.zhishi}，落${P[r.zhishiTo].gua}宫`], ['日干', `${r.dayGan}，落${P[r.dayPalace].gua}宫`], ['时干', `${r.hourGan}，落${P[r.hourPalace].gua}宫`], ...(mg ? [['年命', `${mg.gan}（${mg.pillar}年生），落${P[r.tianOf(mg.gan)].gua}宫`]] : []), ['旬首', `${r.xun}（遁${r.xunYi}）`], ['旬空', r.kong.join('')], ['驿马', r.ma], ['月令', `${r.monthZhi}月，${r.monthWx}旺`]];
  $('info').innerHTML = kv.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  renderDetail();
  $('pats').innerHTML = r.patterns.length ? r.patterns.map(x => `<div class="card pat" ${x.p ? `data-p="${x.p}" role="button" tabindex="0"` : ''}><b>${x.name}</b><span class="lv ${x.level}">${x.level}</span><p class="note">${x.p ? P[x.p].gua + NUM[x.p] + '宫' : '全局'}</p><p class="small" style="margin-top:4px">${x.text}</p></div>`).join('') : '<p class="mute">本局未检出常见特殊格局。</p>';
  const zp = P[r.xunPalace];
  $('steps').innerHTML = [
    `四柱：${r.pillars.year}年 ${r.pillars.month}月 ${r.pillars.day}日 ${r.pillars.hour}时（年以立春、月以节为界）。`,
    `节气：太阳视黄经 ${r.lon.toFixed(2)}°，处于${r.term}，${r.yang ? '冬至后用阳遁' : '夏至后用阴遁'}。`,
    `三元：日柱符头 ${r.fuTou}，${'子午卯酉'.includes(r.fuTou[1]) ? '上元' : '寅申巳亥'.includes(r.fuTou[1]) ? '中元' : '下元'}，得${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局。`,
    `地盘：${NUM[r.ju]}宫起戊，依戊己庚辛壬癸丁丙乙${r.yang ? '顺' : '逆'}布。`,
    `值符值使：时柱属 ${r.xun} 旬，甲遁于${r.xunYi}，在${zp.gua}宫，值符${r.zhifu}、值使${r.zhishi}。`,
    `天盘：值符随时干${r.hourGan}到${P[r.zhifuTo].gua}宫，八星顺时针同转。`,
    `八门：旬首宫${r.yang ? '顺' : '逆'}数到时干，值使落${NUM[r.zhishiToRaw]}宫${r.zhishiToRaw === 5 ? '（寄坤）' : ''}。`,
    `八神：值符随天盘值符，${r.yang ? '顺' : '逆'}时针排列。`,
    `旬空${r.kong.join('')}，驿马在${r.ma}。`
  ].map(s => `<li>${s}</li>`).join('');
}
function renderDetail() {
  const r = R, c = r.palaces[sel], ps = r.patterns.filter(x => x.p === sel);
  $('detail').innerHTML = `<h3>${c.gua}${NUM[sel]}宫 · ${c.dir}方 · ${c.wx}（${Q.wxState(c.wx, r.monthWx)}）</h3>
  <p><b class="gold">${c.god}</b>　${GOD_INFO[c.god][1]}</p>
  ${c.stars.map(s => `<p><b class="gold">${s}</b>　${STAR_INFO[s][0]}，${Q.wxState(STAR_INFO[s][0], r.monthWx)}，<span class="${STAR_INFO[s][1] === '吉' ? 'good' : STAR_INFO[s][1] === '凶' ? 'bad' : 'midc'}">${STAR_INFO[s][1]}</span>：${STAR_INFO[s][2]}</p>`).join('')}
  <p><b class="${DOOR_INFO[c.door][1] === '吉' ? 'good' : DOOR_INFO[c.door][1] === '凶' ? 'bad' : ''}">${c.door}</b>　宜${DOOR_INFO[c.door][2]}</p>
  <p><b class="gold">天地盘</b>　${c.tian[0]}加${c.di}，${GR[Q.rel(Q.GAN_WX[c.tian[0]], Q.GAN_WX[c.di])]}</p>
  <p><b class="gold">星门</b>　${SR[Q.rel(Q.STAR_WX[c.stars[0]], DOOR_INFO[c.door][0])]}</p>
  <p><b class="gold">十二长生</b>　${[...c.tian.map(g => ['天盘', g]), ['地盘', c.di]].map(([k, g]) => { const cs = Q.palaceCS(g, sel); return cs ? `${k}${g}：${cs.text}（${cs.group}）` : '' }).filter(Boolean).join('；')}</p>
  ${c.tags.length ? `<p class="mute">本宫逢${c.tags.map(t => t === '空' ? '旬空' : '驿马').join('、')}</p>` : ''}
  ${ps.map(x => `<p><span class="lv ${x.level}" style="margin:0 6px 0 0">${x.level}</span>${x.name}：${x.text}</p>`).join('')}`;
}
function panText(r, dts) { r = r || R; dts = dts || $('dt').value.replace('T', ' '); return [`【奇门盘】${dts}  ${r.pillars.year} ${r.pillars.month} ${r.pillars.day} ${r.pillars.hour}`, `${r.term}${r.yuan} ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局  值符${r.zhifu} 值使${r.zhishi}  旬空${r.kong.join('')} 驿马${r.ma}`, ...LAYOUT.filter(n => n !== 5).map(n => { const c = r.palaces[n]; return `${c.gua}${NUM[n]}：${c.god} ${c.stars.join('/')} ${c.door} 天${c.tian.join('')} 地${c.di}${c.tags.length ? ' [' + c.tags.join('') + ']' : ''}` })].join('\n') }

// ---------- 今日 ----------
let nowKey = '';
function renderToday() {
  const n = beijingNow(), r = chartAt(n), P = r.palaces;
  nowKey = r.pillars.hour + r.pillars.day;
  $('nowDate').textContent = `${n.getMonth() + 1}月${n.getDate()}日 周${WK[n.getDay()]} · ${r.pillars.year}年 ${r.pillars.month}月 ${r.pillars.day}日`;
  $('nowShi').textContent = `${r.hourZhi}时`;
  $('nowRange').textContent = `${hourRange(r.hourZhi)} · ${r.term} · ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`;
  const dirs = J.directions(r), good = dirs.filter(x => x.s > 0).slice(0, 2), bad = dirs.filter(x => x.s < 0).slice(-2).reverse();
  const te = r.termEnd, days = Math.max(0, Math.ceil((new Date(te.y, te.m - 1, te.d, te.h, te.mi) - n) / 864e5));
  $('nowInfo').innerHTML = [['宜往', good.map(x => x.dir).join('、') || '无明显吉方'], ['忌往', bad.map(x => x.dir).join('、') || '无'], ['值符', `${r.zhifu}在${P[r.zhifuTo].dir}`], ['节气', `${r.term}，距${r.nextTerm}还有 ${days} 天`]].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  const sc = {}; dirs.forEach(x => sc[x.p] = x);
  $('cmp').innerHTML = LAYOUT.map(p => {
    if (p === 5) { const mg = ming(); return `<div class="cc c"><b>${r.hourZhi}时</b><span>${mg ? '年命在' + P[r.tianOf(mg.gan)].dir : '此刻八方'}</span></div>` }
    const x = sc[p], lv = x.s >= 1.5 ? 'g2' : x.s > 0 ? 'g1' : x.s <= -1.5 ? 'b2' : x.s < 0 ? 'b1' : '';
    return `<div class="cc ${lv}" role="button" tabindex="0" data-p="${p}"><b>${x.dir}</b><span>${x.door}</span><small>${x.god}${x.kong ? ' · 空' : ''}</small></div>`;
  }).join('');
  const hs = J.dayHours(n.getFullYear(), n.getMonth() + 1, n.getDate(), 'general', jopt());
  $('dayLead').textContent = `按${ming() ? '你的年命' : '当日日干'}看整体运势，给今天每个时辰打分。点时辰可看盘面。`;
  $('strip').innerHTML = hs.map(x => `<div class="hr${x.zhi === r.hourZhi ? ' cur' : ''}" role="button" tabindex="0" data-in="${x.r.input.y},${x.r.input.m},${x.r.input.d},${x.r.input.h}"><b>${x.zhi}</b><small>${hourRange(x.zhi).slice(0, 5)}</small><span class="lv ${x.level}">${x.level}</span></div>`).join('');
  $('todayBest').innerHTML = ['career', 'wealth', 'love', 'deal', 'travel', 'exam'].map(t => {
    const tp = J.TOPICS.find(x => x.id === t);
    const best = J.dayHours(n.getFullYear(), n.getMonth() + 1, n.getDate(), t, jopt()).filter((x, i) => i >= 3 && i <= 10).reduce((a, b) => b.score > a.score ? b : a);
    return `<div class="card tb" role="button" tabindex="0" data-in="${best.r.input.y},${best.r.input.m},${best.r.input.d},${best.r.input.h}" data-t="${t}"><p class="note">${tp.name}</p><b>${best.zhi}时</b> <span class="lv ${best.level}">${best.level}</span><p class="small">${hourRange(best.zhi)}</p></div>`;
  }).join('');
  const mg = ming();
  if (mg) { const it = J.interpret(r, 'general', jopt()); $('mingCard').innerHTML = `<p class="eyebrow">你的此刻运势</p><h3>${it.level} · ${it.summary.replace(/^[^。]+。/, '')}</h3><p class="mute small" style="margin-top:8px">年命${mg.gan}（${mg.pillar}年生）此刻在${P[r.tianOf(mg.gan)].dir}方。${it.tips.slice(0, 2).join('；')}。</p>` }
  else $('mingCard').innerHTML = `<p class="eyebrow">个人运势</p><h3>填写出生日期，看你自己的运势</h3><p class="mute small" style="margin:8px 0 14px">今日运势、测事解读都会按你的年命来看。</p><a class="btn" href="#wo">去填写</a>`;
  tickToday();
}
function tickToday() {
  const n = beijingNow(), r = chartAt(n);
  if (r.pillars.hour + r.pillars.day !== nowKey) { renderToday(); return }
  const { d } = solarAdjust(n), end = new Date(d); end.setMinutes(0, 0, 0); end.setHours(end.getHours() + (end.getHours() % 2 === 0 ? 1 : 2));
  const left = Math.max(1, Math.round((end - d) / 60000)), nz = ZHI[(ZHI.indexOf(r.hourZhi) + 1) % 12];
  $('nowLeft').textContent = `距${nz}时还有 ${left >= 60 ? Math.floor(left / 60) + ' 小时 ' : ''}${left % 60} 分钟`;
}

// ---------- 择日 ----------
let zeY = 0, zeM = 0, zeDay = 0;
function runZe() {
  if (!zeY) { const t = beijingNow(); zeY = t.getFullYear(); zeM = t.getMonth() + 1; zeDay = t.getDate() }
  const t = $('zeTopic').value;
  $('mLabel').textContent = `${zeY}年${zeM}月`;
  const cal = J.monthCalendar(zeY, zeM, t, jopt()), first = new Date(zeY, zeM - 1, 1).getDay(), tn = beijingNow();
  const col = s => { const k = Math.min(55, Math.abs(s) * 13); return s >= 0 ? `background:color-mix(in srgb,#8fd1b0 ${k}%,#2a2420);border-color:color-mix(in srgb,#8fd1b0 ${k + 10}%,transparent)` : `background:color-mix(in srgb,#e8907a ${k}%,#2a2420);border-color:color-mix(in srgb,#e8907a ${k + 10}%,transparent)` };
  $('cal').innerHTML = [...WK].map(w => `<div class="wh">${w}</div>`).join('') + '<div></div>'.repeat(first) + cal.map(x => {
    const today = tn.getFullYear() === zeY && tn.getMonth() + 1 === zeM && tn.getDate() === x.d;
    return `<div class="cd${x.d === zeDay ? ' on' : ''}${today ? ' today' : ''}" role="button" tabindex="0" data-d="${x.d}" style="${col(x.best.score)}"><b>${x.d}</b><span>${x.best.zhi}时</span><small>${x.level}</small></div>`
  }).join('');
  renderDay();
}
function renderDay() {
  if (!zeDay) { $('dayTitle').textContent = ''; $('zeList').innerHTML = ''; return }
  const t = $('zeTopic').value, tp = J.TOPICS.find(x => x.id === t);
  const hs = J.dayHours(zeY, zeM, zeDay, t, jopt()), dd = new Date(zeY, zeM - 1, zeDay);
  const top = hs.filter((x, i) => i >= 3 && i <= 10).sort((a, b) => b.score - a.score)[0];
  $('dayTitle').textContent = `${zeM}月${zeDay}日 周${WK[dd.getDay()]} · ${tp.name}`;
  $('zeList').innerHTML = hs.map(x => { const w = Math.min(50, Math.abs(x.score) * 7); return `<div class="tlr${x === top ? ' top' : ''}" role="button" tabindex="0" data-in="${x.r.input.y},${x.r.input.m},${x.r.input.d},${x.r.input.h}"><time>${x.zhi}时 ${hourRange(x.zhi).slice(0, 5)}</time><div class="bar"><i style="${x.score >= 0 ? `left:50%;width:${w}%;background:var(--good)` : `right:50%;width:${w}%;background:var(--bad)`}"></i></div><span class="sc">${x.score > 0 ? '+' : ''}${x.score}</span><span class="lvw"><span class="lv ${x.level}" style="margin:0">${x.level}</span></span></div>` }).join('');
}
// 从择日、今日直接看解读：按事项取一个通用场景
function openTopicAt(topic, t) {
  const map = { career: ['career', 'project'], wealth: ['wealth', 'fortune'], love: ['love', 'future'], deal: ['deal', 'negotiate'], travel: ['travel', 'trip'], exam: ['exam', 'pass'], health: ['health', 'illness'], lawsuit: ['lawsuit', 'win'], lost: ['lost', 'item'], general: ['other', 'any'], thing: ['other', 'any'] };
  const [c, s] = map[topic] || map.thing;
  W.cat = c; W.scen = s; W.focus = 'result'; W.stage = 'think';
  $('qtext').value = topic === 'general' || topic === 'thing' ? `${t.getMonth() + 1}月${t.getDate()}日${ZHI[Math.floor((t.getHours() + 1) / 2) % 12]}时的运势` : '';
  location.hash = 'ce'; showResult(t);
}

// ---------- 分享图 ----------
async function shareImage(mode) {
  try { await document.fonts.ready } catch (e) { }
  const r = R, res = mode === 'res' ? lastRes : null, Wd = 1080, H = res ? 2100 : 1460;
  const c = document.createElement('canvas'); c.width = Wd; c.height = H;
  const g = c.getContext('2d'), SERIF = '"Noto Serif SC","Songti SC",serif', SANS = '"Noto Sans SC","PingFang SC",sans-serif';
  const BG = '#1e1916', CARD = '#2a2420', GOLD = '#d4b47a', GOLD2 = '#ecd6a6', INK = '#f5efe3', MUTE = '#a5afa3', GOOD = '#8fd1b0', BAD = '#e8907a', MID = '#cfc4ab';
  const grd = g.createRadialGradient(Wd / 2, 0, 50, Wd / 2, 0, 900); grd.addColorStop(0, '#3a2f28'); grd.addColorStop(1, BG);
  g.fillStyle = grd; g.fillRect(0, 0, Wd, H);
  let sealImg = null;
  if (window.ZM_SEAL) { sealImg = new Image(); sealImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.ZM_SEAL); try { await sealImg.decode() } catch (e) { sealImg = null } }
  if (sealImg) { g.drawImage(sealImg, Wd / 2 - 150, 52, 96, 96); g.textAlign = 'left'; g.fillStyle = INK; g.font = `900 52px ${SERIF}`; g.fillText('知命', Wd / 2 - 48, 118); g.fillStyle = GOLD; g.font = `700 28px ${SERIF}`; g.fillText('奇门', Wd / 2 + 62, 116) }
  else { g.textAlign = 'center'; g.fillStyle = GOLD; g.font = `500 30px ${SERIF}`; g.fillText('知 命 · 奇 门', Wd / 2, 120) }
  let y = 0;
  const wrap = (t, x, maxW, lh, align) => { g.textAlign = align || 'left'; let line = ''; for (const ch of t) { if (g.measureText(line + ch).width > maxW) { g.fillText(line, x, y); y += lh; line = ch } else line += ch } if (line) { g.fillText(line, x, y); y += lh } };
  let bx = 150, by, cs = 260;
  if (res) {
    const it = res.it, col = it.level.includes('吉') ? GOOD : it.level.includes('凶') ? BAD : MID;
    g.fillStyle = INK; g.font = `700 46px ${SERIF}`; y = 220; wrap(`「${res.q}」`, Wd / 2, 860, 64, 'center');
    const sy = y + 110; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(Wd / 2, sy, 96, 0, Math.PI * 2); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(Wd / 2, sy, 84, 0, Math.PI * 2); g.stroke();
    g.fillStyle = col; g.font = `900 ${it.level.length > 1 ? 64 : 84}px ${SERIF}`; g.textAlign = 'center'; g.fillText(it.level, Wd / 2, sy + (it.level.length > 1 ? 22 : 30));
    g.fillStyle = GOLD2; g.font = `700 50px ${SERIF}`; y = sy + 180; wrap(res.ans, Wd / 2, 880, 66, 'center');
    y += 30; const boxY = y;
    const rows = [['时机', res.when[0]], ['建议', (it.tips[0] || '按部就班推进') + '。'], ['方向', it.topic.id === 'lost' ? `往${r.palaces[it.ys[0].p].dir}方向找` : `宜往${it.best.map(d => d.dir).join('、') || '各方皆可'}`]];
    g.font = `32px ${SANS}`; const lines = rows.reduce((n, [, v]) => n + Math.max(1, Math.ceil(g.measureText(v).width / 680)), 0);
    const boxH = 60 + lines * 44 + rows.length * 26; g.fillStyle = CARD; g.fillRect(110, boxY, Wd - 220, boxH); g.strokeStyle = 'rgba(212,180,122,.25)'; g.strokeRect(110, boxY, Wd - 220, boxH);
    y = boxY + 64;
    [['时机', res.when[0]], ['建议', (it.tips[0] || '按部就班推进') + '。'], ['方向', it.topic.id === 'lost' ? `往${r.palaces[it.ys[0].p].dir}方向找` : `宜往${it.best.map(d => d.dir).join('、') || '各方皆可'}`]].forEach(([k, v]) => { g.fillStyle = GOLD; g.textAlign = 'left'; g.fillText(k, 150, y); g.fillStyle = INK; const yy = y; wrap(v, 250, 680, 44); y = Math.max(y, yy + 44) + 26 });
    by = boxY + boxH + 50; cs = 220; bx = (Wd - cs * 3) / 2;
  } else {
    g.fillStyle = INK; g.font = `700 50px ${SERIF}`; g.fillText(`${r.term}${r.yuan} · ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`, Wd / 2, 230);
    g.fillStyle = MUTE; g.font = `30px ${SANS}`; g.fillText(`${$('dt').value.replace('T', ' ')} · ${r.pillars.year} ${r.pillars.month} ${r.pillars.day} ${r.pillars.hour}`, Wd / 2, 290);
    by = 360;
  }
  const yong = res ? new Set(res.it.ys.map(y => y.p)) : new Set(), k = cs / 300;
  g.fillStyle = 'rgba(212,180,122,.34)'; g.fillRect(bx - 1, by - 1, cs * 3 + 2, cs * 3 + 2);
  LAYOUT.forEach((n, i) => {
    const cx = bx + (i % 3) * cs, cy = by + Math.floor(i / 3) * cs, cc = r.palaces[n];
    g.fillStyle = n === 5 ? '#3a2f28' : CARD; g.fillRect(cx + 1, cy + 1, cs - 2, cs - 2);
    if (n === 5) { g.textAlign = 'center'; g.fillStyle = GOLD; g.font = `700 ${38 * k}px ${SERIF}`; g.fillText(`${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`, cx + cs / 2, cy + cs * .45); g.fillStyle = INK; g.font = `900 ${56 * k}px ${SERIF}`; g.fillText(cc.di, cx + cs / 2, cy + cs * .72); return }
    if (yong.has(n)) { g.strokeStyle = GOLD2; g.lineWidth = 5; g.strokeRect(cx + 5, cy + 5, cs - 10, cs - 10) }
    g.textAlign = 'left'; g.fillStyle = cc.god === '值符' ? GOLD : MUTE; g.font = `700 ${30 * k}px ${SERIF}`; g.fillText(cc.god, cx + 20 * k, cy + 50 * k);
    if (cc.tags.length) { g.textAlign = 'right'; g.fillStyle = GOOD; g.font = `700 ${24 * k}px ${SANS}`; g.fillText(cc.tags.join(' '), cx + cs - 20 * k, cy + 48 * k) }
    g.textAlign = 'left'; g.fillStyle = INK; g.font = `700 ${34 * k}px ${SERIF}`; g.fillText(cc.stars.map(s => s.slice(1)).join('·'), cx + 20 * k, cy + 160 * k);
    g.textAlign = 'right'; g.fillStyle = GOLD2; g.font = `900 ${64 * k}px ${SERIF}`; g.fillText(cc.tian.join(''), cx + cs - 20 * k, cy + 170 * k);
    const dl = DOOR_INFO[cc.door][1]; g.textAlign = 'left'; g.fillStyle = dl === '吉' ? GOOD : dl === '凶' ? BAD : INK; g.font = `700 ${34 * k}px ${SERIF}`; g.fillText(cc.door, cx + 20 * k, cy + 262 * k);
    g.textAlign = 'right'; g.fillStyle = INK; g.font = `900 ${64 * k}px ${SERIF}`; g.fillText(cc.di, cx + cs - 20 * k, cy + 272 * k);
  });
  const FH = Math.min(H, by + cs * 3 + 150), c2 = document.createElement('canvas'); c2.width = Wd; c2.height = FH;
  const g2 = c2.getContext('2d'); g2.drawImage(c, 0, 0);
  g2.strokeStyle = 'rgba(212,180,122,.35)'; g2.lineWidth = 2; g2.strokeRect(36, 36, Wd - 72, FH - 72);
  g2.textAlign = 'center'; g2.fillStyle = MUTE; g2.font = `24px ${SANS}`;
  g2.fillText(`${location.protocol.startsWith('http') && !/claude/.test(location.hostname) ? location.host + ' · ' : ''}仅供传统文化学习与娱乐参考`, Wd / 2, FH - 70);
  $('shareImg').src = c2.toDataURL('image/png'); shareImage.canvas = c2;
  const dlg = $('shareDlg'); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
}
async function shareGo() {
  const c = shareImage.canvas; if (!c) return;
  try {
    const blob = await new Promise(res => c.toBlob(res, 'image/png')), file = new File([blob], 'qimen.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '知命奇门' }); return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'qimen.png'; document.body.appendChild(a); a.click(); a.remove(); toast('若没有开始下载，请长按图片保存');
  } catch (e) { toast('请长按图片保存') }
}

// ---------- 宫位命盘 ----------
const M = { mode: 'birth', sel: 'self', edit: false };
const fmtT = t => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
function birthDate() { const m = /^(\d{4})-(\d+)-(\d+)/.exec(S.birth || ''); if (!m) return null; const t = /^(\d+):(\d+)/.exec(S.birthTime || ''); return new Date(+m[1], m[2] - 1, +m[3], t ? +t[1] : 12, t ? +t[2] : 0) }
function palaceCard(x, on) {
  const P2 = x.rep;
  return `<div class="card pc${on ? ' on' : ''}" id="pc-${x.id}" data-id="${x.id}"><div class="pch"><div><p class="eyebrow">${x.name} · ${x.desc}</p><h3>${P2.gua}${NUM[P2.p]}宫 · ${P2.dir}方</h3><p class="note">以${esc(x.by)}定位</p></div><span class="pseal ${vcls(P2.level)}">${P2.level}</span></div>
    <ul class="layers">${P2.layers.map(l => `<li><span class="lk">${l.name}</span><span class="lw">${l.what}</span><span class="lv ${l.level}">${l.level}</span><p>${l.plain}</p></li>`).join('')}${P2.cs ? `<li><span class="lk">十二长生</span><span class="lw">${P2.cs.gan}在${P2.gua}宫：${P2.cs.text}</span><span class="lv ${P2.cs.group === '旺' ? '吉' : P2.cs.group === '弱' ? '凶' : '平'}">${P2.cs.group}</span><p>${P2.cs.plain}</p></li>` : ''}</ul>
    ${P2.extra.length ? `<div class="pex">${P2.extra.map(e => `<span class="${e.v < 0 ? 'n' : e.v > 0 ? 'p' : ''}" title="${esc(e.t)}">${e.t.split('：')[0]}</span>`).join('')}</div>` : ''}
    <p class="psum">${P2.sum}。</p></div>`;
}
function renderMing() {
  document.querySelectorAll('#mMode [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === M.mode));
  const bd = birthDate();
  if (M.mode === 'birth' && (!bd || M.edit)) { $('mSetup').hidden = false; $('mBody').hidden = true; $('mBirth').value = S.birth || ''; $('mBirthTime').value = S.birthTime || ''; $('mGender').value = S.gender || ''; return }
  $('mSetup').hidden = true; $('mBody').hidden = false;
  const t = M.mode === 'birth' ? bd : (M.at || beijingNow()), r = chartAt(t), list = J.lifePalaces(r, jopt());
  M.r = r; M.t = t; M.list = list;
  if (!list.find(x => x.id === M.sel)) M.sel = list[0].id;
  const cur = list.find(x => x.id === M.sel), mg = ming();
  $('mInfo').innerHTML = M.mode === 'birth'
    ? `出生 ${fmtT(t)}${S.birthTime ? '' : '（未填出生时间，按中午 12 点排；时辰不同，宫位会不同）'} · ${r.pillars.year}年 ${r.pillars.month}月 ${r.pillars.day}日 ${r.pillars.hour}时 · ${r.term} · ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局${mg ? ` · 年命${mg.gan}` : ''}　<a href="#" id="mEdit">修改</a>`
    : `此刻 ${fmtT(t)} · ${r.pillars.hour}时 · ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局。此刻盘看的是眼下这个时辰，各方面的形势。`;
  $('mBoard').innerHTML = boardHTML(r, new Set([cur.rep.p]), 'ming');
  $('mChips').innerHTML = list.map(x => `<button type="button" class="pchip${x.id === M.sel ? ' on' : ''}" data-id="${x.id}"><b>${x.name}</b><span class="lv ${x.rep.level}">${x.rep.level}</span></button>`).join('');
  $('mCards').innerHTML = list.map(x => palaceCard(x, x.id === M.sel)).join('');
  $('mTeach').hidden = !CFG.services.length;
  $('mTeach').innerHTML = `<div class="tav">${tAvatar()}</div><div><p class="eyebrow">深入解读</p><h3>请${esc(tName())}看你的${M.mode === 'birth' ? '本命盘' : '此刻盘'}</h3></div><ul><li>八大宫位逐一讲解，结合你现在的处境给建议</li><li>命盘会自动附上，不用重复描述</li></ul><div class="acts"><button type="button" class="pri" id="mAsk">请老师解读</button></div>`;
}
function mingAttach() {
  const r = M.r, t = M.t, self = M.list.find(x => x.id === 'self');
  return { link: mingLink(), q: M.mode === 'birth' ? '请老师看我的本命盘' : '请老师看此刻盘', level: self ? self.rep.level : '', ans: M.list.map(x => `${x.name}${x.rep.level}`).join('，'), cat: M.mode === 'birth' ? '本命盘' : '此刻盘', dt: fmtT(t), ju: `${r.term}${r.yuan} ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`,
    pan: panText(r, fmtT(t)) + '\n\n【宫位体检】\n' + M.list.map(x => `${x.name}（${x.rep.gua}宫，看${x.by}）：${x.rep.level}，${x.rep.layers.map(l => l.k + l.level).join(' ')}；${x.rep.sum}`).join('\n') };
}

// ---------- 请老师 ----------
function attachFrom(x, r, m) {
  const t = x.t;
  m = m || { cat: W.cat, scen: W.scen, focus: W.focus, stage: W.stage, q: $('qtext').value.trim() };
  return { link: readingLink(t, m), q: x.q, level: x.it.level, ans: x.ans, cat: (CATS.find(c => c.id === W.cat) || {}).name || '', dt: `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())} ${pad(t.getHours())}:${pad(t.getMinutes())}`, ju: `${r.term}${r.yuan} ${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局`, pan: panText(r, `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())} ${pad(t.getHours())}:${pad(t.getMinutes())}`) };
}
function attachFromHist(h) {
  const a = parse(h.dt); if (!a) return null;
  const t = new Date(a[0], a[1] - 1, a[2], a[3], a[4]), r = chartAt(t), c = CATS.find(c => c.id === h.cat), sc = c && c.scens.find(x => x[0] === h.scen);
  if (!sc) return null;
  const it = J.interpret(r, sc[2], jopt());
  return attachFrom({ t, q: h.q, ans: h.ans, it }, r, { cat: h.cat, scen: h.scen, focus: h.focus, stage: h.stage, q: h.q });
}
function renderShi() {
  $('tAvatar').innerHTML = tAvatar();
  $('tName').textContent = tName();
  $('tTitle').textContent = CFG.teacher.title || ''; $('tTitle').hidden = !CFG.teacher.title;
  document.querySelector('.tcard').hidden = false;
  $('tIntro').textContent = CFG.teacher.intro || '老师会结合你的盘面、具体处境和你最关心的问题，给出更细致的分析和可执行的建议。';
  if (!SH.svc && CFG.services[0]) SH.svc = CFG.services[0].id;
  $('svcs').innerHTML = CFG.services.map(v => `<button type="button" class="opt svc" data-svc="${esc(v.id)}" aria-pressed="${SH.svc === v.id}"><span class="tx"><b>${esc(v.name)}</b><span>${esc(v.desc)}</span></span><span class="pr">${esc(v.price)}</span></button>`).join('');
  $('svcNote').textContent = CFG.pricesAreSample ? '以上为示例价格，以老师确认为准。' : (CFG.priceNote || '');
  $('payNote').textContent = CFG.payNote || '';
  const h = hist().slice(0, 3);
  $('shiQ').innerHTML = SH.attach ? `<div class="attach"><div class="row"><div><p class="note">${esc(SH.attach.cat)} · ${esc(SH.attach.dt)} 起局 · ${esc(SH.attach.ju)}</p><b>「${esc(SH.attach.q)}」</b></div><span class="lv ${esc(SH.attach.level)}">${esc(SH.attach.level)}</span></div><p class="gold small" style="margin-top:6px">${esc(SH.attach.ans)}</p><p class="note" style="margin-top:6px">盘面与解读会一起发给老师。</p><button type="button" class="ghost" id="unAttach" style="padding:0;min-height:36px">不附带，改写别的问题</button></div>`
    : `<label class="field">简单写下你想请老师看的事<textarea id="cQ" maxlength="200" placeholder="例：下周三的面试能不能通过？"></textarea></label>
      ${h.length ? `<p class="note" style="margin:12px 0 8px">或附上最近的测事记录：</p><div class="chips">${h.map(x => `<button type="button" class="chip" data-hid="${esc(x.id)}">${esc(x.q.length > 14 ? x.q.slice(0, 14) + '…' : x.q)}</button>`).join('')}</div>` : `<p class="note" style="margin-top:8px">也可以先去“测事”，看完结果后点“请老师详细解读”，盘面会自动附上。</p>`}`;
  if ($('cQ')) $('cQ').addEventListener('input', checkShi);
  const me = store.get('contact', {}); if (me.name && !$('cName').value) { $('cName').value = me.name; $('cWay').value = me.way || 'WhatsApp'; $('cId').value = me.id || '' }
  $('shiForm').hidden = false; $('shiDone').hidden = true;
  checkShi();
}
function checkShi() { $('cGo').disabled = !(SH.svc && $('cName').value.trim() && $('cId').value.trim() && $('cOk').checked && (SH.attach || ($('cQ') && $('cQ').value.trim()))) }
function ticketText() {
  const v = CFG.services.find(x => x.id === SH.svc) || {}, a = SH.attach;
  return [`【奇门咨询单】`, `服务：${v.name}（${v.price}）`, `称呼：${$('cName').value.trim()}`, `联系方式：${$('cWay').value} ${$('cId').value.trim()}`, `方便时间：${$('cTime').value}`, '',
    a ? `问题：「${a.q}」` : `问题：${$('cQ').value.trim()}`,
    ...(a ? [`程序初步解读：${a.level} · ${a.ans}`, `起局：${a.dt} · ${a.ju}`, ...(a.link ? ['', `点开查看完整盘面：`, a.link] : []), '', a.pan] : []),
    ...($('cMore').value.trim() ? ['', `补充：${$('cMore').value.trim()}`] : [])].join('\n');
}
function submitShi() {
  const text = ticketText(), v = CFG.services.find(x => x.id === SH.svc) || {}, C = CFG.contact || {};
  store.set('contact', { name: $('cName').value.trim(), way: $('cWay').value, id: $('cId').value.trim() });
  const list = store.get('consults', []);
  list.unshift({ id: Date.now().toString(36), at: localValue(beijingNow()), svc: v.name, price: v.price, q: SH.attach ? SH.attach.q : $('cQ').value.trim(), level: SH.attach ? SH.attach.level : '', text });
  store.set('consults', list.slice(0, 100));
  const wa = (C.whatsapp || '').replace(/\D/g, ''), any = wa || C.wechat || C.email;
  $('shiDone').innerHTML = `<div class="done"><div class="ok">✓</div><h2>咨询单已生成</h2><p class="mute">最后一步：把咨询单发给${esc(tName())}。老师确认时间后会联系你。</p>
    <div class="acts" style="margin:18px 0">
      ${wa ? `<a class="btn pri" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">通过 WhatsApp 发送</a>` : ''}
      <button type="button" id="cCopy"${wa ? '' : ' class="pri"'}>复制咨询单${C.wechat ? '（发微信）' : ''}</button>
      ${C.wechat ? `<button type="button" id="cWx">复制老师微信号</button>` : ''}
      ${C.email ? `<a class="btn" href="mailto:${esc(C.email)}?subject=${encodeURIComponent('奇门咨询：' + v.name)}&body=${encodeURIComponent(text)}">发邮件</a>` : ''}
    </div>
    ${C.wechat ? `<p class="small">老师微信：<b class="gold">${esc(C.wechat)}</b>　加好友后粘贴咨询单即可。</p>` : ''}
    ${C.email ? `<p class="small">老师邮箱：${esc(C.email)}</p>` : ''}
    ${any ? '' : '<p class="warn">老师的联系方式还没有设置（在 config.js 中填写 WhatsApp、微信或邮箱）。现在可以先复制咨询单。</p>'}
    <p class="note" style="margin:16px 0 8px">咨询单内容</p><div class="ticket">${esc(text)}</div>
    <p class="note" style="margin-top:10px">${esc(CFG.payNote || '')}</p>
    <div class="acts" style="margin-top:16px"><a class="btn" href="#ce" id="cHome">回到测事</a><a class="btn ghost" href="#wo">查看我的咨询</a></div></div>`;
  $('shiForm').hidden = true; $('shiDone').hidden = false; document.querySelector('.tcard').hidden = true; scrollTo({ top: 0 });
  SH.lastText = text;
}
function renderConsults() {
  const list = store.get('consults', []);
  $('consults').innerHTML = list.length ? list.map(x => `<div class="card hi" data-cid="${esc(x.id)}"><div class="row"><div><p class="note">${esc(x.svc)} · ${esc(x.price)} · ${esc(x.at.replace('T', ' '))}</p><h3>${esc(x.q)}</h3></div>${x.level ? `<span class="lv ${esc(x.level)}">${esc(x.level)}</span>` : ''}</div><div class="acts"><button type="button" data-a="copy">复制咨询单</button><button type="button" class="ghost" data-a="del">删除</button></div></div>`).join('') : '<div class="empty">还没有咨询。<br>在测事结果页点“请老师详细解读”即可预约。</div>';
}

// ---------- 记录 ----------
const hist = () => store.get('hist2', []);
function renderHist() {
  const h = hist();
  $('hist').innerHTML = h.length ? h.map(x => `<div class="card hi" data-id="${esc(x.id)}"><div class="row"><div><p class="note">${esc(x.catName)} · ${esc(x.dt.replace('T', ' '))}</p><h3>${esc(x.q)}</h3></div><span class="lv ${esc(x.level)}">${esc(x.level)}</span></div><p class="gold small">${esc(x.ans)}</p>
    <label class="field">实际结果<textarea data-a="out" rows="2" placeholder="事后写下实际发生了什么">${esc(x.outcome || '')}</textarea></label>
    <div class="acts"><button type="button" data-a="open">重新查看</button><button type="button" class="ghost" data-a="del">删除</button></div></div>`).join('') : '<div class="empty">还没有记录。<br>去“测事”问一件事，看完点“保存记录”。</div>';
}

// ---------- 设置与学习 ----------
function renderMe() {
  const row = (k, a) => `<tr><td>${k}</td>${a.map(v => `<td>${v}</td>`).join('')}</tr>`, cc = v => `<span class="${v === '吉' ? 'good' : v === '凶' ? 'bad' : 'midc'}">${v}</span>`;
  $('tStar').innerHTML = '<tr><th>星</th><th>五行</th><th>性</th><th>取象</th></tr>' + Object.entries(STAR_INFO).map(([k, v]) => row(k, [v[0], cc(v[1]), v[2]])).join('');
  $('tDoor').innerHTML = '<tr><th>门</th><th>五行</th><th>性</th><th>宜</th></tr>' + Object.entries(DOOR_INFO).map(([k, v]) => row(k, [v[0], cc(v[1]), v[2]])).join('');
  $('tCS').innerHTML = '<tr><th>阶段</th><th>气势</th><th>含义</th></tr>' + Q.CS.map(k => row(k, [cc(Q.CS_GROUP[k] === '旺' ? '吉' : Q.CS_GROUP[k] === '弱' ? '凶' : '平').replace(/>.<\//, '>' + Q.CS_GROUP[k] + '</'), Q.CS_PLAIN[k]])).join('');
  $('tGod').innerHTML = '<tr><th>神</th><th>性</th><th>取象</th></tr>' + Object.entries(GOD_INFO).map(([k, v]) => row(k, [cc(v[0]), v[1]])).join('');
  $('sCity').innerHTML = CITIES.map(([v, n]) => `<option value="${v}"${v === S.city ? ' selected' : ''}>${n}</option>`).join('');
  $('sLevel').value = S.level || 'new'; $('sBirth').value = S.birth || ''; $('sBirthTime').value = S.birthTime || ''; $('sGender').value = S.gender || ''; $('sZi').value = S.zi; $('sLon').value = S.lon; $('sLon').disabled = S.city !== 'custom';
  const mg = ming();
  $('mingNote').textContent = mg ? `你的年命：${mg.pillar}年生，以${mg.gan}代表你本人。` : '未填写出生日期时，以起局当日的日干代表你本人。1–2 月初出生的人，年命按立春划分，程序会自动处理。';
}
function zeOptions() { $('zeTopic').innerHTML = J.TOPICS.map(t => `<option value="${t.id}">${t.name}</option>`).join('') }

// ---------- 路由 ----------
const VIEWS = ['ce', 'jin', 'ming', 'ze', 'pan', 'shi', 'wo'];
function route() {
  let v = location.hash.slice(1);
  if (v === 'jie') v = 'ce'; if (v === 'ji' || v === 'xue') v = 'wo';
  if (!VIEWS.includes(v)) v = 'ce';
  VIEWS.forEach(x => $('v-' + x).classList.toggle('on', x === v));
  document.querySelectorAll('.dnav a,.tabbar a').forEach(a => { a.classList.toggle('on', a.dataset.v === v); if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') });
  if (v === 'jin') renderToday();
  if (v === 'ze' && !$('cal').innerHTML) runZe();
  if (v === 'wo') { renderHist(); renderConsults(); renderMe() }
  if (v === 'shi') renderShi();
  if (v === 'ming') renderMing();
}

// ---------- 事件 ----------
const act = (id, fn) => { const h = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.type === 'keydown') e.preventDefault(); fn(e) }; $(id).addEventListener('click', h); $(id).addEventListener('keydown', h) };
const inTime = el => { const [y, m, d, h] = el.dataset.in.split(',').map(Number); return new Date(y, m - 1, d, h, 0) };
let askedLevel = false;
$('start').addEventListener('click', () => showStep(S.level ? 2 : 1));
$('back').addEventListener('click', () => { const s = W.step; showStep(s === 6 ? 5 : s === 2 ? (askedLevel ? 1 : 0) : s - 1) });
act('levels', e => { const b = e.target.closest('[data-lv]'); if (!b) return; S.level = b.dataset.lv; saveS(); askedLevel = true; renderLevels(); setTimeout(() => showStep(2), 180) });
act('cats', e => { const b = e.target.closest('[data-c]'); if (!b) return; if (W.cat !== b.dataset.c) { W.cat = b.dataset.c; W.scen = W.cat === 'other' ? 'any' : null; $('qtext').value = '' } renderScens(); showStep(3) });
act('scens', e => { const b = e.target.closest('[data-sc]'); if (!b) return; W.scen = b.dataset.sc; renderScens(); if (W.cat === 'other') $('qtext').focus() });
$('qtext').addEventListener('input', checkS3);
$('toS4').addEventListener('click', () => { renderS4(); showStep(4) });
act('focus', e => { const b = e.target.closest('[data-v]'); if (!b) return; W.focus = b.dataset.v; chipRow('focus', FOCUS, 'focus') });
act('stage', e => { const b = e.target.closest('[data-v]'); if (!b) return; W.stage = b.dataset.v; chipRow('stage', STAGE, 'stage') });
act('gender', e => { const b = e.target.closest('[data-g]'); if (!b) return; S.gender = b.dataset.g; saveS(); $('gender').querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)) });
$('wBirth').addEventListener('change', e => { S.birth = e.target.value; saveS() });
$('wBirthTime').addEventListener('change', e => { S.birthTime = e.target.value; saveS() });
$('toS5').addEventListener('click', () => { $('ritualQ').textContent = `「${question()}」`; $('castAt').value = localValue(beijingNow()); showStep(5) });
$('cast').addEventListener('click', () => cast(beijingNow()));
$('castAtGo').addEventListener('click', () => { const a = parse($('castAt').value); if (a) cast(new Date(a[0], a[1] - 1, a[2], a[3], a[4])) });
$('res').addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'rSave' && lastRes) {
    const h = hist(), x = lastRes, c = CATS.find(c => c.id === W.cat);
    h.unshift({ id: Date.now().toString(36), dt: localValue(x.t), cat: W.cat, scen: W.scen, catName: c.name, q: x.q, level: x.it.level, score: x.it.score, ans: x.ans, focus: W.focus, stage: W.stage, outcome: '' });
    store.set('hist2', h.slice(0, 300)); toast('已保存到“我的”'); e.target.disabled = true; e.target.textContent = '已保存';
  }
  if (id === 'rShare') shareImage('res');
  if (id === 'rLink' && lastRes) copy(`「${lastRes.q}」盘面：${readingLink(lastRes.t, { cat: W.cat, scen: W.scen, focus: W.focus, stage: W.stage, q: $('qtext').value.trim() })}`);
  if (id === 'rTeach' && lastRes) { SH.attach = attachFrom(lastRes, R); location.hash = 'shi' }
  if (id === 'rZe' && lastRes) { $('zeTopic').value = lastRes.it.topic.id === 'thing' ? 'general' : lastRes.it.topic.id; $('cal').innerHTML = ''; location.hash = 'ze' }
  if (id === 'rAgain') { W.scen = null; W.cat = null; $('qtext').value = ''; showStep(2) }
  const cell = e.target.closest('#resBoard [data-p]'); if (cell) { sel = +cell.dataset.p; renderPan(); location.hash = 'pan' }
});
$('f').addEventListener('submit', e => { e.preventDefault(); runPan() });
$('now').addEventListener('click', () => { $('dt').value = localValue(beijingNow()); runPan() });
$('prev').addEventListener('click', () => shift(-2));
$('next').addEventListener('click', () => shift(2));
const pick = e => { const el = e.target.closest('[data-p]'); if (!el) return; sel = +el.dataset.p; renderPan(); $('board').scrollIntoView({ behavior: 'smooth', block: 'center' }) };
act('board', pick); act('pats', pick); act('pCS', pick);
$('pJie').addEventListener('click', e => { const el = e.target.closest('[data-id]'); if (!el) return; sel = +el.dataset.id.slice(1); renderPan(); $('board').scrollIntoView({ behavior: 'smooth', block: 'center' }) });
$('copyPan').addEventListener('click', () => { const a = parse($('dt').value); copy(panText() + (a ? `\n\n点开查看：${siteBase()}?${setParams(new URLSearchParams({ v: 'p', dt: $('dt').value }))}` : '')) });
$('sharePan').addEventListener('click', () => shareImage('pan'));
$('shareGo').addEventListener('click', shareGo);
$('shareClose').addEventListener('click', () => { const d = $('shareDlg'); if (d.close) d.close(); else d.removeAttribute('open') });
act('strip', e => { const el = e.target.closest('[data-in]'); if (!el) return; $('dt').value = localValue(inTime(el)); runPan(); location.hash = 'pan' });
act('todayBest', e => { const el = e.target.closest('[data-in]'); if (el) openTopicAt(el.dataset.t, inTime(el)) });
act('cmp', e => { const el = e.target.closest('[data-p]'); if (!el) return; sel = +el.dataset.p; $('dt').value = localValue(beijingNow()); runPan(); location.hash = 'pan' });
$('nowOpen').addEventListener('click', () => { $('dt').value = localValue(beijingNow()); runPan(); location.hash = 'pan' });
$('nowAsk').addEventListener('click', () => { setTimeout(() => showStep(S.level ? 2 : 1), 0) });
act('cal', e => { const el = e.target.closest('[data-d]'); if (!el) return; zeDay = +el.dataset.d; document.querySelectorAll('#cal .cd').forEach(x => x.classList.toggle('on', x === el)); renderDay(); $('dayTitle').scrollIntoView({ behavior: 'smooth', block: 'start' }) });
act('zeList', e => { const el = e.target.closest('[data-in]'); if (el) openTopicAt($('zeTopic').value, inTime(el)) });
$('zeTopic').addEventListener('change', runZe);
$('mPrev').addEventListener('click', () => { zeM--; if (zeM < 1) { zeM = 12; zeY-- } zeDay = 0; runZe() });
$('mNext').addEventListener('click', () => { zeM++; if (zeM > 12) { zeM = 1; zeY++ } zeDay = 0; runZe() });
$('hist').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const id = b.closest('.hi').dataset.id, h = hist(), x = h.find(i => i.id === id); if (!x) return;
  if (b.dataset.a === 'del') { if (b.dataset.sure) { store.set('hist2', h.filter(i => i.id !== id)); renderHist(); toast('已删除') } else { b.dataset.sure = '1'; b.textContent = '再点一次确认删除'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '删除' } }, 3000) } }
  if (b.dataset.a === 'open') { W.cat = x.cat; W.scen = x.scen; W.focus = x.focus || 'result'; W.stage = x.stage || 'think'; $('qtext').value = x.q; const a = parse(x.dt); location.hash = 'ce'; showResult(new Date(a[0], a[1] - 1, a[2], a[3], a[4])) }
});
$('hist').addEventListener('change', e => { if (e.target.dataset.a !== 'out') return; const id = e.target.closest('.hi').dataset.id, h = hist(), x = h.find(i => i.id === id); if (x) { x.outcome = e.target.value; store.set('hist2', h); toast('已保存') } });
const setChange = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.value); saveS(); renderMe(); $('cal').innerHTML = ''; runPan() });
setChange('sLevel', v => S.level = v);
setChange('sBirth', v => S.birth = v);
setChange('sBirthTime', v => S.birthTime = v);
setChange('sGender', v => S.gender = v);
setChange('sZi', v => S.zi = v);
setChange('sCity', v => { S.city = v; if (v !== 'custom' && v !== 'off') S.lon = +v });
setChange('sLon', v => S.lon = +v || 120);
act('svcs', e => { const b = e.target.closest('[data-svc]'); if (!b) return; SH.svc = b.dataset.svc; $('svcs').querySelectorAll('[data-svc]').forEach(x => x.setAttribute('aria-pressed', x === b)); checkShi() });
$('shiQ').addEventListener('click', e => {
  if (e.target.id === 'unAttach') { SH.attach = null; renderShi(); return }
  const b = e.target.closest('[data-hid]'); if (!b) return;
  const h = hist().find(x => x.id === b.dataset.hid); const a = h && attachFromHist(h); if (a) { SH.attach = a; renderShi() }
});
['cName', 'cId'].forEach(id => $(id).addEventListener('input', checkShi));
$('cOk').addEventListener('change', checkShi);
$('cGo').addEventListener('click', submitShi);
$('shiDone').addEventListener('click', e => {
  if (e.target.id === 'cCopy') copy(SH.lastText || '');
  if (e.target.id === 'cWx') copy(CFG.contact.wechat || '');
});
$('consults').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const id = b.closest('[data-cid]').dataset.cid, list = store.get('consults', []), x = list.find(i => i.id === id); if (!x) return;
  if (b.dataset.a === 'copy') copy(x.text);
  if (b.dataset.a === 'del') { if (b.dataset.sure) { store.set('consults', list.filter(i => i.id !== id)); renderConsults() } else { b.dataset.sure = '1'; b.textContent = '再点一次确认删除' } }
});
act('mMode', e => { const b = e.target.closest('[data-m]'); if (!b) return; M.mode = b.dataset.m; M.edit = false; M.at = null; renderMing() });
$('mSave').addEventListener('click', () => { if (!$('mBirth').value) { toast('请先填写出生日期'); return } S.birth = $('mBirth').value; S.birthTime = $('mBirthTime').value; S.gender = $('mGender').value; saveS(); M.edit = false; renderMing() });
const mPick = e => { const el = e.target.closest('[data-id]'); if (!el) return; M.sel = el.dataset.id; renderMing(); if (el.closest('#mChips')) $('pc-' + M.sel).scrollIntoView({ behavior: 'smooth', block: 'start' }) };
act('mChips', mPick); $('mCards').addEventListener('click', mPick);
$('mBody').addEventListener('click', e => {
  if (e.target.id === 'mEdit') { e.preventDefault(); M.edit = true; renderMing() }
  if (e.target.id === 'mAsk') { SH.attach = mingAttach(); location.hash = 'shi' }
});
window.addEventListener('hashchange', route);
setInterval(() => { if ($('v-jin').classList.contains('on')) tickToday() }, 30000);

// ---------- 启动 ----------
$('heroArt').innerHTML = compassSVG('hc');
$('ritualArt').innerHTML = compassSVG('rc');
renderLevels(); renderCats(); zeOptions();
const SP = new URLSearchParams(location.search), SV = SP.get('v');
if (SV) {
  SHARED = true;
  S.birth = SP.get('b') || ''; S.birthTime = SP.get('bt') || ''; S.gender = SP.get('g') || ''; S.zi = SP.get('zi') || 'late'; S.city = SP.get('city') || 'off'; S.lon = +SP.get('lon') || 120;
}
$('dt').value = localValue(beijingNow()); runPan();
route();
if (SV) {
  const a = parse(SP.get('dt')), t = a ? new Date(a[0], a[1] - 1, a[2], a[3], a[4]) : null;
  if (SV === 'r' && t) { W.cat = SP.get('c'); W.scen = SP.get('s'); W.focus = SP.get('f') || 'result'; W.stage = SP.get('st') || 'think'; $('qtext').value = SP.get('q') || ''; if (scenOf()) { location.hash = 'ce'; showResult(t) } }
  else if (SV === 'm') { M.mode = SP.get('mode') === 'now' ? 'now' : 'birth'; M.at = t; location.hash = 'ming' }
  else if (SV === 'p' && t) { $('dt').value = localValue(t); runPan(); location.hash = 'pan' }
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
