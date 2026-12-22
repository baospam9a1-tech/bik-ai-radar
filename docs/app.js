'use strict';
const REPO='https://github.com/baospam9a1-tech/bik-ai-radar';
const $=(s,r=document)=>r.querySelector(s),main=$('#main'),nav=$('#nav');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'')?esc(u):'';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('radar.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('radar.'+k,JSON.stringify(v))}catch{toast('Trình duyệt không cho lưu dữ liệu')}}};
const FIELDS={models:'Model',video:'Video',image:'Hình ảnh',gamedev:'Làm game',coding:'Lập trình',agents:'Agent',audio:'Âm thanh'};
const CAT={'New Model':'Model mới','New Feature':'Tính năng mới','Product Update':'Cập nhật','Research':'Nghiên cứu','Tutorial':'Hướng dẫn','Workflow':'Quy trình','Creator Showcase':'Sản phẩm thực tế','Benchmark':'Đo điểm','Open-source Release':'Mã nguồn mở','Pricing Update':'Giá'};
const LAB={'Official':['Nguồn chính thức','good'],'Independently Verified':['Đã kiểm độc lập','good'],'Public Release':['Dùng được ngay','good'],'Restricted Access':['Chỉ đối tác','bad'],'Marketing Claim':['Lời quảng bá','warm'],'Creator Demonstration':['Demo của creator','warm'],'Rumor':['Tin đồn','bad'],'Experimental':['Thử nghiệm','warm']};
const TIER={official:['Nguồn chính thức','good'],press:['Báo chí',''],creator:['Creator',''],community:['Cộng đồng','']};
const PAY={free:'Miễn phí',paid:'Trả phí',restricted:'Chưa mở'};
let D={},saved=store.get('saved',{}),off=store.get('off',[]),mine=store.get('links',[]);
const tag=(t,c='')=>`<span class="tag ${c}">${esc(t)}</span>`;
const labs=a=>(a||[]).map(l=>tag(...(LAB[l]||[l]))).join('');
const day=d=>new Date(d.length<11?d+'T00:00:00':d);
const fmt=d=>day(d).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
const ago=d=>{const h=(Date.now()-new Date(d))/36e5;return h<1?'chưa tới 1 giờ trước':h<24?Math.floor(h)+' giờ trước':Math.floor(h/24)+' ngày trước'};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('Trình duyệt không cho sao chép')}}

function media(m,cap){
  if(!m)return'<div class="media none">Chưa có minh hoạ xác thực</div>';
  if(m.type==='youtube'&&/^[\w-]{11}$/.test(m.id))return`<div class="media"><img src="https://i.ytimg.com/vi/${m.id}/hqdefault.jpg" alt="${esc(cap||m.cap||'')}" loading="lazy" referrerpolicy="no-referrer"><button class="play" data-yt="${m.id}" aria-label="Phát video: ${esc(cap||m.cap||'')}"></button></div>`;
  if(m.type==='mp4'&&url(m.url))return`<div class="media"><video src="${url(m.url)}#t=0.5" ${m.poster&&url(m.poster)?`poster="${url(m.poster)}" preload="none"`:'preload="metadata"'} controls playsinline muted aria-label="${esc(cap||m.cap||'Video minh hoạ')}"></video></div>`;
  if(url(m.url))return`<div class="media"><img src="${url(m.url)}" alt="${esc(cap||m.cap||'')}" loading="lazy" referrerpolicy="no-referrer"><button data-zoom="${url(m.url)}" data-cap="${esc((m.cap||cap||'')+(m.by?'. Nguồn: '+m.by:''))}" aria-label="Xem ảnh lớn"></button></div>`;
  return media(null);
}
const autoMedia=x=>x.video?.type==='youtube'?x.video:x.image?{type:'image',url:x.image}:x.video;
const figs=a=>`<div class="gallery">${a.slice(0,3).map(m=>{const l=m.link||(m.type==='youtube'?'https://www.youtube.com/watch?v='+m.id:'');return`<figure>${media(m).replace('hqdefault','maxresdefault')}<figcaption>${esc(m.cap)}. Nguồn: ${esc(m.by)}. ${l?`<a href="${url(l)}" target="_blank" rel="noopener">Mở bài gốc</a>`:''}</figcaption></figure>`}).join('')}</div>`;
const saveBtn=(id,cls='btn')=>`<button class="${cls}" data-save="${esc(id)}" aria-pressed="${!!saved[id]}">${saved[id]?'Đã lưu':'Lưu'}</button>`;
const cover=x=>x.media[x.cover||0];
function still(m,big){
  if(m.type==='youtube')return`<img src="https://i.ytimg.com/vi/${esc(m.id)}/${big?'maxresdefault':'hqdefault'}.jpg" alt="${esc(m.cap)}" ${big?'':'loading="lazy"'} referrerpolicy="no-referrer">`;
  if(m.type==='mp4')return`<video src="${url(m.url)}#t=${+m.t||1}" muted loop playsinline ${big&&!calm?'autoplay':'preload="metadata"'+(m.stay?'':' data-hover')} aria-label="${esc(m.cap)}"></video>`;
  return`<img src="${url(m.url)}" alt="${esc(m.cap)}" ${big?'':'loading="lazy"'} referrerpolicy="no-referrer">`}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// hinh sach chu: frame la khung hinh YouTube, hoac "@id" de muon hinh cua bai khac
const ytf=f=>/^[\w-]{11}\/[a-z]+\d?$/.test(f||'')?`<img src="https://i.ytimg.com/vi/${f}.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const pic=x=>{if(x.frame?.[0]==='@')return pic(D.curated.items.find(i=>i.id===x.frame.slice(1)));return ytf(x.frame)||(x.media?still(x.media[x.shot??(x.cover||0)]).replace('hqdefault','maxresdefault'):x.video?still({type:'youtube',id:x.video,cap:''},1):'')};
const shotOf=(x,m)=>x.frame?pic(x).replace('loading="lazy"',''):still(m,1);
const plain=x=>x.title.replace(/^[^:]{3,30}: /,'').replace(/^./,c=>c.toUpperCase());
const asBai=x=>({href:'#/bai/'+x.id,name:x.model,line:plain(x),meta:[x.platform,...x.labels.filter(l=>l!=='Official').map(l=>(LAB[l]||[l])[0])].join(', '),x});
const asHow=x=>{const h=D.guides.items[x.id];return{href:'#/bai/'+x.id,name:x.model,line:h.goal,meta:`${h.steps.length} bước, ${h.time}`,x}};
const asCase=c=>({href:'#/case/'+c.id,name:c.short||c.title,line:c.learn,meta:c.who.split(' (')[0],x:c});
const doors=(a,cls='')=>`<div class="doors ${cls}">${a.map((o,i)=>`<a class="door ${i?'':'on'}" href="${o.href}">${pic(o.x)}<span class="side" aria-hidden="true">${esc(o.name)}</span><span class="dopen"><b>${esc(o.name)}</b><span>${esc(o.line)}</span><em>${esc(o.meta)}</em>${o.steps?`<span class="run-in">${o.steps.map(t=>`<span>${esc(t)}</span>`).join('')}</span>`:''}</span></a>`).join('')}</div>`;
const roster=a=>`<div class="roster">${a.map((o,i)=>`<a class="ro ${i?'':'on'}" href="${o.href}"><span class="rp">${pic(o.x)}</span><b>${esc(o.name)}</b><span class="rl"><span>${esc(o.line)}</span><em>${esc(o.meta)}</em></span></a>`).join('')}</div>`;
// nua man hinh hinh dung yen, nua kia danh sach
const SHOT={claude:['hSEQpCT99fA/oar1','Anthropic'],video:['MSP-4RSH1dY/maxres3','Higgsfield, Kling'],image:['Np09kWcQXzU/maxres1','Google'],audio:['Np09kWcQXzU/maxres3','Google'],'3d':['wt4NbXS9HM8/maxres2','ComfyUI'],code:['hSEQpCT99fA/oar2','Anthropic'],agent:['iSI2ooZ57LQ/maxres1','ComfyUI'],office:['yoMTeGlYce4/maxres2','Higgsfield'],research:['hSEQpCT99fA/oar3','Anthropic'],chatgpt:['@gpt-ada','OpenAI'],higgsfield:['@anime-studio','Higgsfield'],magnific:['@magnific-move','Magnific']};
const duo=(k,t,p,b)=>`<section class="duo d-${k}"><div class="dpic">${pic({frame:SHOT[k][0]})}<div><h2>${t}</h2>${p?`<p>${esc(p)}</p>`:''}</div><small>Hình: ${esc(SHOT[k][1])}</small></div><div class="dl">${b}</div></section>`;
let scene=0;
const scenes=()=>[...D.curated.items].sort((a,b)=>(a.featured||9)-(b.featured||9)).slice(0,5);
function stage(){const a=scenes(),x=a[scene]||a[0],s=D.status,m=cover(x),v=x.media.find(m=>m.type==='youtube');
  return`<section class="stage" aria-label="Nổi bật"><div class="screen">${shotOf(x,m)}</div><div class="shade"></div>
  <div class="say"><div class="tags">${tag(x.platform)}${labs(x.labels.filter(l=>l!=='Official'))}</div><h2>${esc(x.model)}</h2><p>${esc(x.summary)}</p><div class="btns"><a class="btn pri" href="#/bai/${x.id}">Xem cách dùng</a>${v?`<button class="btn glass" data-play="${esc(v.id)}">Xem video</button>`:''}</div></div>
  <span class="credit">Cập nhật ${ago(s.lastSuccess)}<br>Hình: ${esc(m.by)}</span></section>
  <div class="strip" role="group" aria-label="Chọn cảnh">${a.map((y,i)=>`<button data-scene="${i}" aria-pressed="${y===x}"><b>${esc(y.model.split(",")[0])}</b><small>${esc(y.platform)}</small></button>`).join('')}</div>`}
const mini=x=>`<article class="tile mini">${media(autoMedia(x),x.title).replace('hqdefault','maxresdefault').replace('loading="lazy"','')}<h3><a href="${url(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></h3><p class="mute small">${esc(x.platform)}, ${fmt(x.date)}</p></article>`;
const row=(x,lead)=>{const m=autoMedia(x),im=m?.type==='youtube'?`<img src="https://i.ytimg.com/vi/${esc(m.id)}/maxresdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">`:m?.type==='image'&&url(m.url)?`<img src="${url(m.url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
 return`<article class="nr ${lead?'first':''}">${im?`<span class="peek">${im}</span>`:''}<div><h3><a href="${url(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></h3>${lead?`<p>${esc(x.summary)}</p>`:''}<p class="by">${[x.platform,CAT[x.category]||x.category,(TIER[x.tier]||[''])[0],fmt(x.date),x.also?`+${x.also.length} nguồn khác`:''].filter(Boolean).map(esc).join(', ')}. Chưa phân tích.</p><div class="lnks small">${/youtube|huggingface|ycombinator/.test(x.url)?'':`<a href="https://translate.google.com/translate?sl=en&tl=vi&u=${encodeURIComponent(x.url)}" target="_blank" rel="noopener">Đọc bản dịch</a>`}<button class="lnk" data-ask="${esc(x.id)}">Nhờ Claude phân tích</button>${saveBtn(x.id,'lnk')}</div></div></article>`};
const rows=a=>{if(!a.length)return'<p class="empty">Không có tin nào khớp.</p>';const f=a.find(x=>autoMedia(x)?.type==='image'||autoMedia(x)?.type==='youtube');return`<div class="news">${f?row(f,1):''}${a.filter(x=>x!==f).map(x=>row(x)).join('')}</div>`};
const byDay=a=>{const g={};a.forEach(x=>(g[fmt(x.date)]??=[]).push(x));return Object.entries(g).map(([d,v])=>`<h2 class="day">${d}</h2>${rows(v)}`).join('')||rows([])};
const feed=()=>D.feed.items.filter(x=>!off.includes(x.source));
const head=(t,p='',r='')=>`<div class="head"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r}</div>`;
const sec=(t,b,l='')=>`<section><div class="sec"><h2>${t}</h2>${l}</div>${b}</section>`;
const ROLL=t=>`<span class="roll"><span data-t="${esc(t)}">${esc(t)}</span></span>`;
const MORE=k=>`<a class="more" href="#/${k}">${ROLL("Xem tất cả")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>`;
const text=x=>JSON.stringify([D.guides.items[x.id],x.title,x.summary,x.platform,x.model,x.new,x.apply,x.tools,x.learn,x.steps]).toLowerCase();

const KINDS={video:'Video',image:'Hình ảnh',audio:'Âm thanh','3d':'3D',code:'Code',agent:'Agent',office:'Văn phòng',research:'Tra cứu'};
const hubs=()=>D.hubs.items,hubCover=h=>{const x=D.curated.items.find(i=>i.id===h.cover);return x.media[h.shot??(x.cover||0)]};
const hubFeed=h=>feed().filter(x=>x.platform===h.platform);
const guideLinks=a=>a?.length?`<h4>Link hướng dẫn</h4><ul class="links">${a.map(l=>`<li><a href="${url(l.u)}" target="_blank" rel="noopener">${esc(l.n)}</a>${l.vi?`<span>${esc(l.vi)}</span>`:''}</li>`).join('')}</ul>`:'';
const tool=(t,h,own)=>`<details class="tool" name="tool"><summary><b>${esc(t.name)}</b><span>${esc(t.what)}</span><em>${own?'':esc(h.name)+', '}${KINDS[t.kind]}</em></summary><div class="in"><div><h4>Dùng khi nào</h4><p>${esc(t.when)}</p><h4>Giá</h4><p>${esc(t.price)}</p><h4>Lưu ý</h4><p>${esc(t.limit)}</p>${guideLinks(t.links)}</div><div><h4>Làm từng bước</h4><ol>${t.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${t.sample?`<h4>Lời nhắc mẫu</h4><pre>${esc(t.sample)}</pre>`:''}<div class="btns">${t.sample?`<button class="btn pri" data-copy="${esc(t.sample)}">Chép lời nhắc</button>`:''}<a class="btn" href="${url(t.url)}" target="_blank" rel="noopener">Mở ${esc(t.name.length>22?'trang công cụ':t.name)}</a></div></div></div></details>`;
const course=id=>D.academy.items.find(a=>a.id===id),done=()=>store.get('done',[]);
const lessonRow=(a,l,i)=>{const d=done().includes(a.id+'/'+l.id);return`<a class="les ${d?'did':''}" href="#/hoc/${a.id}/${l.id}"><i>${i+1}</i><b>${esc(l.title)}</b><span>${esc(l.goal)}</span><em>${d?'Đã học':esc(l.level)+', '+esc(l.time)}</em></a>`};
const courseView=a=>`<div class="lessons wide">${a.lessons.map((l,i)=>lessonRow(a,l,i)).join('')}</div>`;
function lessonView(a,l){const h=hubs().find(x=>x.id===a.id),i=a.lessons.indexOf(l),pv=a.lessons[i-1],nx=a.lessons[i+1],d=done().includes(a.id+'/'+l.id),part=(t,b)=>`<section class="part"><h2>${t}</h2><div>${b}</div></section>`;
 return`<article class="lesson"><div class="head"><div><p class="crumb"><a href="#/academy?nen=${a.id}">Academy ${esc(h.name)}</a>, bài ${i+1}/${a.lessons.length}</p><h1>${esc(l.title)}</h1><p>${esc(l.goal)}</p></div></div>
 ${l.video?`<div class="lead-video">${media({type:'youtube',id:l.video,cap:l.title}).replace('hqdefault','maxresdefault')}</div>`:''}
 ${part('Hiểu trước đã',`<p class="goal">${esc(l.why)}</p>`)}
 ${part('Làm từng bước',`<ol class="do">${l.steps.map(([t,x])=>`<li><b>${esc(t)}</b><p>${esc(x)}</p></li>`).join('')}</ol>`)}
 ${l.formula?.length?part('Công thức lời nhắc',`<dl class="formula">${l.formula.map(([n,m,v])=>`<div><dt>${esc(n)}</dt><dd>${esc(m)}<code>${esc(v)}</code></dd></div>`).join('')}</dl>`):''}
 ${l.examples?.length?part('Ví dụ',l.examples.map(e=>`<div class="ex"><div><h3>Chưa tốt</h3><pre>${esc(e.bad)}</pre></div><div class="good"><h3>Tốt hơn</h3><pre>${esc(e.good)}</pre><button class="btn pri" data-copy="${esc(e.good)}">Chép lời nhắc</button></div><p>${esc(e.why)}</p></div>`).join('')):''}
 ${part('Lỗi hay gặp',`<dl class="formula">${l.errors.map(([n,m])=>`<div><dt>${esc(n)}</dt><dd>${esc(m)}</dd></div>`).join('')}</dl>`)}
 ${part('Tự làm thử',`<p class="goal">${esc(l.practice)}</p><div class="btns"><button class="btn ${d?'':'pri'}" data-done="${esc(a.id+'/'+l.id)}" aria-pressed="${d}">${d?'Đã học xong':'Đánh dấu đã học'}</button></div>`)}
 ${part('Đọc thêm',guideLinks(l.links).replace('<h4>Link hướng dẫn</h4>','')+`<p class="small mute">Bài viết dựa trên tài liệu của hãng, kiểm ngày ${fmt(D.academy.checked)}. Lời nhắc mẫu do trang này viết, chưa tự chạy thử.</p>`)}
 <nav class="nextup" aria-label="Bài khác">${pv?`<a href="#/hoc/${a.id}/${pv.id}"><span>Bài trước</span><b>${esc(pv.title)}</b></a>`:'<span></span>'}${nx?`<a href="#/hoc/${a.id}/${nx.id}"><span>Bài tiếp theo</span><b>${esc(nx.title)}</b></a>`:`<a href="#/academy"><span>Hết khoá</span><b>Về Academy</b></a>`}</nav></article>`}
const index=()=>`<nav class="index" aria-label="Bốn nền tảng chính">${hubs().map(h=>`<a href="#/hang/${h.id}"><span class="shot media">${still(hubCover(h)).replace('hqdefault','maxresdefault')}</span><b>${esc(h.name)}</b><span class="line">${esc(h.line)}</span></a>`).join('')}</nav>`;
const LAPS={claude:['claude-5-6',1],chatgpt:['gpt-ada',2],higgsfield:['anime-studio',1],magnific:['magnific-move',0,1]};
const laps=()=>`<div class="laps">${hubs().map(h=>{const[i,n,ps]=LAPS[h.id],x=D.curated.items.find(k=>k.id===i),m=x.media[n],a=course(h.id),d=a.lessons.filter(l=>done().includes(h.id+'/'+l.id)).length,nx=a.lessons.find(l=>!done().includes(h.id+'/'+l.id))||a.lessons[0];
 return`<article class="lap ${h.id}"><div class="pic">${m.type==='mp4'?`<video src="${url(m.url)}" poster="${url(x.media[ps].url)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`:`<img src="${url(m.url)}" alt="" loading="lazy" referrerpolicy="no-referrer">`}</div><div class="txt"><h3><a href="#/hang/${h.id}">${esc(h.name)}</a></h3><div class="go"><p>${d?`Đã học ${d}/${a.lessons.length} bài`:`${a.lessons.length} bài cho người mới`}. Bài ${d?'tiếp theo':'đầu tiên'}: ${esc(nx.title)}</p><div class="btns"><a class="btn pri" href="#/hoc/${h.id}/${nx.id}">${d?'Học tiếp':'Bắt đầu học'}</a><a class="btn" href="#/hang/${h.id}">Công cụ và giá</a></div></div></div><small>${m.type==='mp4'?'Video':'Hình'}: ${esc(m.by||h.platform)}</small></article>`}).join('')}</div>`;
function hubView(h){const m=hubCover(h),v=h.videos,f=hubFeed(h),mine=D.curated.items.filter(x=>x.platform===h.platform),kinds=Object.keys(KINDS).filter(k=>h.tools.some(t=>t.kind===k));
 const T=[['Học từ đầu',`<p class="goal">${esc(course(h.id).intro)}</p>${courseView(course(h.id))}`],['Phân tích',`<p class="goal">${esc(h.verdict)}</p><div class="two"><div><h2>Mạnh ở</h2>${li(h.best)}</div><div><h2>Yếu ở</h2>${li(h.weak)}</div></div><div class="apply"><h2>Cho video quảng cáo và game</h2><p>${esc(h.ads)}</p></div>`],
 ['Công cụ',kinds.map(k=>`<h2 class="kind">${KINDS[k]}</h2><div class="tools">${h.tools.filter(t=>t.kind===k).map(t=>tool(t,h,1)).join('')}</div>`).join('')],
 ['Giá',`<div class="plans">${h.plans.map(([n,g,d])=>{const m=g.match(/[$€]\d[\d.,]*\d|[$€]\d/);return`<div><h3>${esc(n)}</h3>${m?`<b>${m[0]}</b>`:''}<p>${m&&g===m[0]?'':`<strong>${esc(g)}</strong>`}${esc(d)}</p></div>`}).join('')}</div><p class="small mute">Giá kiểm ngày ${fmt(D.hubs.checked)}, có thể đổi. Xem lại trang hãng trước khi mua.</p><h2>Nguồn</h2><ul class="links cols">${h.sources.map(x=>`<li><a href="${url(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a></li>`).join('')}</ul>`]];
 return`<article class="article hub"><section class="stage lead"><div class="screen">${still(m,1)}</div><div class="shade"></div><div class="say"><h1>${esc(h.name)}</h1><p>${esc(h.line)}</p><div class="btns"><a class="btn pri" href="${url(h.site)}" target="_blank" rel="noopener">Mở ${esc(h.name)}</a><button class="btn glass" data-hubtab="0">Học từ đầu</button></div></div><span class="credit">Hình: ${esc(m.by)}</span></section>
 <div class="seg" role="group" aria-label="Phần của trang">${T.map(([n],i)=>`<button data-tab="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>${T.map(([n,b],i)=>`<div class="pane" ${i?'hidden':''}>${b}</div>`).join('')}</article>
 ${v.length?sec(`Video về ${esc(h.name)}`,`<div class="cine"><div class="media">${media({type:'youtube',id:v[0].id,cap:v[0].title}).replace('hqdefault','maxresdefault').replace(/^<div class="media">|<\/div>$/g,'')}</div><div class="cl">${v.map((y,i)=>`<button data-cine="${esc(y.id)}" aria-pressed="${!i}"><b>${esc(y.title)}</b><span>${esc(y.what)} ${esc(y.by)}</span></button>`).join('')}</div></div>`):''}
 ${mine.length?sec('Bài đã phân tích',doors(mine.map(asBai))):''}
 ${sec('Tin mới tự gom',rows(f.slice(0,12)))}${sec('Nền tảng khác',index().replace(new RegExp(`<a href="#/hang/${h.id}">.*?</a>`,'s'),''))}`}

const P={
 academy(){const k=new URLSearchParams(location.hash.split('?')[1]).get('nen'),A=D.academy.items.filter(a=>!k||a.id===k),n=D.academy.items.reduce((t,a)=>t+a.lessons.length,0),dn=done().length;
  return head('Academy',`Học từ số 0: mở tài khoản, viết lời nhắc, làm ra ảnh, video và game. ${n} bài${dn?`, bạn đã học ${dn}`:''}.`)+`<div class="btns" role="group" aria-label="Chọn khoá"><a class="btn" href="#/academy" ${k?'':'aria-current="true"'}>Cả 4 khoá</a>${hubs().map(h=>`<a class="btn" href="#/academy?nen=${h.id}" ${k===h.id?'aria-current="true"':''}>${esc(h.name)}</a>`).join('')}</div>`+
  A.map(a=>{const h=hubs().find(x=>x.id===a.id);return duo(h.id,esc(h.name),a.intro,courseView(a))}).join('')},
 congcu(){const q=new URLSearchParams(location.hash.split('?')[1]),k=q.get('loai')||'',h=q.get('hang')||'',go=(a,b)=>'#/congcu'+(a||b?'?'+new URLSearchParams({...(a?{loai:a}:{}),...(b?{hang:b}:{})}):''),all=hubs().flatMap(x=>x.tools.map(t=>[t,x])),has=(t,x)=>(!k||t.kind===k)&&(!h||x.id===h),chip=(on,u,n)=>`<a class="btn" href="${u}" ${on?'aria-current="true"':''}>${n}</a>`;
  const ks=Object.keys(KINDS).filter(z=>all.some(([t])=>t.kind===z)),g=ks.filter(z=>!k||z===k).map(z=>[z,all.filter(([t,x])=>t.kind===z&&has(t,x))]).filter(([,a])=>a.length);
  return head('Công cụ AI','Làm việc gì, bấm ở đâu, tốn bao nhiêu. Bấm vào tên để mở cách làm.')+
  `<div class="picks"><div class="btns" role="group" aria-label="Loại công cụ">${chip(!k,go('',h),'Tất cả')}${ks.map(z=>chip(k===z,go(z,h),KINDS[z])).join('')}</div><div class="btns" role="group" aria-label="Nền tảng">${chip(!h,go(k,''),'Cả 4 nền tảng')}${hubs().map(x=>chip(h===x.id,go(k,x.id),esc(x.name))).join('')}</div></div>`+
  (g.map(([z,a])=>duo(z,z==='video'?'Video AI':KINDS[z],a.length+' công cụ. Bấm vào tên để mở cách làm.',`<div class="tools">${a.map(([t,x])=>tool(t,x)).join('')}</div>`)).join('')||'<p class="empty">Nền tảng này chưa có công cụ loại đó.</p>')+
  (!k&&!h?sec('Việc nào dùng cái nào',`<div class="scroll" tabindex="0" role="region" aria-label="Bảng chọn công cụ"><table><thead><tr><th scope="col">Việc cần làm</th><th scope="col">Nên dùng</th><th scope="col">Vì sao</th></tr></thead><tbody>${D.hubs.picks.map(([w,i,t,y])=>`<tr><th scope="row">${esc(w)}</th><td><a href="#/hang/${i}">${esc(t)}</a></td><td>${esc(y)}</td></tr>`).join('')}</tbody></table></div>`):'')},
 ''(){const c=D.curated.items,top=scenes(),l=D.status.lastSuccess,quick=feed().filter(x=>x.tier==='official'&&x.source!=='hf-trend'&&(x.image||x.video)).slice(0,12);
  return'<h1 class="sr">Hôm nay AI có gì mới</h1>'+stage()+(!l||Date.now()-new Date(l)>36*36e5?`<p class="note bad">Lần cập nhật thành công gần nhất: ${l?ago(l):'chưa có'}. Dữ liệu dưới đây có thể đã cũ.</p>`:'')+
  sec('Học bốn nền tảng chính',laps(),MORE('academy'))+
  sec('Mới từ các hãng',`<div class="flow" tabindex="0" role="region" aria-label="Mới từ các hãng, dùng phím trái phải để lướt">${quick.map(mini).join('')}</div>`,MORE('moi'))+
  sec('Thử ngay hôm nay',doors(c.filter(x=>!top.includes(x)).sort((a,b)=>!!b.frame-!!a.frame).map(asHow)),MORE('cachdung'))+
  sec('Creator đang dùng ra sao',comic(D.curated.cases.slice(0,4)),MORE('creator'))+`<footer class="end"><div class="big"><img src="bk-lon.webp" alt="Logo bk" loading="lazy" width="1000" height="1040"></div><p class="mark">BIK AI Radar</p><div><p>Đọc được ${D.status.ok}/${D.status.total} nguồn, cập nhật ${ago(l)}. Tự chạy mỗi sáng và chiều.</p><div class="btns"><button class="btn" data-reload>Tải lại dữ liệu</button><a class="btn" href="${REPO}/actions/workflows/update.yml" target="_blank" rel="noopener">Cập nhật ngay</a></div></div></footer>`},
 moi(){return head('Tất cả tin mới','Bài đã phân tích nằm trên, tin máy tự gom nằm dưới. Tin tự gom giữ tiêu đề gốc tiếng Anh.')+filters()+'<div id="list"></div>'},
 cachdung(){return head('Cách dùng từng tính năng','Từng bước cụ thể: cần gì, bấm vào đâu, lời nhắc mẫu và lỗi hay gặp.')+roster(D.curated.items.map(asHow))+sec('Quy trình ghép nhiều công cụ',wfs(),MORE('workflow'))},
 sosanh(){const g=D.compare.groups,q=new URLSearchParams(location.hash.split('?')[1]),k=g.find(x=>x.id===q.get('nhom'))||g[0];let pick=(q.get('m')||'').split(',').filter(Boolean).map(Number).filter(i=>k.models[i]);if(pick.length<2)pick=k.models.map((_,i)=>i).slice(0,Math.min(3,k.models.length));
  const M=pick.map(i=>k.models[i]);
  return head('So sánh model','Chọn 2 tới 4 model. Ô ghi "Chưa có số" nghĩa là chưa tìm được nguồn đủ tin cậy.')+
  `<div class="btns" role="group" aria-label="Nhóm">${g.map(x=>`<a class="btn ${x===k?'pri':''}" href="#/sosanh?nhom=${x.id}">${esc(x.name)}</a>`).join('')}</div><div class="btns" role="group" aria-label="Model" data-g="${k.id}">${k.models.map((m,i)=>`<button class="btn" data-pick="${i}" aria-pressed="${pick.includes(i)}">${esc(m.n)}</button>`).join('')}</div>
  <div class="scroll" tabindex="0" role="region" aria-label="Bảng so sánh"><table><thead><tr><th></th>${M.map(m=>`<th scope="col">${esc(m.n)}<br><span class="mute small">${esc(m.p)}</span></th>`).join('')}</tr></thead><tbody>${k.rows.map(r=>{const n=M.map(m=>m[r.k]).filter(v=>typeof v==='number'),b=Math.max(...n);return`<tr><th scope="row">${esc(r.n)}${r.h?`<small>${esc(r.h)}</small>`:''}</th>${M.map(m=>{const v=m[r.k];return v==null?'<td class="mute">Chưa có số</td>':typeof v==='number'?`<td class="${v===b&&n.length>1?'best':''}">${v}<svg class="bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect class="t" width="100" height="6"/><rect class="v" width="${v/r.max*100}" height="6"/></svg></td>`:`<td>${esc(v)}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>
  <p class="note">${esc(k.note)} <a href="${url(k.source)}" target="_blank" rel="noopener">Xem nguồn</a>. Kiểm ngày ${fmt(D.compare.checked)}.</p>`+(M.some(m=>m.video)?sec('Video đối chiếu',`<div class="grid">${M.filter(m=>m.video).map(m=>`<figure>${media({type:'youtube',id:m.video,cap:m.n})}<figcaption>${esc(m.n)}, video của hãng</figcaption></figure>`).join('')}</div>`):'')},
 hinhvideo:()=>topic('Hình ảnh và video','Model và tính năng tạo ảnh, video, nâng nét.',['image','video']),
 code:()=>topic('Lập trình và agent','Claude Code, Codex, MCP, skill và công cụ tự động.',['coding','agents']),
 game:()=>topic('Làm game','Từ asset 3D tới gameplay chơi được.',['gamedev']),
 creator(){return head('Creator đang dùng ra sao','Họ làm gì, bằng công cụ nào, học được gì và phần nào là lời quảng bá.')+comic(D.curated.cases.slice(0,4))+(D.curated.cases.length>4?doors(D.curated.cases.slice(4).map(asCase)):'')+sec('Video và bài viết thực tế mới',rows(feed().filter(x=>['Creator Showcase','Tutorial'].includes(x.category)).slice(0,20)))},
 workflow(){return head('Thư viện workflow','Các bước rút từ sản phẩm thật. Lưu lại hoặc xuất Markdown để đưa cho Claude Code.')+wfs()},
 nghiencuu(){return head('Nghiên cứu và benchmark','Điểm số chỉ có nghĩa khi biết ai đo. Xem bảng ở trang So sánh model.','<a class="btn pri" href="#/sosanh">Mở bảng so sánh</a>')+byDay(feed().filter(x=>['Research','Benchmark'].includes(x.category)).slice(0,50))},
 mienphi(){return head('Miễn phí và mã nguồn mở','Dùng được mà không cần mua thêm credit.')+doors(D.curated.items.filter(x=>x.pay==='free').map(asBai))+sec('Mới phát hành mở',rows(feed().filter(x=>x.category==='Open-source Release'||['comfy-gh','hf-trend'].includes(x.source)).slice(0,30)))},
 luu(){const all=Object.keys(saved),c=all.map(id=>find(id)||{gone:1,...saved[id],id});
  return head('Kho đã lưu','Lưu trên trình duyệt này. Xuất Markdown để giữ lâu dài.',all.length+mine.length?'<button class="btn pri" data-mdall>Xuất tất cả ra Markdown</button>':'')+
  `<h2>Thêm link thủ công</h2><p class="mute small">Dành cho bài trên X hoặc trang không đọc tự động được.</p><form class="form" id="addlink"><input class="field" name="u" type="url" required placeholder="https://x.com/..." aria-label="Đường link"><input class="field" name="n" placeholder="Ghi chú (không bắt buộc)" aria-label="Ghi chú"><button class="btn pri">Thêm link</button></form>`+
  mine.map((l,i)=>{const t=l.u.match(/^https:\/\/(?:x|twitter)\.com\/\w+\/status\/(\d+)/),y=l.u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/);return`<section><h3><a href="${url(l.u)}" target="_blank" rel="noopener">${esc(l.n||l.u)}</a></h3>${t?`<iframe class="tweet" src="https://platform.twitter.com/embed/Tweet.html?id=${t[1]}&dnt=true" title="Bài trên X" loading="lazy"></iframe>`:y?`<div class="gallery"><figure>${media({type:'youtube',id:y[1],cap:l.n||'Video đã thêm'})}</figure></div>`:''}<button class="lnk" data-dellink="${i}">Bỏ link này</button></section>`}).join('')+
  sec('Bài và workflow đã lưu',c.length?`<div class="rows">${c.map(x=>`<div class="src"><div><h3><a href="${x.url?url(x.url):'#/'+(x.id.startsWith('wf:')?'wf/'+esc(x.id.slice(3)):(x.steps?'case/':'bai/')+esc(x.id))}"${x.url?' target="_blank" rel="noopener"':''}>${esc(x.title)}</a></h3><span class="mute small">${esc(x.platform||x.who||'Workflow')}</span></div>${saveBtn(x.id,'lnk')}</div>`).join('')}</div>`:'<p class="empty">Chưa lưu bài nào. Bấm Lưu ở một tin bất kỳ để giữ lại đây.</p>')},
 nguon(){const s=D.status.sources,bad=Object.values(s).filter(x=>!x.ok).length;return head('Nguồn tin',`${D.status.ok}/${D.status.total} nguồn đọc được ở lần chạy gần nhất. Tắt một nguồn chỉ ẩn tin trên trình duyệt này.`,`<a class="btn" href="${REPO}/edit/main/radar/sources.json" target="_blank" rel="noopener">Thêm hoặc xoá nguồn</a>`)+
  (bad?`<p class="note">Nguồn lỗi vẫn giữ tin cũ và được thử lại ở lần chạy sau. YouTube hay báo lỗi 503 tạm thời.</p>`:'')+`<div class="rows">${Object.entries(s).map(([i,x])=>`<div class="src"><div><h3>${esc(x.name)}</h3><div class="tags">${tag(x.ok?'Đọc được':'Lỗi',x.ok?'good':'bad')}${tag(...(TIER[x.tier]||[x.tier]))}</div><p class="mute small">${x.ok?`${x.new} tin mới lần này`:esc(x.error)+(x.lastOk?'. Lần cuối đọc được: '+ago(x.lastOk):'. Chưa đọc được lần nào')}</p></div><button class="btn" data-off="${esc(i)}" aria-pressed="${!off.includes(i)}">${off.includes(i)?'Đang ẩn':'Đang hiện'}</button></div>`).join('')}</div>`+
  sec('Lịch sử cập nhật',`<div class="scroll"><table><thead><tr><th>Thời gian</th><th>Nguồn đọc được</th><th>Tin mới</th><th>Kết quả</th></tr></thead><tbody>${D.status.history.slice(0,14).map(h=>`<tr><td>${new Date(h.at).toLocaleString('vi-VN')}</td><td>${h.ok}/${h.total}</td><td>${h.added}</td><td>${h.success?'Thành công':'Thất bại, giữ dữ liệu cũ'}</td></tr>`).join('')}</tbody></table></div>`)},
 caidat(){const t=document.documentElement.dataset.theme||'';return head('Cài đặt')+`<h2>Nền</h2><div class="btns">${[['dark','Tối'],['light','Sáng']].map(([v,n])=>`<button class="btn" data-theme-set="${v}" aria-pressed="${t===v}">${n}</button>`).join('')}</div>`+
  sec('Cách trang này hoạt động',`<ul><li>GitHub tự gom tin mỗi sáng khoảng 7 giờ (giờ Việt Nam). Giờ chạy có thể trễ.</li><li>Máy chỉ gom tin, ảnh, video và phân loại. Không dùng AI trả phí nên tin mới sẽ ghi "Chưa phân tích".</li><li>Bài phân tích tiếng Việt được viết riêng, có ngày kiểm và nguồn.</li><li>Magnific đọc qua trang changelog. X, Midjourney và Kling (web) chưa gom tự động được, hãy dán link ở Kho đã lưu.</li><li>Ảnh và video thuộc về tác giả gốc, trang này chỉ nhúng và dẫn link.</li></ul>`)+
  sec('Dữ liệu trên trình duyệt',`<p>${Object.keys(saved).length} mục đã lưu, ${mine.length} link thêm tay, ${off.length} nguồn đang ẩn.</p>`)}
};
const NAV=[['Nền tảng chính',[['hang/claude','Claude'],['hang/chatgpt','ChatGPT'],['hang/higgsfield','Higgsfield'],['hang/magnific','Magnific'],['academy','Academy cho người mới',()=>D.academy.items.reduce((n,a)=>n+a.lessons.length,0)],['congcu','Tất cả công cụ AI',()=>hubs().reduce((n,h)=>n+h.tools.length,0)]]],['Xem',[['','Hôm nay'],['moi','Tất cả tin mới',()=>D.curated.items.length+feed().length],['sosanh','So sánh model']]],['Chủ đề',[['hinhvideo','Hình ảnh và video'],['code','Lập trình và agent'],['game','Làm game'],['nghiencuu','Nghiên cứu, benchmark'],['mienphi','Miễn phí, mã nguồn mở']]],['Học cách làm',[['cachdung','Cách dùng từng tính năng'],['creator','Creator'],['workflow','Workflow'],['luu','Kho đã lưu',()=>Object.keys(saved).length+mine.length||'']]],['Quản lý',[['nguon','Nguồn tin'],['caidat','Cài đặt']]]];
const comic=a=>`<div class="comic">${a.map(c=>`<article class="pn ${esc(c.id)}"><div class="pic">${pic(c)}</div><div class="txt"><h3><a href="#/case/${c.id}">${esc(c.short||c.title)}</a></h3><p>${esc(c.who.split(' (')[0])}, ${c.labels.map(l=>esc((LAB[l]||[l])[0]).toLowerCase()).join(', ')}</p><div class="more-in"><p>${esc(c.learn)}</p></div></div></article>`).join('')}</div>`;
const wfs=()=>doors(D.workflows.items.map(w=>({href:'#/wf/'+w.id,name:w.title,line:w.tools.join(', '),meta:w.cost,steps:w.steps,x:w})),'hz');
function topic(t,p,f){const has=x=>x.fields.some(k=>f.includes(k));return head(t,p)+doors(D.curated.items.filter(has).map(asBai))+sec('Tin mới tự gom',byDay(feed().filter(has).slice(0,40)))}
const find=id=>id.startsWith('wf:')?(w=>w&&{...w,id})(D.workflows.items.find(w=>w.id===id.slice(3))):D.curated.items.find(x=>x.id===id)||D.curated.cases.find(x=>x.id===id)||D.feed.items.find(x=>x.id===id);
const F={ngay:'',hang:'',mang:'',muc:'',phat:'',gia:''};
function filters(){const pl=[...new Set([...D.curated.items,...feed()].map(x=>x.platform))].sort();const s=(k,n,o)=>`<label>${n}<select data-f="${k}">${o.map(([v,t])=>`<option value="${esc(v)}" ${F[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 return`<div class="filters">${s('ngay','Thời gian',[['','Tất cả'],['1','24 giờ'],['7','7 ngày'],['30','30 ngày']])}${s('hang','Nền tảng',[['','Tất cả'],...pl.map(p=>[p,p])])}${s('mang','Lĩnh vực',[['','Tất cả'],...Object.entries(FIELDS)])}${s('muc','Mức quan trọng',[['','Tất cả'],['hot','Đã phân tích'],['official','Từ hãng']])}${s('phat','Phát hành',[['','Tất cả'],['Public Release','Dùng được ngay'],['Restricted Access','Chỉ đối tác']])}${s('gia','Chi phí',[['','Tất cả'],...Object.entries(PAY)])}</div>`}
function drawList(){const el=$('#list');if(!el)return;const ok=x=>(!F.ngay||Date.now()-day(x.date)<(+F.ngay+(x.date.length<11?1:0))*864e5)&&(!F.hang||x.platform===F.hang)&&(!F.mang||x.fields.includes(F.mang));
 const c=D.curated.items.filter(x=>ok(x)&&(!F.phat||x.labels.includes(F.phat))&&(!F.gia||x.pay===F.gia)).sort((a,b)=>b.date.localeCompare(a.date));
 const known=F.phat||F.gia||F.muc==='hot',a=known?[]:feed().filter(x=>ok(x)&&(F.muc!=='official'||x.tier==='official'));
 el.innerHTML=(c.length?doors(c.map(asBai)):'')+(known?'<p class="note">Bộ lọc này chỉ áp dụng cho bài đã phân tích, vì tin tự gom chưa có thông tin đó.</p>':'')+(a.length?`<section>${byDay(a.slice(0,drawList.n))}${a.length>drawList.n?`<p><button class="btn" data-more>Xem thêm ${Math.min(40,a.length-drawList.n)} tin</button></p>`:''}</section>`:c.length||known?'':rows([]));bad(el)}
drawList.n=40;
const howTo=x=>{const h=D.guides.items[x.id];return`<div class="how"><div><p class="goal">${esc(h.goal)}</p><ol class="steps">${h.steps.map(([t,d],i)=>`<li class="${i?'':'on'}"><button data-step aria-expanded="${!i}"><i>${i+1}</i>${esc(t)}</button><div><p>${esc(d)}</p></div></li>`).join('')}</ol></div>
<aside><h3>Lời nhắc mẫu</h3><pre>${esc(h.prompt)}</pre><button class="btn pri" data-copy="${esc(h.prompt)}">Chép lời nhắc</button><h3>Cần có, khoảng ${esc(h.time)}</h3>${li(h.need)}<h3>Lỗi hay gặp</h3>${li(h.errors)}<p class="small mute">Viết theo <a href="${url(h.src)}" target="_blank" rel="noopener">hướng dẫn của hãng</a>, trang này chưa tự chạy thử.</p></aside></div>`};
const li=a=>`<ul>${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
function article(x){const m=cover(x),v=x.media.find(k=>k.type==='youtube'),rest=x.media.filter(k=>k!==m);
 const T=[['Cách dùng',howTo(x)],['Có gì mới',`<div class="two"><div><h2>Tính năng mới</h2>${li(x.new)}</div><div><h2>Khác bản trước</h2><p>${esc(x.diff)}</p><h2>Ứng dụng vào công việc</h2><p>${esc(x.apply)}</p></div></div>`],['Mạnh và yếu',`<div class="two"><div><h2>Mạnh ở</h2>${li(x.strengths)}</div><div><h2>Hạn chế</h2>${li(x.limits)}</div></div>`],['Giá và nguồn',`<dl class="facts"><dt>Chi phí</dt><dd>${esc(x.cost)}</dd><dt>Dùng ở đâu</dt><dd>${esc(x.access)}</dd><dt>Hợp với</dt><dd>${esc(x.for)}</dd><dt>Ngày công bố</dt><dd>${fmt(x.date)}</dd><dt>Ngày kiểm thông tin</dt><dd>${fmt(D.curated.updated)}</dd><dt>Nguồn</dt><dd>${x.sources.map(s=>`<a href="${url(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a> <span class="mute">(${s.t==='official'?'chính thức':'báo chí'})</span>`).join('<br>')}</dd></dl>`]];
 return`<article class="article"><section class="stage lead"><div class="screen">${shotOf(x,m)}</div><div class="shade"></div><div class="say"><div class="tags">${tag(x.platform)}${labs(x.labels.filter(l=>l!=='Official'))}</div><h1>${esc(x.model)}</h1><p>${esc(x.summary)}</p><div class="btns">${v?`<button class="btn pri" data-play="${esc(v.id)}">Xem video</button>`:''}${saveBtn(x.id,'btn glass')}<button class="btn glass" data-md="${x.id}">Xuất Markdown</button></div></div><span class="credit">Hình: ${esc(m.by)}</span></section>
 <div class="seg" role="group" aria-label="Phần của bài">${T.map(([n],i)=>`<button data-tab="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>${T.map(([n,b],i)=>`<div class="pane" ${i?'hidden':''}>${b}</div>`).join('')}
 ${rest.length?`<h2 class="more-h">Hình và video thật</h2>${figs(rest)}`:''}</article>`}
const lead=(x,t,sub,tags,id)=>`<section class="stage lead"><div class="screen z-${esc(x.id)}">${pic(x).replace('loading="lazy"','')}</div><div class="shade"></div><div class="say">${tags}<h1 ${t.length>22?'class="long"':''}>${esc(t)}</h1><p>${esc(sub)}</p><div class="btns">${saveBtn(id,'btn glass')}<button class="btn glass" data-md="${esc(id)}">Xuất Markdown</button></div></div></section>`;
const steps=a=>`<h2 class="more-h">Các bước</h2><ol class="run">${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
function caseView(c){return`<article class="article">${lead(c,c.short||c.title,`${c.title}. Thực hiện: ${c.who}.`,`<div class="tags">${labs(c.labels)}</div>`,c.id)}${steps(c.steps)}<div class="learn"><p>${esc(c.learn)}</p><p><b>Dùng lại cho công việc</b>${esc(c.reuse)}</p></div><h2 class="more-h">Video và hình thật</h2>${figs(c.media)}<dl class="facts"><dt>Sản phẩm</dt><dd>${esc(c.product)}</dd><dt>Công cụ</dt><dd>${esc(c.tools.join(', '))}</dd><dt>Thời gian</dt><dd>${esc(c.time)}</dd><dt>Chi phí</dt><dd>${esc(c.cost)}</dd><dt>Kết quả</dt><dd>${esc(c.result)}</dd><dt>Cần lưu ý</dt><dd>${esc(c.caution)}</dd>${c.link?`<dt>Bài gốc</dt><dd><a href="${url(c.link)}" target="_blank" rel="noopener">Đọc bài gốc</a></dd>`:''}</dl></article>`}
function wfView(w){return`<article class="article">${lead(w,w.title,w.basis,`<div class="tags">${w.fields.map(f=>tag(FIELDS[f])).join('')}</div>`,'wf:'+w.id)}${steps(w.steps)}${w.prompt?`<h2 class="more-h">Lời nhắc mẫu</h2><p class="mute small">Lời nhắc do trang này viết, không phải của creator.</p><pre>${esc(w.prompt)}</pre><div class="btns"><button class="btn pri" data-copy="${esc(w.prompt)}">Chép lời nhắc</button></div>`:''}${w.video?`<h2 class="more-h">Video tham khảo</h2><div class="gallery"><figure>${media({type:'youtube',id:w.video,cap:w.title}).replace('hqdefault','maxresdefault')}</figure></div>`:''}<dl class="facts"><dt>Công cụ</dt><dd>${esc(w.tools.join(', '))}</dd><dt>Chi phí</dt><dd>${esc(w.cost)}</dd><dt>Giới hạn</dt><dd>${esc(w.limit)}</dd><dt>Nguồn</dt><dd>${w.sources.map(k=>`<a href="${url(k)}" target="_blank" rel="noopener">${esc(k.replace(/^https:\/\/(www\.)?/,''))}</a>`).join('<br>')}</dd></dl></article>`}
function md(x){const l=(t,a)=>a?.length?`\n## ${t}\n${[].concat(a).map(i=>'- '+i).join('\n')}\n`:'';return`# ${x.title}\n\n${x.summary||x.product||x.basis||''}\n`+l('Có gì mới',x.new)+(D.guides.items[x.id]?(h=>`\n## Cách dùng\n${h.steps.map(([t,d],i)=>`${i+1}. **${t}.** ${d}`).join('\n')}\n\nLời nhắc mẫu:\n\n> ${h.prompt}\n`+l('Hay gặp',h.errors))(D.guides.items[x.id]):'')+(x.steps?`\n## Các bước\n${x.steps.map((s,i)=>i+1+'. '+s).join('\n')}\n`:'')+l('Mạnh ở',x.strengths)+l('Hạn chế',x.limits||x.limit&&[x.limit])+l('Đáng học',x.learn&&[x.learn])+l('Ứng dụng',(x.apply||x.reuse)&&[x.apply||x.reuse])+l('Công cụ',x.tools)+l('Chi phí',x.cost&&[x.cost])+(x.prompt?`\n## Lời nhắc mẫu\n\n${x.prompt}\n`:'')+l('Nguồn',x.sources?.map(s=>s.u||s)||[x.url||x.link].filter(Boolean))}
function download(n,t){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/markdown;charset=utf-8'}));a.download=n.replace(/[^\w-]+/g,'-')+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3);toast('Đã xuất file Markdown')}
function search(q){const ht=hubs().flatMap(h=>h.tools.map(t=>[t,h])),k=q.toLowerCase().split(/\s+/).filter(Boolean),m=x=>{const t=text(x);return k.every(w=>t.includes(w))};const c=D.curated.items.filter(m),s=D.curated.cases.filter(m),w=D.workflows.items.filter(m),f=feed().filter(m),ll=D.academy.items.flatMap(a=>a.lessons.map(l=>[l,a])).filter(([l,a])=>{const z=JSON.stringify([l,a.id]).toLowerCase();return k.every(w=>z.includes(w))}).slice(0,10),tt=ht.filter(([t,h])=>{const z=JSON.stringify([t,h.name]).toLowerCase();return k.every(w=>z.includes(w))}).slice(0,12);
 return head(`Kết quả cho "${esc(q)}"`,`${c.length+s.length+w.length+f.length+tt.length+ll.length} mục`)+(ll.length?sec('Bài học',`<div class="lessons">${ll.map(([l,a])=>lessonRow(a,l,a.lessons.indexOf(l))).join('')}</div>`):'')+(tt.length?sec('Công cụ AI',`<div class="tools">${tt.map(([t,h])=>tool(t,h)).join('')}</div>`):'')+(c.length?doors(c.map(asBai)):'')+(s.length?sec('Creator',doors(s.map(asCase))):'')+(w.length?sec('Workflow',`<ul>${w.map(x=>`<li><a href="#/wf/${x.id}">${esc(x.title)}</a></li>`).join('')}</ul>`):'')+(f.length?sec('Tin tự gom',rows(f.slice(0,40))):'')+(c.length+s.length+w.length+f.length+tt.length+ll.length?'':'<p class="empty">Không tìm thấy. Thử tên model hoặc tên hãng, ví dụ "Kling" hoặc "Claude".</p>')}
function bad(r){r.querySelectorAll('.media img,.screen img,.door img,.rp img,.dpic img,.peek img,.pn img').forEach(i=>{const f=()=>{const m=i.closest('.media');if(m){m.className='media none';m.textContent='Ảnh gốc không tải được'}else if(!i.closest('.screen')){i.closest('.peek')?.remove();i.remove()}};i.addEventListener('error',f,{once:true});if(i.src.includes('maxres'))i.addEventListener('load',()=>{if(i.naturalWidth<200)i.src=i.src.replace('maxres','hq')});if(i.complete&&!i.naturalWidth&&i.src)f()})}
const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('radar.theme',t)}catch{}};
const TABS=[['','Hôm nay'],['hang/claude','Claude'],['hang/chatgpt','ChatGPT'],['hang/higgsfield','Higgsfield'],['hang/magnific','Magnific'],['academy','Academy'],['congcu','Công cụ AI'],['cachdung','Cách dùng'],['moi','Tin mới'],['sosanh','So sánh']];
const fit=()=>document.documentElement.style.setProperty('--vw',document.documentElement.clientWidth+'px');addEventListener('resize',fit);
const over=()=>{fit();const s=$('.stage');document.body.classList.toggle('over',!!s&&scrollY<120)};addEventListener('scroll',over,{passive:true});
// chu dong: moi tieu de mot kieu
const KIND=['flip','blur','decode','rise','drop'];let turn=0;
const seen=new IntersectionObserver(a=>a.forEach(e=>{if(!e.isIntersecting)return;seen.unobserve(e.target);e.target.classList.add('in');if(e.target.classList.contains('fx-decode'))decode(e.target)}),{threshold:.35});
// mot chu nghieng, mot chu diem anh, mau chuyen dan qua ca cau
function spice(t){const c=[...t],n=c.length,o={},f=(ok,from)=>{for(let k=0;k<n;k++){const i=(from+k)%n;if(ok(c[i])&&!o[i]&&!o[i-1]&&!o[i+1])return i}return-1},P=x=>/[oeac]/.test(x),I=x=>/\p{Ll}/u.test(x)&&!/[ijlt]/.test(x),put=(i,k)=>{if(i>=0)o[i]=k};
  if(n<3)return o;put(f(P,Math.round(n*.45)),'px');put(f(I,Math.min(n-1,1)),'it');if(n>16){put(f(I,Math.round(n*.72)),'it')}if(n>30)put(f(P,Math.round(n*.85)),'px');return o}
function mix(h){if(!h||h.dataset.mx)return;h.dataset.mx=1;const t=h.textContent.normalize('NFC'),o=spice(t),c=[...t];h.innerHTML=`<span class="mx">${c.map((x,i)=>x===' '?' ':`<i class="${o[i]||''}">${esc(x)}</i>`).join('')}</span>`;h.querySelectorAll('i').forEach((x,i,a)=>x.style.setProperty('--p',(i/Math.max(1,a.length-1)).toFixed(3)))}
function split(h,kind){if(!h||h.dataset.fx||calm)return;h.dataset.fx=kind;const t=h.textContent.normalize('NFC').trim().replace(/\s+/g,' '),o=spice(t);let q=0;
  h.innerHTML=`<span class="sr">${esc(t)}</span><span class="fx fx-${kind}" aria-hidden="true">${t.split(/\s+/).filter(Boolean).map(w=>{const z=`<span class="w">${[...w].map(c=>`<i class="${o[q++]||''}">${esc(c)}</i>`).join('')}</span>`;q++;return z}).join(' ')}</span>`;
  h.querySelectorAll('i').forEach((c,i,a)=>{c.style.setProperty('--p',(i/Math.max(1,a.length-1)).toFixed(3));c.style.setProperty('--i',i);c.style.setProperty('--r',(Math.random()*2-1).toFixed(2))});if(kind!=='door')seen.observe(h.querySelector('.fx'))}
function hold(f){if(f.dataset.held)return;f.dataset.held=1;const c=[...f.querySelectorAll('i')],z=parseFloat(getComputedStyle(f).fontSize),w=c.map(x=>x.offsetWidth/z);c.forEach((x,i)=>x.style.width=(w[i]+.003).toFixed(3)+'em')}
function decode(f){hold(f);const c=[...f.querySelectorAll('i')],real=c.map(x=>x.textContent),G='AEKMNRSTXZ0123456789/+=<>#';const t0=performance.now();
  const go=n=>{const t=n-t0;let run=false;c.forEach((x,i)=>{const end=260+i*42;if(t<end){run=true;x.textContent=t<i*16?'':G[Math.random()*G.length|0];x.classList.add('code')}else if(x.classList.contains('code')){x.textContent=real[i];x.classList.remove('code')}});if(run&&f.isConnected)setTimeout(()=>requestAnimationFrame(go),34);else c.forEach((x,i)=>{x.textContent=real[i];x.classList.remove('code')})};requestAnimationFrame(go)}
function fx(root,sceneNo){root.querySelectorAll('.pn h3 a,.lap h3 a,.dpic h2,.ro b,.day'+(calm?',h1,.sec h2,.dopen b,.mark':'')).forEach(mix);if(calm)return;
  root.querySelectorAll('.say h2,.say h1').forEach(h=>split(h,KIND[sceneNo===undefined?turn++%5:(sceneNo+3)%5]));
  root.querySelectorAll('.head h1,.article>h1,.sec h2,.more-h').forEach(h=>split(h,KIND[turn++%5]));
  root.querySelectorAll('.mark').forEach(h=>split(h,'drop'));root.querySelectorAll('.dopen b').forEach(h=>split(h,'door'))}
// chuot lai gan thi chu dam va nhac len
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!calm){let near=null,box=[];
  const rest=()=>{near?.querySelectorAll('i').forEach(c=>{c.style.fontWeight='';c.style.transform=''});near=null};
  document.addEventListener('pointermove',e=>{const h=e.target.closest?.('h1[data-fx],h2[data-fx],.mark'),f=h&&h.querySelector('.fx.in');if(f!==near){rest();if(f&&!f.querySelector('.code')){near=f;hold(f);box=[...f.querySelectorAll('i')].map(c=>{const q=c.getBoundingClientRect();return[c,q.left+q.width/2+scrollX,q.top+q.height/2+scrollY]})}}
    if(near){const R=Math.max(90,parseFloat(getComputedStyle(near).fontSize)*2);for(const[c,x,y]of box){const k=Math.max(0,1-Math.hypot(e.pageX-x,e.pageY-y)/R),m=k*k*(3-2*k);c.style.fontWeight=Math.round(400+m*250);c.style.transform=m?`translateY(${(-m*.13).toFixed(3)}em) rotate(${((x-e.pageX)/R*m*7).toFixed(1)}deg)`:''}}})}
let last=null;
function render(keep){const h=location.hash.slice(2).split('?')[0],[p,...r]=h.split('/'),id=decodeURIComponent(r.join('/')),q=$('#q').value.trim();
 if(last!==h){drawList.n=40}
 let x;if(q)main.innerHTML=search(q);
 else if(p==='bai')main.innerHTML=(x=D.curated.items.find(i=>i.id===id))?article(x):lost();
 else if(p==='hang')main.innerHTML=(x=hubs().find(i=>i.id===id))?hubView(x):lost();
 else if(p==='hoc'){const a=course(r[0]);main.innerHTML=(x=a?.lessons.find(i=>i.id===r[1]))?lessonView(a,x):lost()}
 else if(p==='case')main.innerHTML=(x=D.curated.cases.find(i=>i.id===id))?caseView(x):lost();
 else if(p==='wf')main.innerHTML=(x=D.workflows.items.find(i=>i.id===id))?wfView(x):lost();
 else main.innerHTML=(P[p]||lost)();
 drawList();bad(main);over();
 nav.innerHTML=NAV.map(([t,a])=>`<div><p>${t}</p>${a.map(([k,n,c])=>`<a href="#/${k}" ${!q&&(k===p||k===h)?'aria-current="page"':''}>${n}${c?`<span>${c()}</span>`:''}</a>`).join('')}</div>`).join('');
 $('#tabs').innerHTML=TABS.map(([k,n])=>`<a href="#/${k}" ${!q&&(k===p||k===h)?'aria-current="page"':''}>${ROLL(n)}</a>`).join('');
 document.title=($('h1',main)?.textContent||'')+' · BIK AI Radar';
 fx(main);
 if(!keep&&last!==h){scrollTo(0,0);if(last!==null&&!q)main.focus({preventScroll:true})}last=h}
const lost=()=>head('Không thấy trang này')+'<p><a href="#/">Về trang Hôm nay</a></p>';
function menu(o){nav.classList.toggle('open',o);$('#menu').setAttribute('aria-expanded',o)}
async function load(fresh){const g=async n=>{const r=await fetch(`data/${n}.json`,{cache:fresh?'reload':'no-cache'});if(!r.ok)throw Error(n);return r.json()};
 const n=['feed','curated','compare','workflows','status','guides','hubs','academy'],v=await Promise.all(n.map(g));D=Object.fromEntries(n.map((k,i)=>[k,v[i]]))}
document.addEventListener('click',async e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.done){const a=done(),y=a.includes(d.done);store.set('done',y?a.filter(z=>z!==d.done):[...a,d.done]);b.setAttribute('aria-pressed',!y);b.classList.toggle('pri',y);b.textContent=y?'Đánh dấu đã học':'Đã học xong'}
 else if('hubtab'in d){$(`[data-tab="${d.hubtab}"]`).click();$('.seg').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}
 else if(d.cine){const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${d.cine}?autoplay=1`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=$('b',b).textContent;f.referrerPolicy='strict-origin-when-cross-origin';$('.cine .media').replaceChildren(f);b.parentNode.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',k===b));if(innerWidth<900)$('.cine').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}
 else if('scene'in d){auto=false;pickScene(+d.scene,e)}
 else if('tab'in d){b.parentNode.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',k===b));document.querySelectorAll('.pane').forEach((k,i)=>k.hidden=i!==+d.tab)}
 else if('step'in d){b.closest('ol').querySelectorAll('li').forEach(k=>{const on=k===b.parentNode;k.classList.toggle('on',on);k.firstElementChild.setAttribute('aria-expanded',on)})}
 else if(d.yt||d.play){const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${d.yt||d.play}?autoplay=1`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=b.getAttribute('aria-label');f.referrerPolicy='strict-origin-when-cross-origin';if(d.play){f.title='Video';$('.screen').replaceChildren(f);$('.stage').classList.add('playing')}else b.parentNode.replaceChildren(f)}
 else if(d.zoom){const x=$('#box');$('img',x).src=d.zoom;$('img',x).alt=d.cap;$('p',x).textContent=d.cap;x.showModal()}
 else if(d.save){const i=d.save;if(saved[i])delete saved[i];else{const x=find(i);saved[i]={title:x.title,platform:x.platform||'',url:x.url||'',at:Date.now()}}store.set('saved',saved);toast(saved[i]?'Đã lưu vào kho':'Đã bỏ lưu');const y=scrollY;if(last==='luu')render(1);else{document.querySelectorAll('[data-save]').forEach(s=>{if(s.dataset.save===i){s.textContent=saved[i]?'Đã lưu':'Lưu';s.setAttribute('aria-pressed',!!saved[i])}});const n=nav.querySelector('a[href="#/luu"] span');if(n)n.textContent=Object.keys(saved).length+mine.length||''}scrollTo(0,y)}
 else if(d.ask){const x=find(d.ask);copy(`Phân tích tin này cho BIK AI Radar, thêm vào docs/data/curated.json theo đúng cấu trúc có sẵn, kiểm lại nguồn gốc trước khi viết: ${x.title} ${x.url}`,'Đã chép, dán vào Claude Code')}
 else if(d.copy)copy(d.copy,'Đã chép lời nhắc')
 else if(d.md){const x=find(d.md);download(x.id.replace('wf:','workflow-'),md(x))}
 else if('mdall'in d)download('bik-ai-radar-kho',Object.keys(saved).map(i=>md(find(i)||saved[i])).join('\n---\n\n')+(mine.length?'\n# Link thêm tay\n\n'+mine.map(l=>`- ${l.n?l.n+': ':''}${l.u}`).join('\n')+'\n':''))
 else if('dellink'in d){mine.splice(+d.dellink,1);store.set('links',mine);render(1)}
 else if(d.off){off=off.includes(d.off)?off.filter(i=>i!==d.off):[...off,d.off];store.set('off',off);const y=scrollY;render(1);scrollTo(0,y)}
 else if('themeSet'in d){setTheme(d.themeSet);render(1)}
 else if('more'in d){drawList.n+=40;drawList()}
 else if('reload'in d){b.disabled=true;try{await load(1);render(1);toast('Đã tải dữ liệu mới nhất')}catch{b.disabled=false;toast('Không tải được, thử lại sau')}}
 else if(d.pick){const g=b.parentNode,on=[...g.querySelectorAll('[aria-pressed=true]')].map(x=>x.dataset.pick),n=on.includes(d.pick)?on.filter(i=>i!==d.pick):[...on,d.pick];if(n.length<2)return toast('Cần ít nhất 2 model');if(n.length>4)return toast('Tối đa 4 model');location.hash=`#/sosanh?nhom=${g.dataset.g}&m=${n.sort((a,b)=>a-b).join(',')}`}
 else if(b.id==='menu')menu(!nav.classList.contains('open'))
 else if(b.id==='theme'){setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')}
 else if(b.classList.contains('close'))$('#box').close();
 if(b.matches('a[href^="#/"]')){menu(false);if($('#q').value){$('#q').value='';if(b.getAttribute('href')===location.hash)render()}}});
$('#box').addEventListener('click',e=>{if(e.target.id==='box')e.target.close()});
document.addEventListener('click',e=>{if(!e.target.closest('#nav,#menu'))menu(false)});
for(const[t,go]of[['pointerover',1],['pointerout',0]])document.addEventListener(t,e=>{const v=e.target.closest?.('.tile,.strip button,.door,.ro,.dpic')?.querySelector('[data-hover]');if(!v||calm||e.pointerType==='touch')return;if(go)v.play().catch(()=>{});else if(!e.relatedTarget||!v.closest('.tile,button,.door,.ro,.dpic').contains(e.relatedTarget))v.pause()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('change',e=>{const k=e.target.dataset.f;if(k){F[k]=e.target.value;drawList.n=40;drawList()}});
document.addEventListener('submit',e=>{if(e.target.id!=='addlink')return;e.preventDefault();const f=new FormData(e.target),u=f.get('u').trim();if(!url(u))return toast('Link phải bắt đầu bằng https://');mine.unshift({u,n:f.get('n').trim()});store.set('links',mine);render(1);toast('Đã thêm link')});
// man cong vo tan: re chuot la troi, keo hat co da, phim mui ten
const flow={el:null,pos:0,v:0,aim:null,drag:null,go:null};
function layFlow(r){const c=r.children,n=c.length,W=c[0].offsetWidth,step=W+Math.max(14,W*.05),total=n*step,half=r.clientWidth/2;flow.step=step;
  for(let i=0;i<n;i++){let x=((i*step-flow.pos)%total+total*1.5)%total-total/2;const d=x/half,k=Math.max(-1.5,Math.min(1.5,d)),e=c[i],hide=Math.abs(x)>half+W;
    e.style.visibility=hide?'hidden':'';if(hide)continue;
    e.style.transform=`translate3d(${(half+x-W/2).toFixed(2)}px,0,${(k*k*130).toFixed(1)}px) rotateY(${(-k*24).toFixed(2)}deg)`;
    e.style.setProperty('--px',(-k*5).toFixed(2)+'%');e.style.setProperty('--dim',(1-Math.min(.55,Math.max(0,Math.abs(k)-.35)*.7)).toFixed(3))}}
const lapSee=new IntersectionObserver(a=>a.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.15});
function lapMove(){const a=document.querySelectorAll('.lap');if(!a.length||calm)return;const H=innerHeight;
  a.forEach((e,i)=>{const v=e.querySelector('video');if(v&&!v.dataset.see){v.dataset.see=1;lapSee.observe(v)}
    const n=a[i+1],t=e.getBoundingClientRect().top,k=n?Math.max(0,Math.min(1,1-(n.getBoundingClientRect().top-64)/(H-64))):0,c=Math.max(0,Math.min(1,(t-64)/(H-64)));
    if(e._k!==k){e._k=k;e.style.setProperty('--k',k.toFixed(4))}if(e._c!==c){e._c=c;e.style.setProperty('--c',c.toFixed(4))}})}
let tick0=0;
function tick(n){const dt=Math.min(40,n-tick0)/1000;tick0=n;const r=$('.flow');
  if(r&&r.children.length){if(r!==flow.el){flow.el=r;flow.pos=0;flow.v=0;flow.aim=null;flow.go=null;layFlow(r)}
    const b=r.getBoundingClientRect();
    if(b.top<innerHeight&&b.bottom>0){
      if(!flow.drag){
        if(flow.go!==null){const g=flow.go-flow.pos;flow.pos+=g*(1-Math.exp(-dt*7));flow.v=0;if(Math.abs(g)<.5)flow.go=null}
        else{const want=r.querySelector('iframe')||calm?0:flow.aim===null?(r.contains(document.activeElement)?0:38):flow.aim;flow.v+=(want-flow.v)*(1-Math.exp(-dt*2.6));flow.pos+=flow.v*dt}}
      layFlow(r)}}
  lapMove();requestAnimationFrame(tick)}
requestAnimationFrame(tick);
// ten khong lo: re toi ten nao nen quet sang hinh do
function pickRo(r){if(r.classList.contains('on'))return;const g=r.parentNode;g.querySelectorAll('.was').forEach(k=>k.classList.remove('was'));const o=g.querySelector('.on');o?.classList.replace('on','was');o?.querySelector('video')?.pause();r.classList.add('on');if(!calm)r.querySelector('video')?.play().catch(()=>{})}
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const r=e.target.closest?.('.ro');if(r)pickRo(r)});
document.addEventListener('focusin',e=>{const r=e.target.closest('.ro');if(r&&r.matches(':focus-visible'))pickRo(r)});
// man cam ung: cham lan dau mo ra, cham lan hai moi vao bai
document.addEventListener('click',e=>{const k=e.target.closest?.('.door,.ro');if(!k||e.pointerType!=='touch'||k.classList.contains('on'))return;e.preventDefault();e.stopImmediatePropagation();if(k.matches('.ro'))return pickRo(k);k.parentNode.querySelectorAll('.on').forEach(z=>z.classList.remove('on'));k.classList.add('on')},true);
// anh tin bat ra theo chuot
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const n=e.target.closest?.('.nr:not(.first)'),k=n?.querySelector('.peek');if(!k)return;const q=n.getBoundingClientRect();k.style.setProperty('--mx',(Math.min(q.width-k.offsetWidth*.55,Math.max(q.width*.42,e.clientX-q.left+60))-q.width).toFixed(0)+'px');k.style.setProperty('--my',((e.clientY-q.top-q.height/2)*.5).toFixed(0)+'px');k.style.setProperty('--rot',Math.max(-7,Math.min(7,(e.movementX||0)*.5-3)).toFixed(1)+'deg')});
document.addEventListener('pointermove',e=>{
  if(flow.drag){const f=flow.drag,dx=e.clientX-f.x;if(!f.moved&&Math.abs(dx)<6)return;if(!f.moved){f.moved=true;flow.el.classList.add('dragging')}const n=performance.now(),dt=Math.max(4,n-f.t);f.v=.7*f.v+.3*(f.px-e.clientX)/dt*1000;f.px=e.clientX;f.t=n;flow.pos=f.pos-dx;return}
  if(e.pointerType!=='mouse')return;const r=e.target.closest?.('.flow');
  if(!r){flow.aim=null;return}const k=(e.clientX/innerWidth-.5)*2,m=Math.max(0,Math.abs(k)-.28)/.72;flow.aim=Math.sign(k)*m*m*(3-2*m)*620});
document.documentElement.addEventListener('pointerleave',()=>flow.aim=null);
document.addEventListener('pointerdown',e=>{if(e.button||!e.target.closest('.flow'))return;flow.go=null;flow.drag={x:e.clientX,px:e.clientX,pos:flow.pos,t:performance.now(),v:0,moved:false}});
const eat=e=>{e.preventDefault();e.stopPropagation()};
function drop(){const f=flow.drag;if(!f)return;flow.drag=null;flow.el?.classList.remove('dragging');if(!f.moved)return;flow.v=performance.now()-f.t>90||calm?0:Math.max(-2600,Math.min(2600,f.v));addEventListener('click',eat,true);setTimeout(()=>removeEventListener('click',eat,true),0)}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('blur',drop);
document.addEventListener('dragstart',e=>{if(e.target.closest('.flow'))e.preventDefault()});
document.addEventListener('wheel',e=>{if(e.target.closest('.flow')&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();flow.go=null;flow.pos+=e.deltaX}},{passive:false});
document.addEventListener('keydown',e=>{const r=e.target.closest?.('.flow'),k={ArrowRight:1,ArrowLeft:-1}[e.key];if(r&&k){e.preventDefault();flow.go=Math.round((flow.go??flow.pos)/flow.step+k)*flow.step}});
document.addEventListener('focusin',e=>{const r=e.target.closest('.flow'),c=e.target.closest('.mini');if(!r||!c||!e.target.matches(':focus-visible'))return;r.scrollLeft=0;const n=r.children.length,i=[...r.children].indexOf(c),t=n*flow.step;let d=((i*flow.step-flow.pos)%t+t*1.5)%t-t/2;flow.go=flow.pos+d});
// chuot: mat nuoc gon song tren anh, anh nghieng, chieu sau khung lon
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!calm){
  const NS='http://www.w3.org/2000/svg',N=9,mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
  // ban do gon song: huong day pixel nam trong kenh do va xanh la
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=(x-127.5)/127.5,v=(y-127.5)/127.5,r=Math.hypot(u,v),i=(y*256+x)*4,e=r<1?Math.sin(Math.PI*Math.min(1,r*1.02))**1.4:0,w=Math.sin(r*Math.PI*2.5);im.data[i]=127.5+127.5*w*u/(r||1);im.data[i+1]=127.5+127.5*w*v/(r||1);im.data[i+2]=128;im.data[i+3]=255*Math.max(0,e)}
  g.putImageData(im,0,0);const map=c.toDataURL();
  const svg=mk('svg',{width:0,height:0,'aria-hidden':'true'},document.body);svg.classList.add('water');
  const f=mk('filter',{id:'water',filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB',x:0,y:0},svg);
  const flood=mk('feFlood',{'flood-color':'rgb(128,128,128)',result:'flat'},f),drops=[];
  for(let i=0;i<N;i++){const img=mk('feImage',{href:map,preserveAspectRatio:'none',x:0,y:0,width:1,height:1,result:'i'+i},f),m=mk('feColorMatrix',{in:'i'+i,type:'matrix',values:'1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 0',x:0,y:0,width:1,height:1,result:'d'+i},f);drops.push({img,m,t:9})}
  const mg=mk('feMerge',{result:'map'},f);mk('feMergeNode',{in:'flat'},mg);drops.forEach((_,i)=>mk('feMergeNode',{in:'d'+i},mg));
  const push=mk('feDisplacementMap',{in:'SourceGraphic',in2:'map',xChannelSelector:'R',yChannelSelector:'G',scale:40},f);
  let mx=innerWidth/2,my=innerHeight/2,px=0,py=0,hot=null,wet=null,lx=0,ly=0,next=0,prev=0,size=1;
  const dry=()=>{if(wet){wet.style.filter='';wet=null}drops.forEach(d=>d.t=9)};
  const surface=t=>{const s=t.closest('.stage');if(s)return s.classList.contains('playing')?null:s.querySelector('.screen>:not(.leave)');const m=t.closest('.media,.door,.lap,.pn,.dpic,.big');return m&&!m.querySelector('iframe,video[controls]')?m.querySelector('img,video'):null};
  const drop1=(e,k)=>{const q=wet.getBoundingClientRect(),d=drops[next=(next+1)%N];d.x=(e.clientX-q.left)/q.width*wet.offsetWidth;d.y=(e.clientY-q.top)/q.height*wet.offsetHeight;d.t=0;d.k=k};
  document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;const t=e.target.closest?e.target:document.body,s=flow.drag?.moved?null:surface(t);
    if(s!==wet){dry();if(s&&s.offsetWidth){wet=s;const W=s.offsetWidth,H=s.offsetHeight;size=Math.max(.75,Math.min(1.7,W/620));f.setAttribute('width',W);f.setAttribute('height',H);push.setAttribute('scale',(23*size).toFixed(1));s.style.filter='url(#water)';lx=mx;ly=my;drop1(e,1)}}
    else if(wet){const d=Math.hypot(mx-lx,my-ly);if(d>30){lx=mx;ly=my;drop1(e,Math.min(1,.45+d/110))}}
    const m=t.closest('.tile .media,.gallery .media');if(hot&&hot!==m){hot.style.removeProperty('--rx');hot.style.removeProperty('--ry');hot.classList.remove('lit')}hot=m&&!m.closest('.flow')&&!m.querySelector('iframe,video[controls]')?m:null;
    if(hot){const q=hot.getBoundingClientRect();hot.classList.add('lit');hot.style.setProperty('--ry',(((mx-q.left)/q.width-.5)*6).toFixed(2)+'deg');hot.style.setProperty('--rx',((.5-(my-q.top)/q.height)*6).toFixed(2)+'deg')}
    const dr=t.closest('.door');if(dr&&!dr.classList.contains('on')){dr.parentNode.querySelectorAll('.on').forEach(k=>k.classList.remove('on'));dr.classList.add('on')}});
  document.addEventListener('pointerdown',e=>{if(wet)drop1(e,1.3)});
  const loop=n=>{const dt=Math.min(.05,(n-prev)/1000);prev=n;
    if(wet){if(!wet.isConnected)dry();else{if(wet.offsetWidth!==+f.getAttribute('width')){f.setAttribute('width',wet.offsetWidth);f.setAttribute('height',wet.offsetHeight)}
      let live=0;for(const d of drops){if(d.t>=1.5){if(d.on){d.on=0;d.m.setAttribute('values','1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 0')}continue}
        d.t+=dt;live=1;d.on=1;const p=Math.min(1,d.t/1.5),R=(34+165*(1-(1-p)**2.2))*size,a=Math.min(1,p*9)*(1-p)**1.7*d.k;for(const el of[d.img,d.m]){el.setAttribute('x',(d.x-R).toFixed(1));el.setAttribute('y',(d.y-R).toFixed(1));el.setAttribute('width',(2*R).toFixed(1));el.setAttribute('height',(2*R).toFixed(1))}d.m.setAttribute('values',`1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${Math.min(1,a).toFixed(3)} 0`)}
      const want=live?'url(#water)':'';if((wet.style.filter!=='')!==!!live)wet.style.filter=want}}
    const s=$('.stage');if(s&&s.getBoundingClientRect().bottom>0){px+=((mx/innerWidth-.5)-px)*.06;py+=((my/innerHeight-.5)-py)*.06;s.style.setProperty('--dx',(-px*34).toFixed(2)+'px');s.style.setProperty('--dy',(-py*24).toFixed(2)+'px')}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
document.addEventListener('focusin',e=>{const k=e.target.closest('.door');if(k){k.parentNode.querySelectorAll('.on').forEach(z=>z.classList.remove('on'));k.classList.add('on')}});
// khung lon tu chuyen canh, dung khi nguoi xem tu chon
let auto=!calm,left=9000,prev=performance.now();
setInterval(()=>{const n=performance.now(),dt=n-prev;prev=n;const s=$('.strip')&&$('.stage'),on=$('.strip [aria-pressed=true]');if(!s||!auto||document.hidden||s.classList.contains('playing')||s.matches(':hover,:focus-within')||s.getBoundingClientRect().bottom<200)return;left-=dt;on?.style.setProperty('--p',Math.max(0,1-left/9000));if(left<=0){left=9000;pickScene((scene+1)%scenes().length)}},100);
function pickScene(i,ev){scene=i;const t=document.createElement('div');t.innerHTML=stage();const old=$('.stage'),neu=$('.stage',t);if(!calm){const g=$('.screen',old).firstElementChild;if(g){g.classList.add('leave',ev?'iris':'slats');if(ev){const q=old.getBoundingClientRect();g.style.setProperty('--ix',(ev.clientX||q.left+q.width/2)-q.left+'px');g.style.setProperty('--iy',Math.min(q.height,(ev.clientY||q.bottom)-q.top)+'px')}neu.querySelector('.screen').append(g);g.addEventListener('animationend',()=>g.remove(),{once:true});setTimeout(()=>g.remove(),1500)}}old.replaceWith(neu);document.querySelectorAll('[data-scene]').forEach(x=>{x.setAttribute('aria-pressed',+x.dataset.scene===i);x.style.removeProperty('--p')});bad(neu);fx(neu,i)}
let st;$('#q').addEventListener('input',()=>{clearTimeout(st);st=setTimeout(()=>render(1),160)});
let shot=null;
addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#/bai/"]');shot=a?(a.closest('.tile')?.querySelector('.media')||(a.matches('.door')?a:null)||(a.closest('.stage')&&$('.screen'))):null;const st=document.documentElement.style;st.setProperty('--cx',(e.clientX||innerWidth/2)+'px');st.setProperty('--cy',(e.clientY||0)+'px')},true);
addEventListener('hashchange',()=>{const go=()=>render(location.hash.includes('?')&&last==='sosanh');if(calm||!document.startViewTransition||document.hidden)return go();if(shot?.isConnected)shot.style.viewTransitionName='shot';const had=shot;shot=null;document.documentElement.classList.toggle('morph',!!had);let to;const t=document.startViewTransition(()=>{go();to=had&&$('.article .screen');if(to)to.style.viewTransitionName='shot'});t.ready.catch(()=>{});t.finished.finally(()=>{if(to)to.style.viewTransitionName=''})});
load().then(()=>render()).catch(()=>{main.innerHTML=head('Chưa tải được dữ liệu','Kiểm tra mạng rồi tải lại trang. Nếu vẫn lỗi, xem lần chạy gần nhất trên GitHub.')});

// con thuyen: mui thuyen la diem bam, duoi thuyen re song
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!calm){
  const b=document.createElement('div');b.id='boat';b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="0 0 48 66"><defs><linearGradient id="bh" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#7a4a26"/><stop offset=".5" stop-color="#c98d56"/><stop offset="1" stop-color="#7a4a26"/></linearGradient><linearGradient id="bs" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#d9f3ff"/><stop offset="1" stop-color="#62b8ff"/></linearGradient></defs><path d="M24 1C33 15 36 30 34 50Q33 61 24 63 15 61 14 50C12 30 15 15 24 1Z" fill="url(#bh)" stroke="#fff" stroke-width="2"/><path d="M24 14C29 24 30.500 36 29 50Q24 54 19 50C17.500 36 19 24 24 14Z" fill="#5a3216"/><path d="M19 40h10M18.500 47h11" stroke="#c98d56" stroke-width="2"/><g class="sail"><path d="M4 33Q24 15 44 33 35 30 24 31 13 30 4 33Z" fill="url(#bs)" stroke="#0a4a94" stroke-width="1.400" stroke-linejoin="round"/><path d="M14 26.500Q17 28 16.500 30.800M24 24v7M34 26.500Q31 28 31.500 30.800" fill="none" stroke="#5aaef5" stroke-width="1.200"/></g><circle cx="24" cy="31" r="2.200" fill="#5a3216"/></svg>';
  const w=document.createElement('canvas');w.id='wake';w.setAttribute('aria-hidden','true');document.body.append(w,b);
  const g=w.getContext('2d'),sail=b.querySelector('.sail'),fitW=()=>{w.width=innerWidth;w.height=innerHeight};fitW();addEventListener('resize',fitW);
  let x=-99,y=-99,lx=x,ly=y,vx=0,vy=0,a=-.5,turn=0,t0=0,on=false,still=0,dirty=false,hx=0,hy=0;const trail=[],ring=[];
  const show=v=>{if(v===on)return;on=v;b.classList.toggle('on',v);document.documentElement.classList.toggle('sail',v);if(!v)trail.length=0};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return show(false);if(!on){lx=e.clientX;ly=e.clientY;hx=lx;hy=ly}x=e.clientX;y=e.clientY;const t=e.target.closest?e.target:document.body;show(!t.closest('input,select,textarea,iframe,dialog'));b.classList.toggle('go',!!t.closest('a,button,summary,label'))},{passive:true});
  document.addEventListener('pointerover',e=>{if(e.target.matches?.('iframe'))show(false)});document.documentElement.addEventListener('pointerleave',()=>show(false));
  addEventListener('pointerdown',e=>{if(on)ring.push({x:e.clientX,y:e.clientY,t:performance.now(),r:46},{x:e.clientX,y:e.clientY,t:performance.now()+130,r:30})});
  const step=n=>{const dt=Math.min(.05,(n-t0)/1000)||.016;t0=n;
    if(on){const k=1-Math.exp(-dt*14);vx+=((x-lx)/dt-vx)*k;vy+=((y-ly)/dt-vy)*k;lx=x;ly=y;const v=Math.hypot(vx,vy);
      if(v>70){const want=Math.atan2(vy,vx)+Math.PI/2;let d=(want-a+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;d-=Math.PI;const m=d*(1-Math.exp(-dt*Math.min(12,3+v/90)));a+=m;turn+=(m/dt-turn)*.1;still=n}else turn*=.94;
      const sway=Math.sin(n/620)*.07+Math.sin(n/1010)*.04;b.style.transform=`translate3d(${x}px,${y}px,0) rotate(${(a+sway).toFixed(3)}rad)`;
      sail.style.transform=`rotate(${Math.max(-26,Math.min(26,-turn*7)).toFixed(1)}deg)`;
      const sx=x-Math.sin(a)*42,sy=y+Math.cos(a)*42;
      if(v>70&&Math.hypot(sx-hx,sy-hy)>7){trail.push({x:sx,y:sy,nx:Math.cos(a),ny:Math.sin(a),t:n,s:Math.min(1,v/900)});hx=sx;hy=sy;if(trail.length>110)trail.shift()}
      if(n-still>1500){still=n-100;ring.push({x:x-Math.sin(a)*20,y:y+Math.cos(a)*20,t:n,r:34})}}
    while(trail.length&&n-trail[0].t>1500)trail.shift();while(ring.length&&n-ring[0].t>1400)ring.shift();
    if(trail.length||ring.length||dirty){g.clearRect(0,0,w.width,w.height);dirty=trail.length||ring.length;const C=document.documentElement.dataset.theme==='light'?'30,120,210':'190,236,255';g.lineCap='round';
      for(let i=1;i<trail.length;i++){const p=trail[i-1],q=trail[i],u=(n-q.t)/1500,up=Math.min(1,(n-p.t)/1500);if(Math.hypot(p.x-q.x,p.y-q.y)>90)continue;const f=(1-u)**2;
        for(const e of[-1,1]){const op=e*(5+up*(16+44*p.s)),oq=e*(5+u*(16+44*q.s));g.strokeStyle=`rgba(${C},${(f*(.28+.42*q.s)).toFixed(3)})`;g.lineWidth=1+f*1.8;g.beginPath();g.moveTo(p.x+p.nx*op,p.y+p.ny*op);g.lineTo(q.x+q.nx*oq,q.y+q.ny*oq);g.stroke()}
        g.strokeStyle=`rgba(${C},${(f*f*.2).toFixed(3)})`;g.lineWidth=9*f+1;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
      for(const r of ring){const u=(n-r.t)/1200;if(u<0||u>1)continue;g.strokeStyle=`rgba(${C},${((1-u)**2*.6).toFixed(3)})`;g.lineWidth=1.6;g.beginPath();g.ellipse(r.x,r.y,4+r.r*u,(4+r.r*u)*.8,0,0,7);g.stroke()}}
    requestAnimationFrame(step)};requestAnimationFrame(step)}
