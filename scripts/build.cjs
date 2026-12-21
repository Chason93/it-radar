// index.html + src/events.css + src/events.js + data/events.json 을 dist/index.html 한 파일로 합친다.
// 사용: node scripts/build.cjs  (Node만 있으면 됨, 의존성 없음)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const LINK = '<link rel="stylesheet" href="src/events.css">';
const SCRIPT = '<script src="src/events.js"></script>';
let html = read('index.html');
const css = read('src/events.css').replace(/\n$/, '');
const js = read('src/events.js');
for (const [tag, name] of [[LINK, 'events.css 링크'], [SCRIPT, 'events.js 스크립트']]) {
  if (html.split(tag).length !== 2) throw new Error(`index.html에 ${name} 태그가 정확히 한 번 있어야 합니다: ${tag}`);
}
if (js.includes('</script')) throw new Error('events.js에 </script 문자열이 있으면 한 파일로 합칠 수 없습니다');
// 행사 데이터는 바깥 사이트에서 모은 글이라 < 와 줄 구분 문자를 이스케이프해 </script로 페이지가 깨지지 않게 한다.
const events = JSON.parse(read('data/events.json'));
const json = JSON.stringify(events).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
html = html
  .replace(LINK, () => `<style>\n${css}</style>`)
  .replace(SCRIPT, () => `<script>\n{\nconst EVENTS_DATA=${json};\n${js}}\n</script>`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), html);
console.log(`dist/index.html 생성 (${Buffer.byteLength(html)} bytes, 항목 ${events.items.length}건)`);
