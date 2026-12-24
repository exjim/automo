// 시험판: 관리 서버(server.js)의 /api 를 휴대폰 안에서 흉내 낸다. 화면(index.html)은 서버의 admin.html 그대로다.
const CACHE='ramen-test-v3';
const FILES=['./','index.html','wireframe.html','manifest.webmanifest','icon-192.png',1,2,3].flatMap(f=>typeof f==='number'?[`sample${f}.mp4`,`thumb${f}.jpg`]:[f]);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));

// ---------- 저장 (IndexedDB) ----------
const idb=new Promise((ok,bad)=>{const r=indexedDB.open('ramen-test',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
const tx=async(mode,f)=>{const d=await idb;return new Promise((ok,bad)=>{const t=d.transaction('kv',mode),r=f(t.objectStore('kv'));t.oncomplete=()=>ok(r.result);t.onerror=()=>bad(t.error)})};
const get=k=>tx('readonly',s=>s.get(k)),put=(k,v)=>tx('readwrite',s=>s.put(v,k)),del=k=>tx('readwrite',s=>s.delete(k));
const now=()=>new Date().toISOString(),newId=()=>[...crypto.getRandomValues(new Uint8Array(4))].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',s instanceof ArrayBuffer?s:new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function fresh(){
  const ads=[['얼큰 라면',1],['치즈 토핑',2],['시원한 음료',3]].map(([name,n])=>({id:'0000000'+n,sample:n,name,status:'ready',created:now(),srcW:1280,srcH:800,srcDur:5,duration:5,size:120000,proxy:true,thumb:true,fit:'fit',edit:{start:0,end:0,volume:1,fit:'auto',rotate:0}}));
  const ids=ads.map(a=>a.id);
  return {session:null,ads,users:[],releases:[],reports:[],commands:{},
    stores:[{id:'default',name:'기본',code:'S001',ads:[],offered:[]},{id:'aaaaaaaa',name:'강남점',code:'S002',ads:ids.slice(0,2),offered:ids}],
    devices:[{id:'SIM01',name:'강남점 1번(가상)',storeId:'aaaaaaaa',version:'1.0.0',freeBytes:3e9,lastSeen:now(),playing:false,adId:null,volume:50}]};
}
const json=(o,code=200)=>new Response(JSON.stringify(o),{status:code,headers:{'Content-Type':'application/json'}});
const err=(m,code=400)=>json({error:m},code);
const pub=u=>({id:u.id,role:u.role,name:u.name||'',storeId:u.storeId||null,created:u.created,mustChange:!!u.mustChange});
const mkUser=async(id,pw,role,storeId,name,mustChange)=>({id,role,storeId,name,hash:await sha(id+'|'+pw),created:now(),mustChange});

async function api(req,p,q){
  const D=await get('db')||fresh(), m=req.method, body=async()=>await req.json().catch(()=>({}));
  const save=async o=>{await put('db',D);return o instanceof Response?o:json(o)};
  const by=(l,id)=>l.find(x=>x.id===id);
  if(p==='/api/demo/status')return json({ready:D.users.length>0});
  if(p==='/api/demo/setup'&&m==='POST'){const b=await body();
    if(D.users.length)return err('이미 설정됨',409);
    if(!b.a||!b.v||b.a===b.v||(b.ap||'').length<6||(b.vp||'').length<6)return err('아이디는 서로 다르게, 비밀번호는 6자 이상');
    D.users=[await mkUser(b.a,b.ap,'admin',undefined,'',false),await mkUser(b.v,b.vp,'store','aaaaaaaa','',false)];return save({ok:true})}
  if(p==='/api/demo/reset'){await tx('readwrite',s=>s.clear());return json({ok:true})}
  if(p==='/api/login'){const b=await body(),u=by(D.users,String(b.id||'').trim());
    if(!u||u.hash!==await sha(u.id+'|'+b.password))return err('아이디 또는 비밀번호가 맞지 않습니다',401);
    D.session=u.id;return save(pub(u))}
  if(p==='/api/logout'){D.session=null;return save({ok:true})}
  const me=by(D.users,D.session); if(!me)return err('login',401);
  const admin=me.role==='admin', mine=admin?null:by(D.stores,me.storeId);
  const ready=ids=>ids.map(id=>by(D.ads,id)).filter(a=>a&&a.status==='ready');
  const poolIds=s=>[...new Set([...s.ads,...s.offered,...D.ads.filter(a=>a.ownerStoreId===s.id).map(a=>a.id)])];
  const log=(kind,o)=>{D.reports.unshift({at:now(),kind,...o});D.reports.length=Math.min(D.reports.length,300)};
  let x;
  if(p==='/api/state'){
    const out={me:pub(me),adExt:'.mov',ads:admin?D.ads:ready(mine.ads),releases:D.releases.filter(r=>r.active)};
    if(mine){out.store={id:mine.id,name:mine.name,code:mine.code,ads:mine.ads,request:mine.request||null};out.pool=poolIds(mine).map(id=>by(D.ads,id)).filter(Boolean)}
    else Object.assign(out,{releases:D.releases,stores:D.stores,devices:D.devices,users:D.users.map(pub),disk:{used:D.ads.concat(D.releases).reduce((n,a)=>n+(a.size||0),0),free:40*1024**3}});
    return json(out)}
  if(p==='/api/me/password'){const b=await body();
    if(me.hash!==await sha(me.id+'|'+b.old))return err('현재 비밀번호 불일치');
    if(String(b.password||'').length<6)return err('새 비밀번호는 6자 이상');
    me.hash=await sha(me.id+'|'+b.password);delete me.mustChange;return save({ok:true})}

  // ---- 조각 업로드 ----
  if(p==='/api/uploads'&&m==='POST'){const b=await body();
    if((b.kind==='release'||b.kind==='ad')&&!admin)return err('관리자 권한 필요',403);
    if(b.size>200*1048576)return err('시험판은 파일당 200MB 까지',413);
    const id=newId();await put('up:'+id,{meta:b,by:me.id,parts:[],received:0});return json({id,received:0})}
  if(x=/^\/api\/uploads\/([a-f0-9]{8})$/.exec(p)){const u=await get('up:'+x[1]);
    if(!u||u.by!==me.id)return err('not found',404);
    if(m==='GET')return json({received:u.received,done:false});
    const chunk=await req.blob();u.parts.push(chunk);u.received+=chunk.size;
    if(u.received<u.meta.size){await put('up:'+x[1],u);return json({received:u.received,done:false})}
    const b=u.meta,file=new Blob(u.parts);await del('up:'+x[1]);
    if(b.kind==='release'){
      if(!b.version)return err('버전을 넣어 주세요 (시험판은 파일 안의 값을 읽지 않음)');
      D.releases.push({id:newId(),product:b.product||'',version:b.version,notes:b.notes||'',created:now(),active:false,size:file.size,sha256:await sha(await file.arrayBuffer())});
    }else{
      const a={id:newId(),name:String(b.name||'광고').slice(0,80),status:'ready',created:now(),srcW:b.w||1280,srcH:b.h||800,srcDur:b.dur||10,duration:b.dur||10,size:file.size,proxy:true,thumb:!!b.thumb,fit:(b.h||800)>(b.w||1280)?'fill':'fit',edit:{start:0,end:0,volume:1,fit:'auto',rotate:0}};
      await put('file:'+a.id,file.slice(0,file.size,'video/mp4'));
      if(b.thumb)await put('thumb:'+a.id,await (await fetch(b.thumb)).blob());
      if(mine)a.ownerStoreId=mine.id;D.ads.push(a)}
    return save({received:u.received,done:true})}

  // ---- 광고 파일 ----
  if(x=/^\/api\/ads\/([a-f0-9]{8})\/(preview|thumb|file)$/.exec(p)){
    const a=by(D.ads,x[1]);if(!a||(!admin&&!poolIds(mine).includes(a.id)))return err('not found',404);
    const blob=a.sample?await (await caches.match(x[2]==='thumb'?`thumb${a.sample}.jpg`:`sample${a.sample}.mp4`,{ignoreSearch:true})).blob():await get((x[2]==='thumb'?'thumb:':'file:')+a.id);
    if(!blob)return err('not found',404);
    const type=x[2]==='thumb'?'image/jpeg':'video/mp4', r=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');
    if(!r)return new Response(blob,{headers:{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':blob.size}});
    const s=+r[1],e=r[2]?Math.min(+r[2],blob.size-1):blob.size-1;
    return new Response(blob.slice(s,e+1),{status:206,headers:{'Content-Type':type,'Content-Range':`bytes ${s}-${e}/${blob.size}`,'Content-Length':e-s+1,'Accept-Ranges':'bytes'}})}

  // ---- 매장(업체) 계정 ----
  if(mine&&(x=/^\/api\/my\/ads\/([a-f0-9]{8})$/.exec(p))&&m==='DELETE'){const a=by(D.ads,x[1]);
    if(!a||a.ownerStoreId!==mine.id)return err('not found',404);
    if(mine.ads.includes(a.id))return err('송출 중인 광고는 삭제 불가(편성 제외 승인 후 삭제)',409);
    D.ads=D.ads.filter(v=>v!==a);if(mine.request)mine.request.ads=mine.request.ads.filter(i=>i!==a.id);await del('file:'+a.id);return save({ok:true})}
  if(mine&&p==='/api/my/request'){const b=await body(),pool=new Set(poolIds(mine));
    mine.request={ads:[...new Set(b.ads||[])].filter(id=>pool.has(id)),status:'pending',reason:'',at:now(),by:me.id};return save(mine.request)}
  if(!admin)return err('관리자 권한 필요',403);

  // ---- 관리자 ----
  if(x=/^\/api\/requests\/(default|[a-f0-9]{8})$/.exec(p)){const s=by(D.stores,x[1]),b=await body();
    if(!s||!s.request||s.request.status!=='pending')return err('대기 중인 요청이 없습니다',404);
    if(b.approve){s.ads=s.request.ads.slice();s.request.status='approved'}else{s.request.status='rejected';s.request.reason=String(b.reason||'')}
    return save(s.request)}
  if(x=/^\/api\/stores\/(default|[a-f0-9]{8})\/code$/.exec(p)){const s=by(D.stores,x[1]);return json({store:s.code,code:String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0'),minutes:10})}
  if(p==='/api/stores'&&m==='POST'){const b=await body(),s={id:newId(),name:String(b.name||'새 매장'),code:'S'+String(D.stores.length+1).padStart(3,'0'),ads:[],offered:[]};D.stores.push(s);return save(s)}
  if(x=/^\/api\/stores\/(default|[a-f0-9]{8})$/.exec(p)){const s=by(D.stores,x[1]);if(!s)return err('not found',404);
    if(m==='PUT'){const b=await body();if(b.name)s.name=b.name;if(b.ads){s.ads=[...new Set(b.ads)].filter(id=>by(D.ads,id));s.offered=[...new Set([...s.offered,...s.ads])]}return save(s)}
    if(s.id==='default')return err('기본 매장은 지울 수 없습니다',409);
    D.devices.forEach(d=>{if(d.storeId===s.id)d.storeId='default'});D.users=D.users.filter(u=>u.storeId!==s.id);D.stores=D.stores.filter(v=>v!==s);return save({ok:true})}
  if((x=/^\/api\/ads\/([a-f0-9]{8})(\/edit)?$/.exec(p))){const a=by(D.ads,x[1]);if(!a)return err('not found',404);
    if(x[2]){a.edit=await body();a.fit=a.edit.fit==='auto'?(a.srcH>a.srcW?'fill':'fit'):a.edit.fit;a.duration=Math.round(((a.edit.end||a.srcDur)-a.edit.start)*10)/10;return save(a)}
    if(m==='PATCH'){const b=await body();if(b.name)a.name=b.name;return save(a)}
    D.ads=D.ads.filter(v=>v!==a);D.stores.forEach(s=>{s.ads=s.ads.filter(i=>i!==a.id);s.offered=s.offered.filter(i=>i!==a.id)});await del('file:'+a.id);return save({ok:true})}
  if(x=/^\/api\/devices\/([\w.:-]+)$/.exec(p)){const d=by(D.devices,decodeURIComponent(x[1]));if(!d)return err('not found',404);
    if(m==='DELETE'){D.devices=D.devices.filter(v=>v!==d);return save({ok:true})}
    const b=await body();if('name' in b)d.name=b.name;if(b.storeId)d.storeId=b.storeId;return save(d)}
  if(p==='/api/users'&&m==='POST'){const b=await body();
    if(!/^[\w.-]{2,32}$/.test(b.id||''))return err('아이디는 영문·숫자 2~32자');if(by(D.users,b.id))return err('이미 있는 아이디입니다',409);
    if((b.password||'').length<6)return err('비밀번호는 6자 이상');
    D.users.push(await mkUser(b.id,b.password,b.role==='admin'?'admin':'store',b.role==='admin'?undefined:b.storeId,b.name||'',true));return save({ok:true})}
  if(x=/^\/api\/users\/([\w.-]+)$/.exec(p)){const u=by(D.users,x[1]);if(!u)return err('not found',404);
    if(m==='DELETE'){if(u===me)return err('지금 로그인한 계정은 지울 수 없습니다',409);D.users=D.users.filter(v=>v!==u);return save({ok:true})}
    const b=await body();if(b.storeId)u.storeId=b.storeId;if(b.password){if(b.password.length<6)return err('비밀번호는 6자 이상');u.hash=await sha(u.id+'|'+b.password);if(u!==me)u.mustChange=true}return save(pub(u))}
  if(x=/^\/api\/releases\/([a-f0-9]{8})$/.exec(p)){const r=by(D.releases,x[1]);if(!r)return err('not found',404);
    if(m==='DELETE'){D.releases=D.releases.filter(v=>v!==r);return save({ok:true})}
    const b=await body();if(b.active)D.releases.forEach(v=>{if(v.product===r.product)v.active=false});r.active=!!b.active;return save(r)}
  if(p==='/api/reports')return json(D.reports);

  // ---- 원격 실행 (server 쪽 control.js 와 같은 주소) ----
  if(p==='/api/control/devices')return json({role:me.role,devices:D.devices.map(d=>({id:d.id,name:d.name,store:(by(D.stores,d.storeId)||D.stores[0]).name,version:d.version,online:true,linked:true,
    state:{playing:d.playing,adId:d.adId,volume:d.volume},ads:ready((by(D.stores,d.storeId)||D.stores[0]).ads).map(a=>({id:a.id,name:a.name}))}))});
  if(x=/^\/api\/control\/devices\/([\w.:-]+)\/command$/.exec(p)){const d=by(D.devices,decodeURIComponent(x[1])),b=await body();if(!d)return err('not found',404);
    const ads=ready((by(D.stores,d.storeId)||D.stores[0]).ads),arg=b.args||{};let note='';
    if(b.name==='play'){if(!ads.some(a=>a.id===arg.adId))return err('이 매장에 편성된 광고가 아닙니다');d.playing=true;d.adId=arg.adId}
    else if(b.name==='play_all'){if(!ads.length)return err('편성 광고 없음');d.playing=true;d.adId=null}
    else if(b.name==='stop')d.playing=false;
    else if(b.name==='volume')d.volume=Math.min(100,Math.max(0,arg.level|0));
    else if(b.name==='upgrade'){const r=D.releases.find(v=>v.active);if(!r||r.version===d.version)return err('배포 중인 새 버전이 없습니다');d.version=r.version;d.playing=false;note=r.version}
    else if(b.name==='reboot')d.playing=false;
    else if(b.name!=='sync_ads')return err('허용되지 않은 명령');
    d.lastSeen=now();const id=newId()+newId();D.commands={[id]:{status:'done'}};
    log('control',{device:d.id,result:'ok',command:b.name,by:me.id,version:note||undefined});return save({id,status:'sent'})}
  if(x=/^\/api\/control\/commands\/([a-f0-9]{16})$/.exec(p))return json(D.commands[x[1]]||{status:'expired'});
  return err('시험판에서 지원하지 않는 기능',404);
}
let chain=Promise.resolve(); // 저장이 겹치지 않게 한 번에 하나씩
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const i=u.pathname.indexOf('/api/');
  if(i>=0){const run=()=>api(e.request,u.pathname.slice(i),u.searchParams).catch(x=>err(String(x.message||x),500));
    const r=chain.then(run);chain=r.catch(()=>{});return e.respondWith(r)}
  if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.status===200){const c=r.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
