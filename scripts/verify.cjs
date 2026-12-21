// data/events.json 형식과 빌드 결과를 검사한다. 먼저 node scripts/build.cjs 를 실행할 것.
// 형식이 틀리면 실패하고, 그러면 배포도 멈춘다.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist', 'index.html');
assert.ok(fs.existsSync(dist), 'dist/index.html이 없습니다. node scripts/build.cjs 먼저 실행하세요.');

const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'events.json'), 'utf8'));
const isTime = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?([+-]\d{2}:\d{2}|Z)$/.test(v) && !isNaN(Date.parse(v));
const KEYS = ['id', 'title', 'source', 'kind', 'grade', 'participation', 'deadline', 'location', 'prize', 'url', 'first_seen'];
const ENUMS = {
  kind: ['hackathon', 'event', 'bounty'],
  grade: ['S', 'A', 'B', 'C'],
  participation: ['개인 가능', '팀 필수', '팀 권장', '확인 필요'],
};
assert.ok(isTime(data.updated_at), 'updated_at이 시간대 붙은 ISO 시각이 아닙니다');
assert.ok(Array.isArray(data.items), 'items가 배열이 아닙니다');
const ids = new Set();
data.items.forEach((it, i) => {
  const at = `items[${i}]`;
  for (const k of Object.keys(it)) assert.ok(KEYS.includes(k), `${at}: 모르는 키 ${k}`);
  for (const k of ['id', 'title', 'source', 'location']) assert.ok(typeof it[k] === 'string' && it[k].trim(), `${at}: ${k}가 비었습니다`);
  assert.ok(!ids.has(it.id), `${at}: id가 중복됩니다 (${it.id})`); ids.add(it.id);
  for (const [k, vals] of Object.entries(ENUMS)) assert.ok(vals.includes(it[k]), `${at}: ${k} 값이 허용 목록에 없습니다 (${it[k]})`);
  assert.ok(it.deadline === null || (typeof it.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.deadline)), `${at}: deadline은 YYYY-MM-DD 또는 null`);
  assert.ok(it.prize === null || typeof it.prize === 'string', `${at}: prize는 문자열 또는 null`);
  assert.ok(typeof it.url === 'string' && /^https?:\/\//.test(it.url), `${at}: url은 http(s) 주소여야 합니다`);
  assert.ok(isTime(it.first_seen), `${at}: first_seen이 시간대 붙은 ISO 시각이 아닙니다`);
});

// 페이지 코드에 비밀번호·키·서버 주소·개인 경로가 없는지 (바깥에서 모은 행사 데이터 줄은 빼고 본다)
const html = fs.readFileSync(dist, 'utf8');
assert.ok(html.includes('const EVENTS_DATA='), 'dist/index.html에 행사 데이터가 들어가지 않았습니다');
const code = html.replace(/const EVENTS_DATA=[^\n]*\n/, '');
const banned = [
  [/(password|passwd|pwd|api[_-]?key|secret|token)\s*[:=]\s*['"][^'"]+/i, '비밀번호/키로 보이는 값'],
  [/\b\d{1,3}(\.\d{1,3}){3}(:\d+)?\b/, 'IP 주소'],
  [/[A-Za-z]:\\Users\\|\/Users\/[^/\s'"]+|\/home\/[^/\s'"]+/, '개인 경로'],
  [/sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}/, 'API 키 형식'],
  [/\d{8,10}:[A-Za-z0-9_-]{30,}|api\.telegram\.org|discord(app)?\.com\/api\/webhooks/i, '텔레그램·웹훅 정보'],
];
for (const [re, what] of banned) {
  const m = code.match(re);
  assert.ok(!m, `dist/index.html에 ${what}가 있습니다: ${m && m[0].slice(0, 40)}`);
}
const raw = fs.readFileSync(path.join(root, 'data', 'events.json'), 'utf8');
assert.ok(!/\d{8,10}:[A-Za-z0-9_-]{30,}|api\.telegram\.org|discord(app)?\.com\/api\/webhooks/i.test(raw), 'events.json에 텔레그램·웹훅 정보가 있습니다');
console.log(`events.json OK (항목 ${data.items.length}건${data.sample ? ', 예시 데이터' : ''})`);
