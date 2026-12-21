// IT 행사 추천 리스트. 빌드하면 EVENTS_DATA가 이 스크립트 앞에 들어가고, 로컬에서는 data/events.json을 불러온다.
// 데이터는 탐지기가 바깥 사이트에서 모은 것이라 화면에 넣을 때 textContent만 쓰고, 링크는 http(s)만 건다.
const GRADES=['S','A','B','C'],RANK={S:0,A:1,B:2,C:3};
const KIND={hackathon:'해커톤',event:'개발 행사',bounty:'바운티'};
const $=id=>document.getElementById(id);
const state={grades:new Set(GRADES),solo:false,hidePast:true,kind:'',src:'',sort:'deadline'};
let DATA=null;

function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=String(txt);return e}
function safeUrl(u){try{const x=new URL(u);return(x.protocol==='https:'||x.protocol==='http:')?x.href:null}catch(e){return null}}
function todayKST(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})}
function dayDiff(d){if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(d))return null;const[a,b]=[d,todayKST()].map(s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)));return Math.round((a-b)/864e5)}
function fmtTime(iso){const t=new Date(iso);if(isNaN(t))return null;return t.toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+' (KST)'}

function showUpdated(){
  const u=$('upd'),t=new Date(DATA.updated_at);
  if(isNaN(t)){u.textContent='갱신 시각 없음';return}
  const h=(Date.now()-t)/36e5;
  u.textContent='마지막 갱신 '+fmtTime(DATA.updated_at)+(h>=1?' · '+Math.floor(h)+'시간 전':h>=1/60?' · '+Math.floor(h*60)+'분 전':' · 방금');
  if(h>12&&!DATA.sample){u.classList.add('stale');u.textContent+=' · 갱신이 12시간 넘게 멈춰 있음'}
}

function buildFilters(){
  const g=$('grades');
  GRADES.forEach(x=>{const b=el('button','g'+x,x);b.type='button';b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',x+'등급 보기');
    b.onclick=()=>{state.grades.has(x)?state.grades.delete(x):state.grades.add(x);b.setAttribute('aria-pressed',String(state.grades.has(x)));b.classList.toggle('g'+x,state.grades.has(x));render()};g.append(b)});
  const srcs=[...new Set(DATA.items.map(i=>i.source).filter(Boolean))].sort();
  srcs.forEach(s=>{const o=el('option',null,s);o.value=s;$('src').append(o)});
  $('solo').onchange=e=>{state.solo=e.target.checked;render()};
  $('hidePast').onchange=e=>{state.hidePast=e.target.checked;render()};
  $('kind').onchange=e=>{state.kind=e.target.value;render()};
  $('src').onchange=e=>{state.src=e.target.value;render()};
  $('sort').onchange=e=>{state.sort=e.target.value;render()};
}

function cmpDeadline(a,b){const x=a.deadline||'9999-99-99',y=b.deadline||'9999-99-99';return x<y?-1:x>y?1:0}
function cmpGrade(a,b){return(RANK[a.grade]??9)-(RANK[b.grade]??9)}

function row(i){
  const tr=el('tr'),dd=dayDiff(i.deadline);if(dd!==null&&dd<0)tr.className='past';
  const td=(label,cls)=>{const c=el('td',cls);c.dataset.label=label;tr.append(c);return c};
  td('등급').append(el('span','g g'+(RANK[i.grade]!==undefined?i.grade:'C'),i.grade||'-'));
  const t=td('행사','t'),url=safeUrl(i.url);
  if(url){const a=el('a',null,i.title||'(제목 없음)');a.href=url;a.target='_blank';a.rel='noopener noreferrer';t.append(a)}else t.append(el('b',null,i.title||'(제목 없음)'));
  t.append(el('small',null,KIND[i.kind]||i.kind||''));
  const p=i.participation||'확인 필요';
  td('참가').append(el('span','p '+(p==='개인 가능'?'solo':p==='팀 필수'?'team':p==='확인 필요'?'unk':''),p));
  const d=td('마감');
  if(i.deadline){d.append(el('span',null,i.deadline));d.append(el('span','dd'+(dd!==null&&dd>=0&&dd<=7?' soon':''),dd===null?'':dd<0?'마감됨':dd===0?'오늘 마감':'D-'+dd))}else d.append(el('span',null,'상시·미정'));
  td('장소',null).textContent=i.location||'-';
  td('상금',null).textContent=i.prize||'-';
  td('출처',null).textContent=i.source||'-';
  return tr;
}

function render(){
  let xs=DATA.items.filter(i=>state.grades.has(i.grade)&&(!state.solo||i.participation==='개인 가능')&&(!state.kind||i.kind===state.kind)&&(!state.src||i.source===state.src));
  if(state.hidePast)xs=xs.filter(i=>{const d=dayDiff(i.deadline);return d===null||d>=0});
  xs.sort(state.sort==='grade'?(a,b)=>cmpGrade(a,b)||cmpDeadline(a,b):(a,b)=>cmpDeadline(a,b)||cmpGrade(a,b));
  const tb=document.querySelector('#list tbody');tb.replaceChildren(...xs.map(row));
  $('count').textContent=xs.length+'건 표시 · 전체 '+DATA.items.length+'건';
  $('empty').hidden=xs.length>0;$('list').hidden=xs.length===0;
}

function start(d){
  if(!d||!Array.isArray(d.items)){$('upd').textContent='목록을 불러오지 못했습니다';return}
  DATA=d;
  if(d.sample){const n=$('note');n.textContent='지금 보이는 항목은 형식 확인용 예시입니다. 탐지기가 연결되면 6시간마다 실제 목록으로 바뀝니다.';n.hidden=false}
  showUpdated();buildFilters();render();
}

if(typeof EVENTS_DATA!=='undefined')start(EVENTS_DATA);
else fetch('data/events.json',{cache:'no-store'}).then(r=>r.json()).then(start).catch(()=>start(null));
