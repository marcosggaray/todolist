/* To Do List · pestaña «Notas»: libretas y PDF anotables (estilo GoodNotes / Notability).
   Este archivo solo se descarga al abrir la pestaña Notas; las librerías de PDF/PowerPoint solo cuando hacen falta. */
(()=>{
'use strict';
const LIB={
  pdf:['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e'],
  worker:['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js','sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2'],
  fonts:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/', cmaps:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
  pdflib:['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI'],
  pptx:['https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ'],
};
let pdfP=null;
function needPdf(){ return pdfP ||= (async()=>{ await loadScript(LIB.pdf[0],LIB.pdf[1]);
  const r=await fetch(LIB.worker[0],{integrity:LIB.worker[1],mode:'cors'}); if(!r.ok) throw new Error('worker');
  pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([await r.text()],{type:'text/javascript'})); return pdfjsLib; })().catch(e=>{ pdfP=null; throw e; }); }

/* ---------- constantes ---------- */
const A4=[595,842];
const TPL={blank:'En blanco',lined:'Rayas',grid:'Cuadrícula',dots:'Puntos',cornell:'Cornell'};
const PAPER={w:'#ffffff',c:'#fbf6e9',g:'#f4f4f2'};
const COLORS=['#1d1d1f','#1f5fd1','#d0312d','#1e8e3e','#f29900','#8e44ad','#ffffff'];
const HLCOLORS=['#ffe14d','#7ee081','#7cc7ff','#ff9ecb','#ffb74d'];
const WID={pen:[1.2,2.2,4],hl:[9,15,24],shape:[1.2,2.2,4],er:[8,16,32]};
const IC={
  back:'<path d="m15 5-7 7 7 7"/>', pen:'<path d="M4 20l4-1L19 8l-3-3L5 16l-1 4Z"/><path d="m14 7 3 3"/>',
  hl:'<path d="m9 15-4 4h5l2-2"/><path d="M8 13l7-7 4 4-7 7-4-4Z"/>', er:'<path d="M7 20h11"/><path d="M4.6 14.6 13 6.2a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8L10 19H7l-2.4-2.4a1.7 1.7 0 0 1 0-2Z"/>',
  lasso:'<path d="M12 4c4.4 0 8 2.2 8 5s-3.6 5-8 5-8-2.2-8-5 3.6-5 8-5Z" stroke-dasharray="3 3"/><path d="M6 13c-1 2 0 4 2 4s2 2 1 3"/>', text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  hand:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v6M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.8 0-4.2-1.3-5.6-3.8L4 13.5a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
  shape:'<circle cx="8" cy="8" r="4"/><path d="M13 13h7v7h-7z"/>', img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  pages:'<rect x="4" y="3" width="11" height="14" rx="1.5"/><path d="M9 21h9.5A1.5 1.5 0 0 0 20 19.5V8"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', play:'<path d="M7 4v16l13-8Z"/>', pause:'<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9Z"/>',
  dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>', zin:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8v6M8 11h6"/>', zout:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M8 11h6"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>', find:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', up:'<path d="m6 15 6-6 6 6"/>', down:'<path d="m6 9 6 6 6-6"/>', check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};
const ic=(n,c='')=>`<svg class="nbi ${c}" viewBox="0 0 24 24">${IC[n]}</svg>`;

/* ---------- estado ---------- */
const NB={mode:'lib',id:null,doc:null,path:null,tool:ls.get('mgg.nb.tool','pen'),col:ls.get('mgg.nb.col',{pen:'#1d1d1f',hl:'#ffe14d',shape:'#1f5fd1',text:'#1d1d1f'}),wi:ls.get('mgg.nb.wi',{pen:1,hl:1,shape:1,er:1}),erMode:ls.get('mgg.nb.erm','stroke'),
  zoom:1,s:1,cur:0,undo:[],redo:[],sel:null,clip:null,saveT:null,dirty:false,q:'',folder:'',vw:'dir',sort:ls.get('mgg.nb.sort','upd'),rendered:new Map(),imgs:new Map(),pdfs:new Map(),rec:null,au:null,auOpen:false,penSeen:false,io:null,edit:true,fd:null};
const phone=()=>isMobile()||matchMedia('(pointer:coarse) and (max-height:500px)').matches; // también el móvil en horizontal
const metas=()=>all('nbook');
const meta=id=>{ const it=S.items.get(id); return it&&!it.deleted?it:null; };
const docPath=id=>`${S.uid}/nb/${id}.json`;
const newFile=ext=>`${S.uid}/nb/${uuid()}.${ext}`;
const fmtB=b=>b>=1048576?(b/1048576).toLocaleString('es-ES',{maximumFractionDigits:1})+' MB':Math.max(1,Math.round(b/1024))+' KB';
const fmtT=s=>{ s=Math.max(0,Math.floor(s)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; };
const r1=v=>Math.round(v*10)/10;

/* ---------- ficheros (IndexedDB + Supabase) ---------- */
async function getBlob(path){ let b=await IDB.get(path); if(!b&&S.cloud){ const {data,error}=await S.cloud.storage.from(BUCKET).download(path); if(!error&&data){ b=data; IDB.put(path,b); } } return b; }
async function putFile(path,blob){ try{ await IDB.put(path,blob); }catch(e){}
  if(!S.cloud) return; for(let i=0;i<3;i++){ try{ const {error}=await S.cloud.storage.from(BUCKET).upload(path,blob,{contentType:blob.type||'application/octet-stream',upsert:true}); if(!error){ ls.set('mgg.upq.'+S.uid,upq().filter(p=>p!==path)); return; } console.warn('subida',error); }catch(e){ console.warn('subida',e); } await new Promise(r=>setTimeout(r,800*(i+1))); }
  const q=upq(); if(!q.includes(path)) ls.set('mgg.upq.'+S.uid,[...q,path]); toast('Sin conexión: se subirá más tarde'); }
async function rmFiles(paths){ paths=paths.filter(Boolean); for(const p of [...paths]){ IDB.del(p); if(/\.pdf$/.test(p)){ IDB.del('txt:'+p); paths.push(txPath(p)); } } ls.set('mgg.upq.'+S.uid,upq().filter(p=>!paths.includes(p))); if(S.cloud&&paths.length){ try{ await S.cloud.storage.from(BUCKET).remove(paths); }catch(e){} } }
async function loadDoc(id){ const m=meta(id); const path=docPath(id); let doc=null; const b=await IDB.get(path); if(b){ try{ doc=JSON.parse(await b.text()); }catch(e){} }
  if((!doc||(m&&(m.data.rev||0)>(doc.rev||0)))&&S.cloud){ const {data,error}=await S.cloud.storage.from(BUCKET).download(path); if(!error&&data){ try{ const d2=JSON.parse(await data.text()); if(!doc||(d2.rev||0)>=(doc.rev||0)){ doc=d2; IDB.put(path,data); } }catch(e){} } }
  if(!doc&&m&&m.data.src){ try{ const lib=await needPdf(); const b=await getBlob(m.data.src); if(b){ const d=await lib.getDocument({data:new Uint8Array(await b.arrayBuffer()),standardFontDataUrl:LIB.fonts,cMapUrl:LIB.cmaps,cMapPacked:true,isEvalSupported:false}).promise; const pages=[];
      for(let i=0;i<d.numPages;i++){ const vp=(await d.getPage(i+1)).getViewport({scale:1}); pages.push({id:uuid(),w:r1(vp.width),h:r1(vp.height),bg:{t:'pdf',file:m.data.src,n:i},els:[]}); } doc={rev:m.data.rev||0,pages,recs:[],sizes:{[m.data.src]:b.size}}; NB.pdfs.set(m.data.src,Promise.resolve(d)); } }catch(e){ console.warn(e); } }
  if(!doc&&m&&(m.data.rev||0)>0) throw new Error('missing');
  if(!doc) doc={rev:0,pages:[{id:uuid(),w:A4[0],h:A4[1],bg:{t:'tpl',tpl:'blank',paper:'w'},els:[]}],recs:[]};
  doc.recs ||= []; for(const p of doc.pages) p.els ||= []; return doc; }
const WQ=new Map();
function writeDoc(id,doc,extra={}){ doc.rev=(doc.rev||0)+1; const json=JSON.stringify(doc), rev=doc.rev; const prev=WQ.get(id)||Promise.resolve(); const p=prev.then(()=>writeDoc1(id,doc,json,rev,extra)); WQ.set(id,p.catch(()=>{})); return p; }
async function writeDoc1(id,doc,json,rev,extra){ await putFile(docPath(id),new Blob([json],{type:'application/json'}));
  const fb=docFilesBytes(doc); if(meta(id)) update(id,{rev,updated:new Date().toISOString(),n:doc.pages.length,bytes:json.length+fb,...extra}); }
function docFiles(doc){ const s=new Set(); for(const p of doc.pages){ if(p.bg.file) s.add(p.bg.file); if(p.bg.path) s.add(p.bg.path); for(const e of p.els) if(e.t==='im') s.add(e.path); } for(const r of doc.recs||[]) s.add(r.path); return [...s]; }
function docFilesBytes(doc){ let n=0; const sz=doc.sizes||{}; for(const f of docFiles(doc)) n+=sz[f]||0; return n; }

/* ---------- dibujo ---------- */
function bboxOf(e){ if(e.t==='s'){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const p=e.p; for(let i=0;i<p.length;i+=3){ if(p[i]<x0) x0=p[i]; if(p[i]>x1) x1=p[i]; if(p[i+1]<y0) y0=p[i+1]; if(p[i+1]>y1) y1=p[i+1]; } const h=e.w/2+1; return [x0-h,y0-h,x1+h,y1+h]; }
  if(e.t==='tx'){ const [w,h]=txSize(e); return [e.x,e.y,e.x+w,e.y+h]; } return [e.x,e.y,e.x+e.w,e.y+e.h]; }
const _mx=document.createElement('canvas').getContext('2d');
const txFont=(fs,k=1)=>`${fs*k}px -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif`;
function txSize(e){ _mx.font=txFont(e.fs); const L=String(e.txt).split('\n'); return [Math.max(20,...L.map(l=>_mx.measureText(l).width))+2,L.length*e.fs*1.25]; }
function drawStroke(c,e,k,alpha=1){ const p=e.p, n=p.length/3; if(!n) return; c.save(); c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=e.c; c.fillStyle=e.c;
  if(e.k==='hl'){ c.globalAlpha=.38*alpha; c.globalCompositeOperation='multiply'; c.lineCap='butt'; c.lineWidth=e.w*k; c.beginPath(); c.moveTo(p[0]*k,p[1]*k); for(let i=3;i<p.length;i+=3) c.lineTo(p[i]*k,p[i+1]*k); if(n===1) c.lineTo(p[0]*k+.1,p[1]*k); c.stroke(); c.restore(); return; }
  c.globalAlpha=alpha; const vary=e.k==='pen'&&e.pr;
  if(n===1){ c.beginPath(); c.arc(p[0]*k,p[1]*k,Math.max(.6,e.w*k/2),0,7); c.fill(); c.restore(); return; }
  if(!vary){ c.lineWidth=e.w*k; c.beginPath(); c.moveTo(p[0]*k,p[1]*k); if(n===2) c.lineTo(p[3]*k,p[4]*k); else { for(let i=3;i<p.length-3;i+=3){ const mx=(p[i]+p[i+3])/2, my=(p[i+1]+p[i+4])/2; c.quadraticCurveTo(p[i]*k,p[i+1]*k,mx*k,my*k); } c.lineTo(p[p.length-3]*k,p[p.length-2]*k); } c.stroke(); c.restore(); return; }
  for(let i=3;i<p.length;i+=3){ const pr=(p[i-1]+p[i+2])/2; c.lineWidth=Math.max(.5,e.w*k*(.35+pr*1.3)); c.beginPath(); c.moveTo(p[i-3]*k,p[i-2]*k); c.lineTo(p[i]*k,p[i+1]*k); c.stroke(); } c.restore(); }
function drawText(c,e,k,alpha=1){ c.save(); c.globalAlpha=alpha; c.fillStyle=e.c; c.font=txFont(e.fs,k); c.textBaseline='top'; String(e.txt).split('\n').forEach((l,i)=>c.fillText(l,e.x*k,(e.y+i*e.fs*1.25)*k)); c.restore(); }
function imgOf(path,onload){ let o=NB.imgs.get(path); if(o) return o.ok?o.im:null; o={im:new Image(),ok:false}; NB.imgs.set(path,o); mediaSrc(path).then(u=>{ if(!u) return; o.im.onload=()=>{ o.ok=true; onload&&onload(); }; o.im.src=u; }); return null; }
async function imgReady(path){ const o=NB.imgs.get(path); if(o&&o.ok) return o.im; const u=await mediaSrc(path); if(!u) return null; const im=new Image(); await new Promise(r=>{ im.onload=r; im.onerror=r; im.src=u; }); NB.imgs.set(path,{im,ok:true}); return im; }
function renderInk(c,pg,k,opt={}){ const play=NB.au&&NB.au.rec&&!NB.au.el.paused||(NB.au&&NB.au.scrub), t=play?NB.au.el.currentTime*1000:0;
  for(const e of pg.els){ if(opt.skip&&opt.skip.has(e.id)) continue; const a=play&&e.rec===NB.au.rec&&e.tm>t?.18:1;
    if(e.t==='s') drawStroke(c,e,k,a); else if(e.t==='tx') drawText(c,e,k,a); else if(e.t==='im'){ const im=opt.imgs?opt.imgs.get(e.path):imgOf(e.path,()=>{ NB.rendered.delete(pg.id); paintVisible(); }); if(im){ c.save(); c.globalAlpha=a; c.drawImage(im,e.x*k,e.y*k,e.w*k,e.h*k); c.restore(); } } } }
function drawTpl(c,pg,k,W,H){ const bg=pg.bg; c.fillStyle=PAPER[bg.paper||'w']||'#fff'; c.fillRect(0,0,W,H); const t=bg.tpl; if(!t||t==='blank') return;
  c.save(); c.strokeStyle='#c9d4e3'; c.fillStyle='#b7c2d1'; c.lineWidth=Math.max(.5,.6*k); const w=pg.w, h=pg.h;
  const hl=y=>{ c.beginPath(); c.moveTo(0,y*k); c.lineTo(w*k,y*k); c.stroke(); }, vl=(x,y0=0,y1=h)=>{ c.beginPath(); c.moveTo(x*k,y0*k); c.lineTo(x*k,y1*k); c.stroke(); };
  if(t==='lined'){ for(let y=72;y<h-20;y+=24) hl(y); c.strokeStyle='#efb3b3'; vl(56); }
  else if(t==='grid'){ for(let y=20;y<h;y+=20) hl(y); for(let x=20;x<w;x+=20) vl(x); }
  else if(t==='dots'){ for(let y=20;y<h;y+=20) for(let x=20;x<w;x+=20){ c.beginPath(); c.arc(x*k,y*k,Math.max(.7,.9*k),0,7); c.fill(); } }
  else if(t==='cornell'){ const top=70, sum=h-150; for(let y=top+24;y<sum;y+=24) hl(y); c.strokeStyle='#9fb0c8'; c.lineWidth=Math.max(.8,1.1*k); hl(top); hl(sum); vl(150,top,sum); }
  c.restore(); }
async function pdfDoc(file){ let p=NB.pdfs.get(file); if(p) return p; p=(async()=>{ const lib=await needPdf(); const b=await getBlob(file); if(!b) throw new Error('No se encuentra el PDF'); return lib.getDocument({data:new Uint8Array(await b.arrayBuffer()),standardFontDataUrl:LIB.fonts,cMapUrl:LIB.cmaps,cMapPacked:true,isEvalSupported:false}).promise; })(); NB.pdfs.set(file,p); p.catch(()=>NB.pdfs.delete(file)); return p; }
async function renderBg(c,pg,k,W,H,tok,ox=0,oy=0){ const bg=pg.bg; // ox, oy: esquina del trozo que se pinta, en píxeles
  if(bg.t==='pdf'){ c.fillStyle='#fff'; c.fillRect(0,0,W,H); const d=await pdfDoc(bg.file); if(tok&&tok.dead) return; const page=await d.getPage(bg.n+1); if(tok&&tok.dead) return; const vp=page.getViewport({scale:k}); const task=page.render({canvasContext:c,viewport:vp,...(ox||oy?{transform:[1,0,0,1,-ox,-oy]}:{})}); if(tok) tok.task=task; try{ await task.promise; }catch(e){ if(e&&e.name==='RenderingCancelledException') return; throw e; } return; }
  if(bg.t==='img'){ c.fillStyle='#fff'; c.fillRect(0,0,W,H); const im=await imgReady(bg.path); if(im&&!(tok&&tok.dead)) c.drawImage(im,-ox,-oy,W,H); return; }
  c.save(); c.translate(-ox,-oy); drawTpl(c,pg,k,W,H); c.restore(); }

/* ---------- biblioteca ---------- */
let usageC=null;
async function usage(){ if(!S.cloud) return null; if(usageC&&Date.now()-usageC.t<300000) return usageC.v; let tot=0;
  const sum=async(bucket,prefix)=>{ for(let off=0;;off+=1000){ const {data,error}=await S.cloud.storage.from(bucket).list(prefix,{limit:1000,offset:off}); if(error||!data) break; for(const f of data) tot+=f.metadata?.size||0; if(data.length<1000) break; } };
  try{ await sum(BUCKET,S.uid); await sum(BUCKET,S.uid+'/nb'); await sum('dash-backups',S.uid); }catch(e){ return null; } usageC={t:Date.now(),v:tot}; return tot; }
/* Carpetas: data.folder de cada libreta es la ruta completa ('Formación/Geek'; '' = raíz) y el ajuste nbFolders guarda la lista de rutas, para que existan también las vacías.
   Si una libreta apunta a una carpeta que no está en la lista, se muestra igual: nada se queda sin carpeta visible. El nombre de una carpeta no puede llevar '/'. */
const fName=p=>p.slice(p.lastIndexOf('/')+1), fUp=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'', fIn=(p,root)=>p===root||p.startsWith(root+'/'), fTxt=p=>p.split('/').join(' › ');
const byName=(a,b)=>a.localeCompare(b,'es',{numeric:true,sensitivity:'base'});
function folders(){ const s=new Set(); for(let p of [...(setting('nbFolders',[])||[]),...metas().map(m=>m.data.folder)]) for(p=String(p||'');p;p=fUp(p)) s.add(p); return [...s].sort((a,b)=>{ const A=a.split('/'), B=b.split('/'); for(let i=0;i<Math.min(A.length,B.length);i++) if(A[i]!==B[i]) return byName(A[i],B[i])||(A[i]<B[i]?-1:1); return A.length-B.length; }); }
const subs=p=>folders().filter(f=>fUp(f)===p);
const saveFolders=L=>setSetting('nbFolders',[...new Set(L)]);
const curFolder=()=>NB.vw==='dir'&&!NB.q.trim()?NB.folder:''; // dónde cae lo que se crea o se importa
const taken=(path,not)=>folders().some(f=>f!==not&&norm(f)===norm(path));
const cleanName=v=>v.replace(/\//g,'-').trim();
function newFolder(parent,done){ prompt2('Nueva carpeta'+(parent?' en «'+fName(parent)+'»':''),'Nombre',v=>{ v=cleanName(v); if(!v) return; const p=parent?parent+'/'+v:v; if(taken(p)) return toast('Ya hay una carpeta con ese nombre'); saveFolders([...folders(),p]); (done||renderLib)(p); }); }
/* Cambia la ruta de una carpeta y de todo lo que lleva dentro (sirve para renombrar, mover y quitar). */
function repath(from,to){ const f=p=>fIn(p,from)?(to+p.slice(from.length)).replace(/^\//,''):p; const L=folders().map(f).filter(Boolean); for(const m of metas()){ const o=m.data.folder||'', n=f(o); if(n!==o) update(m.id,{folder:n}); } saveFolders(L); if(fIn(NB.folder,from)) NB.folder=f(NB.folder); }
function moveTo(it,dest){ if(it.id){ const m=meta(it.id); if(!m||(m.data.folder||'')===dest) return; update(it.id,{folder:dest}); }
  else { if(fIn(dest,it.f)||fUp(it.f)===dest) return; const p=(dest?dest+'/':'')+fName(it.f); if(taken(p,it.f)) return toast('Ya hay una carpeta «'+fName(it.f)+'» ahí'); repath(it.f,p); }
  toast('Movido a '+(dest?fName(dest):'Docs')); renderLib(); }
function moveDialog(it){ const cur=it.id?(meta(it.id)?.data.folder||''):fUp(it.f), name=it.id?(meta(it.id)?.data.title||'Sin título'):fName(it.f);
  const row=(p,l,n)=>`<button class="nbmv" data-mv="${esc(p)}" style="padding-left:${12+n*20}px" ${p===cur||(it.f&&fIn(p,it.f))?'disabled':''}>${ic('folder')}<span>${esc(l)}</span>${p===cur?'<em>está aquí</em>':''}</button>`;
  modal(`<h2>Mover «${esc(name)}»</h2><div class="nbmvl">${row('','Docs',0)}${folders().map(p=>row(p,fName(p),p.split('/').length)).join('')}</div><div class="acts"><button class="btn" id="mv_new">Nueva carpeta…</button><button class="btn" data-close>Cancelar</button></div>`);
  $('.nbmvl').onclick=e=>{ const b=e.target.closest('[data-mv]'); if(!b||b.disabled) return; closeModal(); moveTo(it,b.dataset.mv); };
  $('#mv_new').onclick=()=>newFolder(cur,p=>moveTo(it,p)); }
function folderMenu(p,at){ popMenu(at,[['open','Abrir'],['ren','Renombrar'],['mv','Mover a…'],['new','Nueva carpeta dentro'],null,['del','Quitar carpeta',1]],k=>{
    if(k==='open') return goFolder(p); if(k==='mv') return moveDialog({f:p}); if(k==='new') return newFolder(p,()=>goFolder(p));
    if(k==='ren') return prompt2('Renombrar carpeta','Nombre',v=>{ v=cleanName(v); if(!v||v===fName(p)) return; const n=(fUp(p)?fUp(p)+'/':'')+v; if(taken(n,p)) return toast('Ya hay una carpeta con ese nombre'); repath(p,n); renderLib(); },fName(p));
    if(k==='del') return dropFolder(p); }); }
/* Quitar una carpeta nunca borra libretas: lo de dentro sube un nivel. */
function dropFolder(p){ const up=fUp(p), kids=subs(p), nd=metas().filter(m=>(m.data.folder||'')===p).length, clash=kids.find(k=>taken((up?up+'/':'')+fName(k),p)); if(clash) return toast('Antes renombra «'+fName(clash)+'»: ya hay una igual fuera');
  const go=()=>{ repath(p,up); renderLib(); }; if(!kids.length&&!nd) return go();
  confirm2('Quitar la carpeta «'+fName(p)+'»','No se borra ningún documento: lo que hay dentro pasa a «'+(up?fName(up):'Docs')+'».',go,'Quitar'); }
function goFolder(p){ NB.vw='dir'; NB.folder=p; NB.q=''; renderLib(); $('#nbroot').scrollTop=0; }
function libHTML(){ const q=norm(NB.q.trim()), dir=NB.vw==='dir'&&!q, FF=folders(); if(NB.folder&&!FF.includes(NB.folder)) NB.folder='';
  const L=metas().filter(m=>q?norm(m.data.title||'').includes(q):dir?(m.data.folder||'')===NB.folder:NB.vw==='★'?m.data.fav:true);
  L.sort(NB.sort==='name'?(a,b)=>byName(String(a.data.title||''),String(b.data.title||'')):NB.sort==='new'?(a,b)=>String(b.data.created||'').localeCompare(String(a.data.created||'')):(a,b)=>String(b.data.updated||'').localeCompare(String(a.data.updated||'')));
  const D=q?FF.filter(f=>norm(fName(f)).includes(q)):dir?subs(NB.folder):[];
  const cnt=p=>{ const n=subs(p).length+metas().filter(m=>(m.data.folder||'')===p).length; return n===1?'1 elemento':n?n+' elementos':'Vacía'; };
  const parts=NB.folder?NB.folder.split('/'):[], crumbs=[['','Docs'],...parts.map((x,i)=>[parts.slice(0,i+1).join('/'),x])];
  const where=p=>!dir&&p?' · '+esc(fTxt(p)):'';
  return `${dir&&NB.folder?`<div class="nbcr">${crumbs.map(([p,l],i)=>i===crumbs.length-1?`<b>${esc(l)}</b>`:`<button data-nbf="${esc(p)}" data-drop="${esc(p)}">${i?'':'‹ '}${esc(l)}</button><i>›</i>`).join('')}</div>`:''}
   ${q?insideHTML():''}${q&&(L.length||D.length)?'<h3 class="nbsh">Por título</h3>':''}
   ${D.length?`<div class="nbgrid nbfg">${D.map(p=>`<div class="nbcard nbfd" data-nbf="${esc(p)}" data-drop="${esc(p)}"><svg class="nbfi" viewBox="0 0 64 50" aria-hidden="true"><path d="M4 9a5 5 0 0 1 5-5h14a5 5 0 0 1 3.6 1.5L30 9h25a5 5 0 0 1 5 5v27a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M4 17h56v24a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/></svg>
       <div class="nbct"><b title="${esc(fName(p))}">${esc(fName(p))}</b><span>${cnt(p)}${q&&fUp(p)?' · '+esc(fTxt(fUp(p))):''}</span></div><button class="nbmore" data-nbfm="${esc(p)}" title="Opciones">${ic('more')}</button></div>`).join('')}</div>`:''}
   <div class="nbgrid">${L.map(m=>{ const d=m.data; return `<div class="nbcard" data-nbo="${m.id}"><div class="nbcov">${d.thumb?`<img src="${esc(d.thumb)}" alt="" draggable="false">`:`<span>${esc(TPL[d.tpl]||'')}</span>`}${d.fav?'<i class="nbfav">★</i>':''}</div>
       <div class="nbct"><b title="${esc(d.title||'')}">${esc(d.title||'Sin título')}</b><span>${d.updated?fD(d.updated.slice(0,10)):''} · ${d.n||1} pág.${where(d.folder)}</span></div><button class="nbmore" data-nbm="${m.id}" title="Opciones">${ic('more')}</button></div>`; }).join('')||(D.length?'':`<p class="mut nbempty">${q?(TXQ.n?'':TX.p||!TX.ready?'Buscando dentro de los documentos…':'Nada coincide con la búsqueda.'):NB.vw==='★'?'No tienes favoritas.':dir&&NB.folder?'Carpeta vacía. Crea aquí una libreta o trae algo con «Mover a…».':'Aún no tienes notas. Crea una libreta o importa un PDF.'}</p>`)}</div>
   <div class="nbuse" id="nb_use"></div>`; }
const headHTML=()=>`<div class="nblh"><h2>Docs</h2><div class="nbqw">${ic('find')}<input id="nb_q" type="search" enterkeyhint="search" placeholder="Buscar títulos y texto de los documentos" aria-label="Buscar en los documentos" autocomplete="off" autocapitalize="off" spellcheck="false"><button id="nb_qx" aria-label="Borrar la búsqueda" hidden>${ic('x')}</button></div>
     <div class="nbnew"><button class="btn pri sm" id="nb_new">${ic('plus')} Nueva</button><button class="btn sm" id="nb_addf">${ic('folder')} Carpeta</button><button class="btn sm" id="nb_imp">Importar<span class="nbimpx"> PDF / imagen</span></button><input type="file" id="nb_file" accept="application/pdf,image/*" multiple hidden></div></div>
     <div class="nbchips nbch"><button class="nbchip" data-nbv="dir">Carpetas</button><button class="nbchip" data-nbv="*">Todas</button><button class="nbchip" data-nbv="★">★ Favoritas</button><select class="inp" id="nb_sort" aria-label="Orden"><option value="upd">Recientes</option><option value="new">Creación</option><option value="name">Nombre</option></select></div><div id="nb_body"></div>`;
/* Resultados dentro del texto, agrupados por documento. TXQ guarda la última búsqueda para no repetirla al repintar. */
const TXQ={k:'',n:0,L:[],open:new Set()};
const qTerms=()=>norm(NB.q).split(/\s+/).filter(Boolean);
function insideHTML(){ const T=qTerms(), L=findText(T); TXQ.L=L; TXQ.n=L.length; const G=new Map(); L.forEach((x,i)=>{ if(!G.has(x.id)) G.set(x.id,[]); G.get(x.id).push([x,i]); });
  const st=txStatus(); return (G.size?'<h3 class="nbsh">Dentro de los documentos</h3>':'')+[...G].map(([id,a])=>{ a.sort((p,q)=>p[0].rank-q[0].rank||p[0].i-q[0].i); const all=TXQ.open.has(id), V=all?a.slice(0,200):a.slice(0,4);
    return `<div class="nbin"><div class="nbinh">${ic('pages')}<b>${esc(a[0][0].title)}</b><span>${a.length===1?'1 página':a.length+' páginas'}</span></div>${V.map(([x,i])=>`<button class="nbinr" data-hit="${i}"><i>pág. ${x.i+1}</i><span>${hlq(esc(x.t),NB.q)}</span></button>`).join('')}${a.length>V.length?`<button class="nbinm" data-inall="${id}">Ver las ${a.length} páginas</button>`:''}</div>`; }).join('')+(st?`<p class="nbst">${st}</p>`:''); }
function txStatus(){ const m=[], mb=b=>Math.max(1,Math.round(b/1048576))+' MB'; if(TX.p) return `<span class="nbspin"></span> Leyendo el texto de los documentos${TX.total?`: ${TX.done} de ${TX.total} páginas`:'…'}`;
  if(TX.need) m.push(`<button class="btn sm" data-txdl>Leer también los pendientes (descarga ${mb(TX.need)})</button>`); if(TX.err.length) m.push('No se pudo leer: '+TX.err.map(esc).join(', '));
  const bad=TX.bad.map(i=>meta(i)?.data.title).filter(Boolean); if(bad.length) m.push('Escaneado, sin texto que buscar: '+bad.map(esc).join(', ')); return m.join('<br>'); }
let libT=0; const libUpd=full=>{ if(NB.mode!=='lib'||S.view!=='nb'||!NB.q.trim()) return; if(full) return paintLib(); const e=$('.nbst'); if(e) e.innerHTML=txStatus(); };
function paintLib(){ const b=$('#nb_body'); if(!b) return; b.innerHTML=libHTML(); const q=$('#nb_q'); if(document.activeElement!==q) q.value=NB.q; $('#nb_qx').hidden=!NB.q; $('#nb_sort').value=NB.sort; $$('.nbch [data-nbv]').forEach(x=>x.classList.toggle('on',x.dataset.nbv===NB.vw&&!NB.q.trim())); if(usageC) usage().then(showUse); }
function renderLib(){ const v=$('#view'); v.classList.add('nbv'); document.documentElement.classList.remove('nbfix'); let root=$('#nbroot');
  if(!root||!root.classList.contains('lib')){ v.innerHTML='<div id="nbroot" class="nbr lib"></div>'; root=$('#nbroot'); root.innerHTML=headHTML(); bindLib(root); }
  paintLib(); clearTimeout(libT); libT=setTimeout(()=>prepText(libUpd),500);
  usage().then(showUse); }
function showUse(b){ const el=$('#nb_use'); if(!el) return; if(b==null){ el.innerHTML=S.cloud?'':'<span class="mut">Modo local: las notas se guardan solo en este dispositivo.</span>'; return; } const pct=Math.min(100,b/1073741824*100);
    el.innerHTML=`<div class="nbbar2"><i style="width:${Math.max(.5,pct)}%"></i></div><span>Espacio usado en tu nube: <b>${fmtB(b)}</b> de 1 GB (${pct.toLocaleString('es-ES',{maximumFractionDigits:1})} %) · notas, fotos, audios y copias</span>`; }
function bindLib(root){
  root.addEventListener('input',e=>{ if(e.target.id==='nb_q'){ NB.q=e.target.value; TXQ.open.clear(); $('#nb_qx').hidden=!NB.q; if(NB.q) prepText(libUpd); clearTimeout(NB.qT); NB.qT=setTimeout(paintLib,70); } });
  root.addEventListener('keydown',e=>{ if(e.target.id==='nb_q'&&e.key==='Enter') e.target.blur(); if(e.target.id==='nb_q'&&e.key==='Escape'&&NB.q){ e.stopPropagation(); NB.q=e.target.value=''; paintLib(); } });
  root.addEventListener('change',e=>{ if(e.target.id==='nb_sort'){ NB.sort=e.target.value; ls.set('mgg.nb.sort',NB.sort); renderLib(); } if(e.target.id==='nb_file'){ importFiles([...e.target.files]); e.target.value=''; } });
  root.addEventListener('click',e=>{ if(performance.now()<DG.mute) return;
    if(e.target.closest('#nb_qx')){ NB.q=$('#nb_q').value=''; paintLib(); return $('#nb_q').focus(); } if(e.target.closest('[data-txdl]')){ prepText(libUpd,true); return libUpd(); }
    const hit=e.target.closest('[data-hit]'); if(hit){ const x=TXQ.L[+hit.dataset.hit]; return x&&openNb(x.id,null,{i:x.i,terms:qTerms()}); } const ia=e.target.closest('[data-inall]'); if(ia){ TXQ.open.add(ia.dataset.inall); return paintLib(); }
    const vw=e.target.closest('[data-nbv]'); if(vw){ const same=NB.vw==='dir'&&vw.dataset.nbv==='dir'&&!NB.q; NB.vw=vw.dataset.nbv; NB.q=''; if(same) NB.folder=''; return renderLib(); }
    if(e.target.closest('#nb_addf')) return newFolder(curFolder(),p=>goFolder(fUp(p)));
    if(e.target.closest('#nb_new')) return newDialog(); if(e.target.closest('#nb_imp')) return $('#nb_file').click();
    const fm=e.target.closest('[data-nbfm]'); if(fm) return folderMenu(fm.dataset.nbfm,fm);
    const m=e.target.closest('[data-nbm]'); if(m) return cardMenu(m.dataset.nbm,m);
    const f=e.target.closest('[data-nbf]'); if(f) return goFolder(f.dataset.nbf);
    const o=e.target.closest('[data-nbo]'); if(o) return openNb(o.dataset.nbo); });
  root.addEventListener('contextmenu',e=>{ const c=e.target.closest('.nbcard'); if(!c) return; e.preventDefault(); if(DG.it||performance.now()<DG.mute||DG.touch) return; tileMenu(c,{x:e.clientX,y:e.clientY}); });
  root.addEventListener('pointerdown',dgDown);
  root.addEventListener('touchmove',e=>{ if(DG.on) e.preventDefault(); },{passive:false}); }
const tileMenu=(c,at)=>c.dataset.nbo?cardMenu(c.dataset.nbo,at):folderMenu(c.dataset.nbf,at);
/* Arrastrar a una carpeta o a la ruta de arriba. Ratón: mover la ficha. Dedo o lápiz: mantener pulsado; si se suelta sin mover, sale el menú. */
const DG={it:null,on:false,mute:0,touch:false};
function dgDown(e){ const c=e.target.closest('.nbcard'); DG.touch=e.pointerType!=='mouse'; if(DG.it||!e.isPrimary||e.button||!c||e.target.closest('.nbmore')) return;
  DG.it=c.dataset.nbo?{id:c.dataset.nbo}:{f:c.dataset.nbf}; Object.assign(DG,{c,pid:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,on:false,moved:false,ghost:null,over:null});
  if(DG.touch) DG.t=setTimeout(()=>{ dgStart(); navigator.vibrate?.(12); },380);
  for(const [k,f] of DGL) document.addEventListener(k,f); }
function dgStart(){ if(!DG.c.isConnected) return dgEnd(); DG.on=true; S.drag={mode:"nb"}; const r=DG.c.getBoundingClientRect(), g=DG.ghost=DG.c.cloneNode(true); g.classList.add('nbghost'); Object.assign(g.style,{width:r.width+'px',left:r.left+'px',top:r.top+'px',transformOrigin:`${DG.x0-r.left}px ${DG.y0-r.top}px`}); document.body.appendChild(g); DG.c.classList.add('nbdrag');
  DG.sc=setInterval(()=>{ const R=$('#nbroot'); if(!R||!DG.moved) return; const b=R.getBoundingClientRect(), top=Math.max(0,b.top), bot=Math.min(innerHeight,b.bottom), v=DG.y<top+50?-9:DG.y>bot-50?9:0; if(v){ R.scrollTop+=v; dgOver(); } },16); }
function dgOver(){ const el=document.elementFromPoint(DG.x,DG.y)?.closest('#nbroot [data-drop]'), p=el?.dataset.drop, it=DG.it; const ok=el&&(it.id?(meta(it.id)?.data.folder||'')!==p:!fIn(p,it.f)&&fUp(it.f)!==p); const n=ok?el:null; if(n===DG.over) return; DG.over?.classList.remove('nbover'); n?.classList.add('nbover'); DG.over=n; }
function dgMove(e){ if(e.pointerId!==DG.pid) return; DG.x=e.clientX; DG.y=e.clientY; const d=Math.hypot(DG.x-DG.x0,DG.y-DG.y0);
  if(!DG.on){ if(DG.touch){ if(d>9) dgEnd(); return; } if(d<6) return; dgStart(); if(!DG.on) return; }
  if(d>8) DG.moved=true; e.preventDefault(); if(!DG.moved) return; DG.ghost.style.transform=`translate(${DG.x-DG.x0}px,${DG.y-DG.y0}px) scale(.5)`; dgOver(); }
function dgUp(e){ if(e.pointerId!==DG.pid) return; const {on,moved,over,it,c,x,y,touch}=DG; dgEnd(); if(!on) return; DG.mute=performance.now()+350; if(over) return moveTo(it,over.dataset.drop); if(!moved&&touch&&c.isConnected) tileMenu(c,{x,y}); }
function dgEnd(){ clearTimeout(DG.t); clearInterval(DG.sc); DG.ghost?.remove(); DG.c?.classList.remove('nbdrag'); DG.over?.classList.remove('nbover'); const on=DG.on; DG.it=DG.ghost=DG.over=null; DG.on=false; for(const [k,f] of DGL) document.removeEventListener(k,f); if(on){ S.drag=null; if(S.dirty) scheduleRender(); } }
const DGL=[['pointermove',dgMove],['pointerup',dgUp],['pointercancel',e=>{ if(e.pointerId===DG.pid) dgEnd(); }],['keydown',e=>{ if(e.key==='Escape'&&DG.on){ DG.mute=performance.now()+350; dgEnd(); } }]];
function newDialog(){ let tpl='lined', ori='p', paper='w';
  const prev=t=>`<canvas data-tp="${t}" width="66" height="90"></canvas>`;
  modal(`<h2>Nueva libreta</h2><label class="f">Título</label><input class="inp" id="nn_t" placeholder="Sin título" value="">
   <label class="f" style="margin-top:12px">Plantilla</label><div class="nbtpl" id="nn_tpl">${Object.entries(TPL).map(([k,l])=>`<button data-tpl="${k}" class="${k===tpl?'on':''}">${prev(k)}<span>${l}</span></button>`).join('')}</div>
   <div class="g2"><div><label class="f">Orientación</label><select class="inp" id="nn_o"><option value="p">Vertical (A4)</option><option value="l">Horizontal (A4)</option></select></div><div><label class="f">Papel</label><select class="inp" id="nn_p"><option value="w">Blanco</option><option value="c">Crema</option><option value="g">Gris claro</option></select></div></div>
   ${folders().length?`<label class="f">Carpeta</label><select class="inp" id="nn_f"><option value="">(ninguna)</option>${folders().map(f=>`<option value="${esc(f)}" ${f===curFolder()?'selected':''}>${esc(fTxt(f))}</option>`).join('')}</select>`:''}
   <div class="acts"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="nn_ok">Crear</button></div>`);
  const draw=()=>$$('[data-tp]').forEach(cv=>{ const c=cv.getContext('2d'), pg={w:A4[0],h:A4[1],bg:{t:'tpl',tpl:cv.dataset.tp,paper:$('#nn_p').value}}; c.clearRect(0,0,66,90); drawTpl(c,pg,66/595,66,90); }); draw();
  $('#nn_p').onchange=draw; $('#nn_tpl').onclick=e=>{ const b=e.target.closest('[data-tpl]'); if(!b) return; tpl=b.dataset.tpl; $$('[data-tpl]').forEach(x=>x.classList.toggle('on',x===b)); };
  setTimeout(()=>$('#nn_t').focus(),30); $('#nn_t').onkeydown=e=>{ if(e.key==='Enter') $('#nn_ok').click(); };
  $('#nn_ok').onclick=async()=>{ ori=$('#nn_o').value; paper=$('#nn_p').value; const title=$('#nn_t').value.trim()||'Sin título', folder=$('#nn_f')?$('#nn_f').value:'';
    const [w,h]=ori==='l'?[A4[1],A4[0]]:A4; closeModal(); const doc={rev:0,pages:[{id:uuid(),w,h,bg:{t:'tpl',tpl,paper},els:[]}],recs:[]};
    const it=create('nbook',{title,folder,fav:false,tpl,created:new Date().toISOString(),updated:new Date().toISOString(),n:1,rev:0}); await writeDoc(it.id,doc,{thumb:await thumbOf(doc.pages[0])}); openNb(it.id,doc); }; }
async function importFiles(files){ if(!files.length) return; const folder=curFolder(), pdfs=files.filter(f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name)), imgs=files.filter(f=>f.type.startsWith('image/'));
  try{ for(const f of pdfs){ toast('Importando '+f.name+'…'); const lib=await needPdf(); const bytes=new Uint8Array(await f.arrayBuffer()); const d=await lib.getDocument({data:bytes.slice(),standardFontDataUrl:LIB.fonts,cMapUrl:LIB.cmaps,cMapPacked:true,isEvalSupported:false}).promise;
      const file=newFile('pdf'), pages=[]; for(let i=0;i<d.numPages;i++){ const pg=await d.getPage(i+1); const vp=pg.getViewport({scale:1}); pages.push({id:uuid(),w:r1(vp.width),h:r1(vp.height),bg:{t:'pdf',file,n:i},els:[]}); }
      await putFile(file,new Blob([bytes],{type:'application/pdf'})); NB.pdfs.set(file,Promise.resolve(d)); const doc={rev:0,pages,recs:[],sizes:{[file]:bytes.length}};
      const it=create('nbook',{title:f.name.replace(/\.pdf$/i,''),folder,fav:false,tpl:'pdf',src:file,created:new Date().toISOString(),updated:new Date().toISOString(),n:pages.length,rev:0});
      await writeDoc(it.id,doc,{thumb:await thumbOf(pages[0])}); if(pdfs.length===1&&!imgs.length) return openNb(it.id,doc); }
    if(imgs.length){ const pages=[], sizes={}; for(const f of imgs){ const b=await shrinkImage(f); const bm=await createImageBitmap(b); const path=newFile(b.type.includes('png')?'png':'jpg'); await putFile(path,b); sizes[path]=b.size; pages.push({id:uuid(),w:595,h:r1(595*bm.height/bm.width),bg:{t:'img',path},els:[]}); }
      const doc={rev:0,pages,recs:[],sizes}; const it=create('nbook',{title:imgs.length===1?imgs[0].name.replace(/\.[^.]+$/,''):'Imágenes',folder,fav:false,tpl:'img',created:new Date().toISOString(),updated:new Date().toISOString(),n:pages.length,rev:0});
      await writeDoc(it.id,doc,{thumb:await thumbOf(pages[0])}); return openNb(it.id,doc); }
    renderLib(); }catch(e){ console.error(e); toast('No se pudo importar: '+(e.message||e)); } }
async function thumbOf(pg){ try{ const W=180, k=W/pg.w, H=Math.round(pg.h*k); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); await renderBg(c,pg,k,W,H); const imgs=new Map(); for(const e of pg.els) if(e.t==='im'){ const im=await imgReady(e.path); if(im) imgs.set(e.path,im); } renderInk(c,pg,k,{imgs}); return cv.toDataURL('image/jpeg',.7); }catch(e){ return ''; } }
function cardMenu(id,btn){ const m=meta(id); if(!m) return;
  popMenu(btn,[['open','Abrir'],['ren','Renombrar'],['fav',m.data.fav?'Quitar de favoritas':'Añadir a favoritas'],['mv','Mover a…'],['dup','Duplicar'],null,['pdf','Exportar a PDF'],['pptx','Exportar a PowerPoint'],null,['del','Eliminar',1]],async k=>{
    if(k==='open') return openNb(id);
    if(k==='ren') return prompt2('Renombrar','Título',v=>{ v=v.trim(); if(v) update(id,{title:v}); },m.data.title||'');
    if(k==='fav') return update(id,{fav:!m.data.fav});
    if(k==='mv') return moveDialog({id});
    if(k==='dup') return dupNb(id);
    if(k==='pdf'||k==='pptx'){ const doc=await loadDoc(id); return k==='pdf'?exportPDF(doc,m.data.title):exportPPTX(doc,m.data.title); }
    if(k==='del') return confirm2('Eliminar «'+(m.data.title||'Sin título')+'»','Se borran la libreta, sus PDF, imágenes y grabaciones. No se puede deshacer.',async()=>{ const doc=await loadDoc(id); remove(id); await rmFiles([docPath(id),...docFiles(doc)]); usageC=null; toast('Eliminada'); }); }); }
async function dupNb(id){ const m=meta(id); if(!m) return; toast('Duplicando…'); const doc=JSON.parse(JSON.stringify(await loadDoc(id))); const map=new Map(); doc.sizes ||= {};
  for(const f of docFiles(doc)){ const b=await getBlob(f); if(!b) continue; const nf=newFile(f.split('.').pop()); await putFile(nf,b); map.set(f,nf); doc.sizes[nf]=b.size; }
  const rp=x=>map.get(x)||x; for(const p of doc.pages){ p.id=uuid(); if(p.bg.file) p.bg.file=rp(p.bg.file); if(p.bg.path) p.bg.path=rp(p.bg.path); for(const e of p.els){ e.id=uuid(); if(e.t==='im') e.path=rp(e.path); } } for(const r of doc.recs) r.path=rp(r.path); doc.rev=0;
  const it=create('nbook',{...m.data,title:(m.data.title||'')+' (copia)',created:new Date().toISOString(),updated:new Date().toISOString(),rev:0}); await writeDoc(it.id,doc); toast('Duplicada'); }
function popMenu(btn,items,cb){ $('.nbpop')?.remove(); const m=document.createElement('div'); m.className='shctx nbpop'; m.innerHTML=items.map(o=>o?`<button data-k="${esc(o[0])}" class="${o[2]?'bad':''}">${esc(o[1])}</button>`:'<hr>').join(''); document.body.appendChild(m);
  const rc=btn.getBoundingClientRect?btn.getBoundingClientRect():{left:btn.x,top:btn.y,bottom:btn.y}; m.style.left=Math.max(8,Math.min(rc.left,innerWidth-m.offsetWidth-8))+'px'; m.style.top=(rc.bottom+m.offsetHeight>innerHeight-8?Math.max(8,rc.top-m.offsetHeight-4):rc.bottom+4)+'px';
  const close=()=>{ m.remove(); document.removeEventListener('pointerdown',out,true); }, out=e=>{ if(!m.contains(e.target)) close(); }; setTimeout(()=>document.addEventListener('pointerdown',out,true));
  m.onclick=e=>{ const b=e.target.closest('[data-k]'); if(!b) return; close(); cb(b.dataset.k); }; }

/* ---------- editor ---------- */
async function openNb(id,doc,at){ const m=meta(id); if(!m) return; NB.mode='ed'; NB.id=id; NB.doc=null; NB.undo=[]; NB.redo=[]; NB.sel=null; NB.cur=0; NB.zoom=1; NB.fd=null; stopGlide(); clearTimeout(PZ.t); PZ.on=false; gest=null; ptrs.clear(); NB.rendered.clear(); if(phone()&&!(history.state&&history.state.nb)) history.pushState({nb:1},'');
  const v=$('#view'); v.classList.add('nbv'); v.innerHTML='<div id="nbroot" class="nbr ed"><div class="nbload"><span class="nbspin"></span><p>Abriendo…</p></div></div>';
  try{ NB.doc=doc||await loadDoc(id); }catch(e){ NB.mode='lib'; renderLib(); if(e.message==='missing') return confirm2('No se encuentra el contenido','Esta libreta no se terminó de subir desde el dispositivo donde se creó. Ábrela allí con conexión para que se suba, o vuelve a importarla.',()=>{},'Entendido'); return toast('No se pudo abrir: '+(e.message||e)); } if(NB.id!==id||S.view!=='nb') return; buildEditor(!at); if(at) openFind(at); setTimeout(()=>{ if(NB.id===id) prepText(libUpd); },2500); }
function closeNb(pop){ if(pop!==true&&history.state&&history.state.nb) history.back(); // el botón atrás del móvil y la flecha hacen lo mismo
  savePos(); saveNow(); stopRec(); if(NB.au){ NB.au.el.pause(); NB.au=null; } const id=NB.id, doc=NB.doc; NB.mode='lib'; NB.doc=null; NB.sel=null; if(NB.io) NB.io.disconnect(); for(const r of NB.rendered.values()) killTok(r.tok); NB.rendered.clear();
  if(id&&doc) thumbOf(doc.pages[0]).then(t=>{ if(t&&meta(id)) update(id,{thumb:t}); }); renderLib(); }
function toolBtn(t,i,title){ return `<button class="nbt ${NB.tool===t?'on':''}" data-tool="${t}" title="${title}">${ic(i)}</button>`; }
/* Móvil: el documento se abre en modo lectura (desplazar y zoom); el lápiz abre las herramientas abajo. Las libretas sin PDF se abren ya para escribir. */
function buildEditor(restore){ const m=meta(NB.id), root=$('#nbroot'); if(!root) return; const mob=phone(); NB.mob=mob; if(mob){ document.documentElement.classList.add('nbfix'); NB.edit=!NB.doc.pages.some(p=>p.bg.t!=='tpl'); NB.tool=NB.edit?markTool():'hand'; } else { NB.edit=true; NB.tool=ls.get('mgg.nb.tool','pen'); }
  const tools=`<div class="nbtools">${toolBtn('pen','pen','Bolígrafo (P)')}${toolBtn('hl','hl','Subrayador (H)')}${toolBtn('shape','shape','Formas (S)')}${toolBtn('er','er','Goma (E)')}${toolBtn('lasso','lasso','Lazo: seleccionar y mover (L)')}${toolBtn('text','text','Texto (T)')}${toolBtn('hand','hand','Mano: desplazar (espacio)')}
       <button class="nbt" id="nb_img" title="Insertar imagen o foto">${ic('img')}</button><input type="file" id="nb_imgf" accept="image/*" hidden></div>`;
  const undo=`<button class="nbt ed" id="nb_undo" title="Deshacer (Ctrl+Z)">${ic('undo')}</button><button class="nbt ed" id="nb_redo" title="Rehacer (Ctrl+Y)">${ic('redo')}</button><button class="nbt ed" id="nb_rec" title="Grabar audio">${ic('mic')}</button>`;
  const find=`<button class="nbt rd" id="nb_find" title="Buscar en este documento (Ctrl+F)">${ic('find')}</button>`, pages=`<button class="nbt rd" id="nb_pg" title="Páginas e índice">${ic('pages')}</button>`, more=`<button class="nbt" id="nb_more" title="Más">${ic('more')}</button>`;
  root.className='nbr ed'+(mob?' mob':''); root.innerHTML=`
   <div class="nbtb">
     <button class="nbt" id="nb_back" title="Volver a Docs">${ic('back')}</button><input class="nbtitle" id="nb_title" aria-label="Título" value="${esc(m.data.title||'')}" spellcheck="false">
     ${mob?`${undo}${find}${pages}<button class="nbt" id="nb_edit" title="Escribir encima"></button>${more}`:`<span class="nbsp"></span>${tools}<span class="nbsp"></span>${undo}<button class="nbt" id="nb_au" title="Grabaciones">${ic('head')}</button>
     ${find}${pages}<button class="nbt" id="nb_add" title="Añadir página detrás de la actual">${ic('plus')}</button><button class="nbt" id="nb_zo" title="Alejar">${ic('zout')}</button><button class="nbt" id="nb_zi" title="Acercar">${ic('zin')}</button>${more}`}
   </div>
   <div class="nbfind" id="nb_fb" hidden><div class="nbqw">${ic('find')}<input id="nb_fq" type="search" enterkeyhint="search" placeholder="Buscar en este documento" autocomplete="off" autocapitalize="off" spellcheck="false"></div><span id="nb_fn"></span><button class="nbt" id="nb_fp" title="Anterior">${ic('up')}</button><button class="nbt" id="nb_fs2" title="Siguiente">${ic('down')}</button><button class="nbt" id="nb_fx" title="Cerrar">${ic('x')}</button></div>
   ${mob?'':'<div class="nbopts" id="nb_opts"></div>'}
   <div class="nbscw"><div class="nbsc" id="nbsc"><div class="nbpgw"><div class="nbpages" id="nbpg"></div></div></div>
     <div class="nbpager" id="nb_pager"><button class="nbt" data-pgo="-1" title="Página anterior (←)">‹</button><button id="nb_pgn" title="Ir a una página"></button><button class="nbt" data-pgo="1" title="Página siguiente (→)">›</button></div></div>
   <div class="nbaup" id="nb_aup" style="display:none"></div>
   ${mob?`<div class="nbbot"><div class="nbopts" id="nb_opts"></div>${tools}</div>`:''}
   <div class="nbselbar" id="nb_selbar" style="display:none"></div>`;
  bindEditor(); uiEdit(); layout(true); if(restore) loadPos(); setTool(NB.tool,true); updUndo(); recUI(); if(NB.auOpen) renderAudio(); }
const markTool=()=>{ const t=ls.get('mgg.nb.tool','pen'); return t==='hand'?'pen':t; };
function uiEdit(){ const r=$('#nbroot'), b=$('#nb_edit'); if(!NB.mob||!b) return; r.classList.toggle('read',!NB.edit); b.innerHTML=NB.edit?'Hecho':ic('pen'); b.classList.toggle('nbdone',NB.edit); b.title=NB.edit?'Terminar de escribir':'Escribir encima'; }
function toggleEdit(){ const back=keepAnchor(); NB.edit=!NB.edit; $('.nbtxed')?.blur(); NB.sel=null; drawSelBox(); uiEdit(); setTool(NB.edit?markTool():'hand',true); if(!NB.edit) saveNow(); back(); }
/* Última página leída de cada documento (solo en este dispositivo). */
function savePos(){ if(!NB.doc||!NB.id||!$('#nbsc')) return; const a=anchorAt(null,$('#nbsc').getBoundingClientRect().top+4), P=ls.get('mgg.nb.pos',{}); delete P[NB.id]; P[NB.id]=[a.i,Math.round(a.fy*1000)/1000]; const k=Object.keys(P); if(k.length>60) delete P[k[0]]; ls.set('mgg.nb.pos',P); }
function loadPos(){ const a=ls.get('mgg.nb.pos',{})[NB.id]; if(a&&a[0]<NB.doc.pages.length) toAnchor({i:a[0],fy:Math.max(0,a[1]),fx:.5},null,$('#nbsc').getBoundingClientRect().top+4); }
function renderOpts(){ const el=$('#nb_opts'); if(!el) return; const t=NB.tool; let h='';
  if(t==='pen'||t==='shape'||t==='hl'||t==='text'){ const cols=t==='hl'?HLCOLORS:COLORS, cur=NB.col[t]||cols[0]; h+=cols.map(c=>`<button class="nbc ${c===cur?'on':''}" data-col="${c}" style="--c:${c}"></button>`).join('')+`<label class="nbc nbcp" title="Otro color" style="--c:${cols.includes(cur)?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':cur}"><input type="color" id="nb_cp" value="${cur.length===7?cur:'#000000'}"></label>`; }
  if(t==='pen'||t==='shape'||t==='hl'||t==='er'){ const W=WID[t]; h+='<span class="nbsep"></span>'+W.map((w,i)=>`<button class="nbw ${NB.wi[t]===i?'on':''}" data-wi="${i}" title="Grosor ${i+1}"><i style="width:${Math.min(22,4+i*6)}px;height:${Math.min(22,4+i*6)}px"></i></button>`).join(''); }
  if(t==='er') h+=`<span class="nbsep"></span><button class="nbtx ${NB.erMode==='stroke'?'on':''}" data-erm="stroke">Trazo entero</button><button class="nbtx ${NB.erMode==='part'?'on':''}" data-erm="part">Parcial</button>`;
  if(t==='pen') h+='<span class="nbhint">Mantén quieto al final para enderezar la forma</span>';
  if(t==='shape') h+='<span class="nbhint">Dibuja una línea, flecha, círculo, rectángulo o triángulo</span>';
  if(t==='lasso') h+='<span class="nbhint">Rodea lo que quieras mover, cambiar de color o borrar</span>'+(NB.clip?'<button class="nbtx" id="nb_paste">Pegar</button>':'');
  if(t==='text') h+=`<span class="nbsep"></span><select id="nb_fs" class="nbfs">${[10,12,14,16,20,24,32,40].map(n=>`<option ${n===(ls.get('mgg.nb.fs',16))?'selected':''}>${n}</option>`).join('')}</select><span class="nbhint">Toca la página para escribir</span>`;
  if(t==='hand') h+='<span class="nbhint">'+(NB.auOpen&&NB.doc&&NB.doc.recs.length?'Toca un trazo para oír lo que se grababa en ese momento':'Arrastra para moverte · pellizca o Ctrl + rueda para el zoom')+'</span>';
  el.innerHTML=h; }
function updUndo(){ const u=$('#nb_undo'), r=$('#nb_redo'); if(u) u.disabled=!NB.undo.length; if(r) r.disabled=!NB.redo.length; }

/* ---------- maquetación de páginas ---------- */
/* En el móvil cada página se ajusta al ancho por su cuenta (una hoja apaisada no encoge las demás): NB.fw es el ancho de página más repetido. */
function fitScale(){ const sc=$('#nbsc'), n=new Map(); const W=(sc?sc.clientWidth:innerWidth)-(NB.mob?10:48); let mw=0; for(const p of NB.doc.pages){ mw=Math.max(mw,p.w); const k=Math.round(p.w); n.set(k,(n.get(k)||0)+1); }
  NB.fw=NB.mob?[...n].sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0][0]:mw; return Math.min(W/NB.fw,NB.mob?4:1.55); }
const sOf=p=>NB.s*Math.min(1,(NB.fw+.6)/p.w);
function layout(first){ const pg=$('#nbpg'); if(!pg||!NB.doc) return; NB.s=fitScale()*NB.zoom; const size=(d,p)=>{ const s=sOf(p); d.style.width=Math.round(p.w*s)+'px'; d.style.height=Math.round(p.h*s)+'px'; };
  const sig=NB.doc.pages.map(p=>p.id).join(',');
  if(!first&&NB.lsig===sig&&pg.children.length===NB.doc.pages.length+1){ NB.doc.pages.forEach((p,i)=>{ const d=pg.children[i]; size(d,p); d.querySelector('.nbpn').textContent=(i+1)+(p.mark?' ★':''); }); drawSelBox(); return; }
  NB.lsig=sig;
  const ex=new Map([...pg.children].filter(x=>x.dataset.pid).map(x=>[x.dataset.pid,x]));
  const frag=document.createDocumentFragment();
  NB.doc.pages.forEach((p,i)=>{ let d=ex.get(p.id); if(!d){ d=document.createElement('div'); d.className='nbp'; d.dataset.pid=p.id; d.innerHTML='<canvas class="bg"></canvas><canvas class="ink"></canvas><span class="nbpn"></span>'; } size(d,p); d.querySelector('.nbpn').textContent=(i+1)+(p.mark?' ★':''); frag.appendChild(d); ex.delete(p.id); });
  const addb=document.createElement('button'); addb.className='nbaddend'; addb.id='nb_addend'; addb.innerHTML=ic('plus')+' Añadir página'; frag.appendChild(addb);
  pg.innerHTML=''; pg.appendChild(frag);
  if(NB.io) NB.io.disconnect(); NB.io=new IntersectionObserver(es=>{ for(const e of es) e.target._vis=e.isIntersecting; paintVisible(); },{root:$('#nbsc'),rootMargin:'700px 0px'}); $$('.nbp',pg).forEach(d=>NB.io.observe(d));
  if(first){ $('#nbsc').scrollTop=0; } drawSelBox(); }
const pageEl=pid=>$(`#nbpg .nbp[data-pid="${pid}"]`);
const pageOf=pid=>NB.doc.pages.find(p=>p.id===pid);
/* Límite de píxeles por página: Safari de iPhone deja en blanco un lienzo de más de 16,7 Mpx. Lo que falte de nitidez al acercar lo pone paintHD solo en la zona visible. */
const DPR=()=>Math.min(NB.mob?3:2.5,devicePixelRatio||1), CAP=()=>NB.mob?3.2e6:12e6;
const kOf=p=>{ const k=sOf(p)*DPR(); return Math.min(k,Math.sqrt(CAP()/(p.w*p.h))); };
const killTok=t=>{ if(!t) return; t.dead=true; try{ t.task&&t.task.cancel(); }catch(e){} };
function sizeInk(d,p){ const c=d.querySelector('.ink'), k=kOf(p), W=Math.round(p.w*k), H=Math.round(p.h*k); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } return c; }
function paintVisible(){ if(!NB.doc||gest||PZ.on) return; const kk=NB.s.toFixed(4)+'@'+DPR();
  for(const d of $('#nbpg').children){ const pid=d.dataset.pid; if(!pid) continue; const r=NB.rendered.get(pid);
    if(!d._vis){ if(r){ killTok(r.tok); NB.rendered.delete(pid); d.classList.remove('ok'); d.querySelector('.hd')?.remove(); for(const c of d.querySelectorAll('canvas')){ c.width=1; c.height=1; } } continue; }
    const p=pageOf(pid); if(!p) continue; const k=kOf(p), key=k===sOf(p)*DPR()?kk:'cap'+k.toFixed(4);
    if(r&&r.key===key) continue;
    if(r) killTok(r.tok); const tok={}; NB.rendered.set(pid,{key,tok}); const W=Math.round(p.w*k), H=Math.round(p.h*k), bg=d.querySelector('.bg'), tmp=document.createElement('canvas'); tmp.width=W; tmp.height=H;
    renderBg(tmp.getContext('2d'),p,k,W,H,tok).then(()=>{ if(tok.dead) return; bg.width=W; bg.height=H; bg.getContext('2d').drawImage(tmp,0,0); d.classList.add('ok'); }).catch(e=>{ console.warn(e); if(tok.dead) return; d.classList.add('ok'); bg.width=W; bg.height=H; const c=bg.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,W,H); c.fillStyle='#c00'; c.font=`${14*k}px sans-serif`; c.fillText('No se pudo mostrar esta página: '+String(e&&e.message||e).slice(0,80),20*k,40*k); if(!NB.errShown){ NB.errShown=1; toast('No se pudo mostrar el PDF: '+String(e&&e.message||e).slice(0,80)); } }).finally(()=>{ tmp.width=tmp.height=1; });
    if(p.els.length){ sizeInk(d,p); paintInk(d,p); } }
  curPage(); soonHD(); }
/* Nitidez al acercar: repinta a resolución completa solo el trozo de página que se ve. */
const soonHD=()=>{ clearTimeout(NB.hdT); NB.hdT=setTimeout(paintHD,140); };
function paintHD(){ if(!NB.doc||gest||PZ.on) return; const sc=$('#nbsc'); if(!sc) return; const R=sc.getBoundingClientRect(), dpr=DPR();
  for(const d of $('#nbpg').children){ if(!d._vis) continue; const p=pageOf(d.dataset.pid); if(!p) continue; const s=sOf(p), old=d.querySelector('.hd'), r=d.getBoundingClientRect();
    if(kOf(p)>=s*dpr*.98||r.bottom<R.top||r.top>R.bottom){ if(old){ killTok(old._t); old.remove(); } continue; }
    const x0=Math.max(0,R.left-r.left), y0=Math.max(0,R.top-r.top), x1=Math.min(r.width,R.right-r.left), y1=Math.min(r.height,R.bottom-r.top); if(x1<=x0||y1<=y0) continue;
    if(old&&old._s===s&&old._r[0]<=x0+1&&old._r[1]<=y0+1&&old._r[2]>=x1-1&&old._r[3]>=y1-1) continue;
    const mx=(x1-x0)*.2, my=(y1-y0)*.2, X=Math.floor(Math.max(0,x0-mx)), Y=Math.floor(Math.max(0,y0-my)), X1=Math.ceil(Math.min(r.width,x1+mx)), Y1=Math.ceil(Math.min(r.height,y1+my)), k=s*dpr;
    const cv=document.createElement('canvas'), tok={}; cv.className='hd'; cv.width=Math.round((X1-X)*dpr); cv.height=Math.round((Y1-Y)*dpr); Object.assign(cv.style,{left:X/r.width*100+'%',top:Y/r.height*100+'%',width:(X1-X)/r.width*100+'%',height:(Y1-Y)/r.height*100+'%'}); cv._s=s; cv._r=[X,Y,X1,Y1]; cv._t=tok;
    killTok(d._hd); d._hd=tok; renderBg(cv.getContext('2d'),p,k,Math.round(p.w*k),Math.round(p.h*k),tok,X*dpr,Y*dpr).then(()=>{ if(tok.dead||!d.isConnected||sOf(p)!==s) return; d.querySelectorAll('.hd').forEach(x=>x.remove()); d.querySelector('.bg').after(cv); }).catch(()=>{}); } }
function paintInk(d,p,skip){ const ink=d.querySelector('.ink'); if(!ink||ink.width<2) return; const c=ink.getContext('2d'), k=ink.width/p.w; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ink.width,ink.height); renderInk(c,p,k,{skip}); }
function inkDirty(pid){ const d=pageEl(pid), p=pageOf(pid); if(d&&p&&NB.rendered.has(pid)){ sizeInk(d,p); paintInk(d,p,NB.sel&&NB.sel.pid===pid&&NB.sel.drag?new Set(NB.sel.ids):null); } }
/* Página que hay a una altura del contenido (búsqueda binaria: con 500 páginas no se miden todas en cada fotograma). */
function pageIdx(y){ const c=$('#nbpg').children; let a=0,b=NB.doc.pages.length-1; while(a<b){ const m=(a+b+1)>>1; if(c[m].offsetTop<=y) a=m; else b=m-1; } return a; }
function curPage(){ const sc=$('#nbsc'); if(!sc||!NB.doc) return; NB.cur=pageIdx(sc.scrollTop+sc.clientHeight/2); updPager(); }
function updPager(){ const pg=$('#nb_pager'); if(!pg||!NB.doc) return; const n=NB.doc.pages.length; pg.style.display=n>1?'':'none'; const t=(NB.cur+1)+' / '+n, e=$('#nb_pgn'); if(e.textContent!==t) e.textContent=t; }
function stepPage(dir){ if(!NB.doc) return; const sc=$('#nbsc'), ds=$$('#nbpg .nbp'); if(!sc||!ds.length) return; curPage(); let i=NB.cur;
  if(dir<0){ const d=ds[i]; if(!(d&&d.offsetTop-12<sc.scrollTop-20)) i--; } else i++;
  i=Math.max(0,Math.min(ds.length-1,i)); scrollToPage(i); NB.cur=i; updPager(); }
/* ---------- zoom ----------
   Mientras se pellizca solo se transforma la capa (fluido aunque haya 500 páginas); al soltar se recoloca todo y el punto que estaba entre los dedos se queda donde estaba.
   El ancla es «página + posición dentro de ella», no un porcentaje del total: los márgenes entre páginas no crecen con el zoom y antes eso hacía saltar decenas de páginas. */
const ZMIN=()=>NB.mob?1:.4, ZMAX=6, PZ={on:false,t:0};
const clampZ=z=>Math.max(ZMIN(),Math.min(ZMAX,z));
function anchorAt(cx,cy){ const sc=$('#nbsc'), r=sc.getBoundingClientRect(); cx=cx??r.left+sc.clientWidth/2; cy=cy??r.top+sc.clientHeight/2; const y=sc.scrollTop+cy-r.top, x=sc.scrollLeft+cx-r.left, i=pageIdx(y), d=$('#nbpg').children[i]; return {i,fx:(x-d.offsetLeft)/d.offsetWidth,fy:(y-d.offsetTop)/d.offsetHeight}; }
function toAnchor(a,cx,cy){ const sc=$('#nbsc'), r=sc.getBoundingClientRect(), d=$('#nbpg').children[a.i]; if(!d) return; cx=cx??r.left+sc.clientWidth/2; cy=cy??r.top+sc.clientHeight/2; sc.scrollLeft=d.offsetLeft+a.fx*d.offsetWidth-(cx-r.left); sc.scrollTop=d.offsetTop+a.fy*d.offsetHeight-(cy-r.top); }
function keepAnchor(){ if(!NB.doc||!$('#nbsc')) return ()=>{}; const a=anchorAt(); return ()=>{ layout(); toAnchor(a); paintVisible(); }; }
function pzStart(cx,cy){ if(PZ.on) return; stopGlide(); const sc=$('#nbsc'), r=sc.getBoundingClientRect(); Object.assign(PZ,{on:true,z0:NB.zoom,z:NB.zoom,cx,cy,r,a:anchorAt(cx,cy),ox:sc.scrollLeft+cx-r.left,oy:sc.scrollTop+cy-r.top}); const pg=$('#nbpg'); pg.style.transition=''; pg.style.transformOrigin=`${PZ.ox}px ${PZ.oy}px`; pg.style.willChange='transform'; }
function pzDraw(z,cx,cy){ PZ.z=z; PZ.cx=cx; PZ.cy=cy; if(PZ.raf) return; PZ.raf=requestAnimationFrame(()=>{ PZ.raf=0; if(PZ.on) pzApply(); }); }
function pzApply(){ const sc=$('#nbsc'), pg=$('#nbpg'); if(!sc||!pg) return; pg.style.transform=`translate(${PZ.cx-PZ.r.left+sc.scrollLeft-PZ.ox}px,${PZ.cy-PZ.r.top+sc.scrollTop-PZ.oy}px) scale(${PZ.z/PZ.z0})`; }
function pzEnd(){ clearTimeout(PZ.t); if(!PZ.on) return; const pg=$('#nbpg'); PZ.on=false; if(!pg||!NB.doc) return; NB.zoom=clampZ(PZ.z); pg.style.transition=pg.style.transform=pg.style.transformOrigin=pg.style.willChange=''; layout(); toAnchor(PZ.a,PZ.cx,PZ.cy); paintVisible(); }
function pzEase(z,cx,cy,ms=200){ pzStart(cx,cy); const pg=$('#nbpg'); pg.getBoundingClientRect(); pg.style.transition=`transform ${ms}ms cubic-bezier(.2,.7,.3,1)`; PZ.z=z; PZ.cx=cx; PZ.cy=cy; pzApply(); clearTimeout(PZ.t); PZ.t=setTimeout(pzEnd,ms+10); }
function setZoom(z,cx,cy){ const sc=$('#nbsc'); if(!sc) return; if(PZ.on) pzEnd(); const r=sc.getBoundingClientRect(); pzEase(clampZ(z),cx??r.left+r.width/2,cy??r.top+r.height/2,150); }
/* dos dedos: zoom y desplazamiento a la vez */
const mid2=t=>({d:Math.max(20,Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)),x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
function onTouch(e){ const T=e.touches; if(e.type==='touchstart'){ if(T.length!==2||e.target.closest('.nbtxed')) return; if(e.cancelable) e.preventDefault(); cancelAct(); if(PZ.on) pzEnd(); const m=mid2(T); gest={d0:m.d,z0:NB.zoom}; tapT=0; return pzStart(m.x,m.y); }
  if(!gest) return; if(e.type==='touchmove'){ if(e.cancelable) e.preventDefault(); if(T.length<2) return; const m=mid2(T); let z=gest.z0*m.d/gest.d0; const c=clampZ(z); if(z!==c) z=c*Math.pow(z/c,.35); return pzDraw(z,m.x,m.y); }
  if(T.length<2){ gest=null; const c=clampZ(PZ.z); if(Math.abs(c-PZ.z)>.01) pzEase2(c); else pzEnd(); } }
function pzEase2(z){ const pg=$('#nbpg'); pg.style.transition='transform 180ms ease-out'; PZ.z=z; pzApply(); clearTimeout(PZ.t); PZ.t=setTimeout(pzEnd,190); }
let tapT=0, tapX=0, tapY=0; function tapZoom(e){ const n=performance.now(); if(n-tapT<320&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<30){ tapT=0; setZoom(NB.zoom>1.15?1:2.3,e.clientX,e.clientY); return true; } tapT=n; tapX=e.clientX; tapY=e.clientY; return false; }
/* inercia cuando se arrastra con la mano mientras las herramientas están activas (con lápiz) */
let glide=0; const stopGlide=()=>{ cancelAnimationFrame(glide); glide=0; };
function startGlide(vx,vy){ const sc=$('#nbsc'); let t=performance.now(); const f=n=>{ const dt=Math.min(40,n-t); t=n; sc.scrollLeft-=vx*dt; sc.scrollTop-=vy*dt; const k=Math.exp(-dt/325); vx*=k; vy*=k; glide=Math.hypot(vx,vy)>.03&&sc.isConnected?requestAnimationFrame(f):0; }; glide=requestAnimationFrame(f); }

/* ---------- guardado y deshacer ---------- */
function snap(pid){ return JSON.stringify(pageOf(pid).els); }
function pushUndo(op){ NB.undo.push(op); if(NB.undo.length>80) NB.undo.shift(); NB.redo=[]; updUndo(); }
function commitEls(pid,before){ const after=snap(pid); if(after===before) return; pushUndo({t:'els',pid,b:before,a:after}); touched(pid); }
function commitPages(before){ pushUndo({t:'pages',b:before,a:JSON.stringify(NB.doc.pages)}); NB.rendered.clear(); layout(); paintVisible(); dirty(); }
function touched(pid){ inkDirty(pid); dirty(); }
function dirty(){ NB.dirty=true; clearTimeout(NB.saveT); NB.saveT=setTimeout(saveNow,1200); }
function saveNow(){ clearTimeout(NB.saveT); if(!NB.dirty||!NB.doc||!NB.id) return; NB.dirty=false; writeDoc(NB.id,NB.doc).catch(e=>console.warn(e)); }
function applyUndo(redo){ const A=redo?NB.redo:NB.undo, B=redo?NB.undo:NB.redo; const op=A.pop(); if(!op) return; B.push(op); NB.sel=null; drawSelBox();
  if(op.t==='els'){ const p=pageOf(op.pid); if(p){ p.els=JSON.parse(redo?op.a:op.b); touched(op.pid); } } else { NB.doc.pages=JSON.parse(redo?op.a:op.b); NB.rendered.clear(); layout(); paintVisible(); dirty(); } updUndo(); }

/* ---------- entrada: lápiz, dedos, ratón ---------- */
const ptrs=new Map(); let act=null, gest=null, spaceHand=false; // gest: pellizco en curso
function pt(e,d,p){ const r=d.getBoundingClientRect(), s=r.width/p.w; return [(e.clientX-r.left)/s,(e.clientY-r.top)/s]; }
function liveCanvas(d){ let c=d.querySelector('.live'); const ink=sizeInk(d,pageOf(d.dataset.pid)); if(!c){ c=document.createElement('canvas'); c.className='live'; d.appendChild(c); } if(c.width!==ink.width||c.height!==ink.height){ c.width=Math.max(2,ink.width); c.height=Math.max(2,ink.height); } return c; }
function clearLive(d){ const c=d&&d.querySelector('.live'); if(c) c.getContext('2d').clearRect(0,0,c.width,c.height); }
function bindEditor(){ const sc=$('#nbsc'), root=$('#nbroot');
  sc.addEventListener('scroll',()=>{ if(NB.scT) return; NB.scT=requestAnimationFrame(()=>{ NB.scT=0; if(NB.doc&&!PZ.on){ curPage(); soonHD(); } }); clearTimeout(NB.posT); NB.posT=setTimeout(()=>{ if(NB.doc&&!PZ.on) savePos(); },600); },{passive:true});
  for(const k of ['touchstart','touchmove','touchend','touchcancel']) sc.addEventListener(k,onTouch,{passive:false});
  sc.addEventListener('wheel',e=>{ if(e.ctrlKey||e.metaKey){ e.preventDefault(); pzStart(e.clientX,e.clientY); pzDraw(clampZ(PZ.z*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.004)),e.clientX,e.clientY); clearTimeout(PZ.t); PZ.t=setTimeout(pzEnd,140); } },{passive:false});
  sc.addEventListener('pointerdown',onDown); sc.addEventListener('pointermove',onMove); sc.addEventListener('pointerup',onUp); sc.addEventListener('pointercancel',onUp);
  sc.addEventListener('contextmenu',e=>{ if(e.target.closest('.nbp')) e.preventDefault(); });
  root.addEventListener('click',onClick); root.addEventListener('change',onChange); root.addEventListener('input',onInput);
  $('#nb_title').onchange=e=>{ const v=e.target.value.trim()||'Sin título'; update(NB.id,{title:v}); };
  $('#nb_title').onkeydown=e=>{ if(e.key==='Enter') e.target.blur(); }; }
function onDown(e){ const sc=$('#nbsc'); if(e.target.closest('.nbtxed,.nbsb,.nbaddend')) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType});
  if(e.pointerType==='pen') NB.penSeen=true;
  const touches=[...ptrs.values()].filter(p=>p.type==='touch');
  stopGlide(); if(gest||(e.pointerType==='touch'&&touches.length>=2)) return cancelAct(); // los dos dedos los lleva onTouch
  if(PZ.on) pzEnd(); const nat=e.pointerType==='touch'&&NB.tool==='hand'; // con la mano, el dedo desplaza de forma nativa (con inercia)
  if(!nat) try{ sc.setPointerCapture(e.pointerId); }catch(_){}
  const d=e.target.closest('.nbp'); let tool=NB.tool;
  if(spaceHand||e.button===1||(e.pointerType==='touch'&&NB.penSeen&&tool!=='hand')) tool='hand';
  if(tool==='hand'||!d){ act={t:'pan',nat,id:e.pointerId,x:e.clientX,y:e.clientY,sl:sc.scrollLeft,st:sc.scrollTop,moved:false,d,e0:e,v:[0,0],l:[e.clientX,e.clientY,performance.now()],touch:e.pointerType==='touch'}; return; }
  if(e.button===2) return; e.preventDefault();
  const pid=d.dataset.pid, p=pageOf(pid), [x,y]=pt(e,d,p);
  if(NB.sel&&NB.sel.pid===pid&&tool==='lasso'){ const h=selHit(x,y); if(h){ act={t:'seldrag',id:e.pointerId,mode:h,x0:x,y0:y,pid,d,b:snap(pid),orig:JSON.parse(JSON.stringify(selEls()))}; NB.sel.drag=true; inkDirty(pid); drawSelBox(); return; } }
  if(NB.sel){ NB.sel=null; drawSelBox(); }
  if(tool==='text') return textAt(d,p,x,y);
  if(!NB.rendered.has(pid)) paintVisible();
  const pr=e.pointerType==='pen'?(e.pressure||.5):.5;
  if(tool==='pen'||tool==='hl'||tool==='shape'){ const w=WID[tool][NB.wi[tool]||0], c=NB.col[tool]||'#000'; act={t:'draw',id:e.pointerId,tool,pid,d,p,pts:[x,y,pr],w,c,pen:e.pointerType==='pen',last:[x,y],still:Date.now(),live:liveCanvas(d)}; drawLive(); armHold(); return; }
  if(tool==='er'){ act={t:'er',id:e.pointerId,pid,d,p,b:snap(pid),r:WID.er[NB.wi.er||0]/2,changed:false,live:liveCanvas(d)}; eraseAt(x,y); return; }
  if(tool==='lasso'){ act={t:'lasso',id:e.pointerId,pid,d,p,pts:[x,y],live:liveCanvas(d)}; drawLasso(); return; } }
function coalesced(e){ try{ const l=e.getCoalescedEvents&&e.getCoalescedEvents(); if(l&&l.length) return l; }catch(_){} return [e]; }
function onMove(e){ const sc=$('#nbsc'); if(ptrs.has(e.pointerId)){ const q=ptrs.get(e.pointerId); q.x=e.clientX; q.y=e.clientY; }
  if(gest) return;
  if(!act||act.id!==e.pointerId) return;
  if(act.t==='pan'){ const dx=e.clientX-act.x, dy=e.clientY-act.y; if(Math.abs(dx)+Math.abs(dy)>4) act.moved=true; if(act.nat) return; const n=performance.now(), dt=Math.max(1,n-act.l[2]); act.v=[act.v[0]*.6+(e.clientX-act.l[0])/dt*.4,act.v[1]*.6+(e.clientY-act.l[1])/dt*.4]; act.l=[e.clientX,e.clientY,n]; sc.scrollLeft=act.sl-dx; sc.scrollTop=act.st-dy; return; }
  e.preventDefault();
  if(act.t==='draw'){ for(const ce of coalesced(e)){ const [x,y]=pt(ce,act.d,act.p); const l=act.last; if(Math.hypot(x-l[0],y-l[1])<.35/Math.max(.5,NB.s)) continue; act.pts.push(r1(x),r1(y),act.pen?Math.round((ce.pressure||.5)*100)/100:.5); act.last=[x,y]; if(Math.hypot(x-act.hx,y-act.hy)>3/NB.s){ armHold(); } } drawLive(); return; }
  if(act.t==='er'){ for(const ce of coalesced(e)){ const [x,y]=pt(ce,act.d,act.p); eraseAt(x,y); } return; }
  if(act.t==='lasso'){ const [x,y]=pt(e,act.d,act.p); act.pts.push(x,y); drawLasso(); return; }
  if(act.t==='seldrag'){ const [x,y]=pt(e,act.d,act.p); selTransform(x,y); } }
function onUp(e){ ptrs.delete(e.pointerId); if(e.type==='pointercancel'&&act&&act.t==='pan'){ act=null; return; } if(gest) return;
  if(!act||act.id!==e.pointerId) return; const a=act; act=null; clearTimeout(NB.holdT);
  if(a.t==='pan'){ if(!a.moved&&a.touch&&tapZoom(e)) return; if(a.moved&&a.touch&&!a.nat&&performance.now()-a.l[2]<60) startGlide(...a.v); if(!a.moved&&a.d&&NB.auOpen&&NB.au) seekFromTap(a.d,a.e0); return; }
  if(a.t==='draw') return finishStroke(a);
  if(a.t==='er'){ clearLive(a.d); if(a.changed) commitEls(a.pid,a.b); return; }
  if(a.t==='lasso'){ clearLive(a.d); return finishLasso(a); }
  if(a.t==='seldrag'){ NB.sel.drag=false; commitEls(a.pid,a.b); inkDirty(a.pid); drawSelBox(); } }
function cancelAct(){ if(!act) return; if(act.d) clearLive(act.d); if(act.t==='er'&&act.changed){ act.p.els=JSON.parse(act.b); inkDirty(act.pid); } if(act.t==='seldrag'){ act.p.els=JSON.parse(act.b); NB.sel.drag=false; inkDirty(act.pid); drawSelBox(); } act=null; clearTimeout(NB.holdT); }
function drawLive(){ const a=act, c=a.live.getContext('2d'), k=a.live.width/a.p.w; c.clearRect(0,0,a.live.width,a.live.height); drawStroke(c,{t:'s',k:a.tool==='hl'?'hl':'pen',pr:a.pen,c:a.c,w:a.w,p:a.pts},k); }
function armHold(){ if(!act||act.t!=='draw') return; clearTimeout(NB.holdT); act.hx=act.last[0]; act.hy=act.last[1]; if(act.tool==='hl'||act.tool==='shape') return;
  NB.holdT=setTimeout(()=>{ if(!act||act.t!=='draw') return; const r=recog(act.pts); if(r){ act.pts=r; act.snapped=true; act.pen=false; drawLive(); } },550); }
function finishStroke(a){ clearLive(a.d); let pts=a.pts; if(a.tool==='shape'&&!a.snapped){ const r=recog(pts); if(r) pts=r; }
  if(!a.snapped&&pts===a.pts) pts=simplify(pts,.25);
  const el={id:uuid(),t:'s',k:a.tool==='hl'?'hl':'pen',c:a.c,w:a.w,p:pts}; if(a.pen&&!a.snapped&&a.tool==='pen') el.pr=1;
  if(NB.rec&&NB.rec.mr&&NB.rec.mr.state==='recording'){ el.rec=NB.rec.id; el.tm=Math.round(performance.now()-NB.rec.t0-NB.rec.paused); }
  const b=snap(a.pid); a.p.els.push(el); commitEls(a.pid,b); }
function simplify(p,eps){ const n=p.length/3; if(n<4) return p; const keep=new Uint8Array(n); keep[0]=keep[n-1]=1; const st=[[0,n-1]];
  while(st.length){ const [i,j]=st.pop(); let md=0,mi=-1; const x1=p[i*3],y1=p[i*3+1],x2=p[j*3],y2=p[j*3+1], L=Math.hypot(x2-x1,y2-y1)||1e-9;
    for(let k=i+1;k<j;k++){ const d=Math.abs((x2-x1)*(y1-p[k*3+1])-(x1-p[k*3])*(y2-y1))/L; if(d>md){ md=d; mi=k; } } if(md>eps&&mi>0){ keep[mi]=1; st.push([i,mi],[mi,j]); } }
  const o=[]; for(let i=0;i<n;i++) if(keep[i]) o.push(p[i*3],p[i*3+1],p[i*3+2]); return o; }

/* ---------- reconocimiento de formas ---------- */
function recog(p){ const n=p.length/3; if(n<4) return null; const X=i=>p[i*3], Y=i=>p[i*3+1]; let L=0; for(let i=1;i<n;i++) L+=Math.hypot(X(i)-X(i-1),Y(i)-Y(i-1)); if(L<8) return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let i=0;i<n;i++){ x0=Math.min(x0,X(i)); x1=Math.max(x1,X(i)); y0=Math.min(y0,Y(i)); y1=Math.max(y1,Y(i)); }
  const dse=Math.hypot(X(n-1)-X(0),Y(n-1)-Y(0)), diag=Math.hypot(x1-x0,y1-y0), P=a=>a.flatMap(([x,y])=>[r1(x),r1(y),.5]);
  if(dse>.3*L){ let md=0; const ax=X(0),ay=Y(0),bx=X(n-1),by=Y(n-1); for(let i=0;i<n;i++) md=Math.max(md,Math.abs((bx-ax)*(ay-Y(i))-(ax-X(i))*(by-ay))/(dse||1));
    if(md<.06*L+1.5){ let [sx,sy,ex,ey]=[ax,ay,bx,by]; const ang=Math.atan2(ey-sy,ex-sx), sn=Math.round(ang/(Math.PI/4))*(Math.PI/4); if(Math.abs(ang-sn)<.07){ const len=Math.hypot(ex-sx,ey-sy); ex=sx+Math.cos(sn)*len; ey=sy+Math.sin(sn)*len; } return P([[sx,sy],[ex,ey]]); }
    const sp=simplify(p,Math.max(3,.05*L)); if(sp.length/3===4){ const q=[[sp[0],sp[1]],[sp[3],sp[4]],[sp[6],sp[7]],[sp[9],sp[10]]]; const l1=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]); if(l1>.6*L){ const tip=q[1]; return P([q[0],tip,q[2],tip,q[3]]); } }
    return null; }
  const cx=(x0+x1)/2, cy=(y0+y1)/2, rx=(x1-x0)/2||1, ry=(y1-y0)/2||1; let err=0; for(let i=0;i<n;i++) err+=Math.abs(Math.hypot((X(i)-cx)/rx,(Y(i)-cy)/ry)-1); err/=n;
  let m=0,md=0; for(let i=0;i<n;i++){ const dd=Math.hypot(X(i)-X(0),Y(i)-Y(0)); if(dd>md){ md=dd; m=i; } } const eps=Math.max(3,.06*diag);
  const h1=simplify(p.slice(0,(m+1)*3),eps), h2=simplify(p.slice(m*3),eps); let v=[]; for(let i=0;i<h1.length;i+=3) v.push([h1[i],h1[i+1]]); for(let i=3;i<h2.length;i+=3) v.push([h2[i],h2[i+1]]);
  if(v.length>2&&Math.hypot(v[0][0]-v[v.length-1][0],v[0][1]-v[v.length-1][1])<.2*diag) v.pop();
  for(let i=0;i<v.length&&v.length>3;){ const a=v[i], b=v[(i+1)%v.length]; if(Math.hypot(a[0]-b[0],a[1]-b[1])<.12*diag) v.splice((i+1)%v.length,1); else i++; }
  if(v.length===4&&err>.06){ let axis=true; for(let i=0;i<4;i++){ const a=v[i], b=v[(i+1)%4], an=Math.abs(Math.atan2(b[1]-a[1],b[0]-a[0]))%(Math.PI/2); if(Math.min(an,Math.PI/2-an)>.3) axis=false; } return axis?P([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]):P([...v,v[0]]); }
  if(v.length===3&&err>.08) return P([...v,v[0]]);
  if(err<.16){ let a=rx,b=ry; if(Math.abs(rx-ry)/Math.max(rx,ry)<.18) a=b=(rx+ry)/2; const o=[]; for(let i=0;i<=48;i++){ const t=i/48*Math.PI*2; o.push([cx+a*Math.cos(t),cy+b*Math.sin(t)]); } return P(o); }
  if(v.length===4) return P([...v,v[0]]); return null; }

/* ---------- goma ---------- */
function segDist(px,py,ax,ay,bx,by){ const dx=bx-ax, dy=by-ay, l=dx*dx+dy*dy; let t=l?((px-ax)*dx+(py-ay)*dy)/l:0; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-ax-t*dx,py-ay-t*dy); }
function hitEl(e,x,y,r){ if(e.t==='s'){ const p=e.p, rr=r+e.w/2; if(p.length===3) return Math.hypot(x-p[0],y-p[1])<=rr; for(let i=3;i<p.length;i+=3) if(segDist(x,y,p[i-3],p[i-2],p[i],p[i+1])<=rr) return true; return false; } const b=bboxOf(e); return x>=b[0]-r&&x<=b[2]+r&&y>=b[1]-r&&y<=b[3]+r; }
function eraseAt(x,y){ const a=act, els=a.p.els, r=a.r; let ch=false;
  if(NB.erMode==='stroke'){ const keep=els.filter(e=>!hitEl(e,x,y,r)); if(keep.length!==els.length){ a.p.els=keep; ch=true; } }
  else { const out=[]; for(const e of els){ if(e.t!=='s'){ if(hitEl(e,x,y,r)){ ch=true; continue; } out.push(e); continue; } if(!hitEl(e,x,y,r)){ out.push(e); continue; } ch=true; const p=e.p, rr=r+e.w/2; let seg=[];
      const flush=()=>{ if(seg.length>=6) out.push({...e,id:uuid(),p:seg}); seg=[]; };
      for(let i=0;i<p.length;i+=3){ if(Math.hypot(p[i]-x,p[i+1]-y)<=rr){ flush(); continue; } seg.push(p[i],p[i+1],p[i+2]); } flush(); } if(ch) a.p.els=out; }
  if(ch){ a.changed=true; inkDirty(a.pid); }
  const c=a.live.getContext('2d'), k=a.live.width/a.p.w; c.clearRect(0,0,a.live.width,a.live.height); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1; c.beginPath(); c.arc(x*k,y*k,r*k,0,7); c.stroke(); }

/* ---------- lazo y selección ---------- */
function drawLasso(){ const a=act, c=a.live.getContext('2d'), k=a.live.width/a.p.w; c.clearRect(0,0,a.live.width,a.live.height); c.setLineDash([6,5]); c.strokeStyle='#1f5fd1'; c.lineWidth=1.5; c.beginPath(); for(let i=0;i<a.pts.length;i+=2) (i?c.lineTo:c.moveTo).call(c,a.pts[i]*k,a.pts[i+1]*k); c.stroke(); c.setLineDash([]); }
function inPoly(x,y,P){ let ins=false; for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){ const xi=P[i],yi=P[i+1],xj=P[j],yj=P[j+1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi||1e-9)+xi)) ins=!ins; } return ins; }
function finishLasso(a){ const P=a.pts; if(P.length<6) return; const ids=[];
  for(const e of a.p.els){ if(e.t==='s'){ let n=0,t=0; for(let i=0;i<e.p.length;i+=3){ t++; if(inPoly(e.p[i],e.p[i+1],P)) n++; } if(t&&n/t>=.6) ids.push(e.id); } else { const b=bboxOf(e); if(inPoly((b[0]+b[2])/2,(b[1]+b[3])/2,P)) ids.push(e.id); } }
  if(!ids.length) return; NB.sel={pid:a.pid,ids}; drawSelBox(); }
const selEls=()=>{ if(!NB.sel) return []; const p=pageOf(NB.sel.pid); return p?p.els.filter(e=>NB.sel.ids.includes(e.id)):[]; };
function selBox(){ const L=selEls(); if(!L.length) return null; let b=[1e9,1e9,-1e9,-1e9]; for(const e of L){ const q=bboxOf(e); b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]; } return b; }
function drawSelBox(){ $$('.nbsb').forEach(x=>x.remove()); const bar=$('#nb_selbar'); if(!NB.sel){ if(bar) bar.style.display='none'; return; } const b=selBox(), d=pageEl(NB.sel.pid); if(!b||!d){ NB.sel=null; if(bar) bar.style.display='none'; return; } const s=sOf(pageOf(NB.sel.pid));
  const el=document.createElement('div'); el.className='nbsb'; Object.assign(el.style,{left:b[0]*s-4+'px',top:b[1]*s-4+'px',width:(b[2]-b[0])*s+8+'px',height:(b[3]-b[1])*s+8+'px'}); el.innerHTML='<i class="nbh"></i>'; d.appendChild(el);
  if(NB.sel.drag){ const c=liveCanvas(d), k=c.width/pageOf(NB.sel.pid).w, cx=c.getContext('2d'); cx.clearRect(0,0,c.width,c.height); renderInk(cx,{els:selEls()},k); } else clearLive(d);
  if(bar){ bar.style.display='flex'; bar.innerHTML=COLORS.slice(0,6).map(c=>`<button class="nbc" data-scol="${c}" style="--c:${c}"></button>`).join('')+`<span class="nbsep"></span><button class="nbtx" data-sa="dup">Duplicar</button><button class="nbtx" data-sa="copy">Copiar</button><button class="nbtx" data-sa="cut">Cortar</button><button class="nbtx bad" data-sa="del">Borrar</button><button class="nbt" data-sa="x" title="Quitar selección">${ic('x')}</button>`; } }
function selHit(x,y){ const b=selBox(); if(!b) return null; const s=sOf(pageOf(NB.sel.pid)), hs=(NB.mob?22:14)/s; if(Math.abs(x-b[2])<hs&&Math.abs(y-b[3])<hs) return 'scale'; if(x>=b[0]-4/s&&x<=b[2]+4/s&&y>=b[1]-4/s&&y<=b[3]+4/s) return 'move'; return null; }
function selTransform(x,y){ const a=act, p=pageOf(a.pid), b0=(()=>{ let b=[1e9,1e9,-1e9,-1e9]; for(const e of a.orig){ const q=bboxOf(e); b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]; } return b; })();
  let f=1, dx=0, dy=0; if(a.mode==='move'){ dx=x-a.x0; dy=y-a.y0; } else { const w0=b0[2]-b0[0], h0=b0[3]-b0[1]; f=Math.max(.1,Math.max((x-b0[0])/(w0||1),(y-b0[1])/(h0||1))); }
  const map=new Map(a.orig.map(e=>[e.id,e])); p.els=p.els.map(e=>{ const o=map.get(e.id); if(!o) return e; return xform(o,f,b0[0],b0[1],dx,dy); }); drawSelBox(); }
function xform(o,f,ox,oy,dx,dy){ const T=(x,y)=>[r1(ox+(x-ox)*f+dx),r1(oy+(y-oy)*f+dy)]; const e={...o};
  if(o.t==='s'){ const q=[]; for(let i=0;i<o.p.length;i+=3){ const [x,y]=T(o.p[i],o.p[i+1]); q.push(x,y,o.p[i+2]); } e.p=q; e.w=r1(o.w*f)||o.w; }
  else if(o.t==='tx'){ [e.x,e.y]=T(o.x,o.y); e.fs=Math.max(4,r1(o.fs*f)); } else { [e.x,e.y]=T(o.x,o.y); e.w=r1(o.w*f); e.h=r1(o.h*f); } return e; }
function selAction(k){ if(!NB.sel) return; const pid=NB.sel.pid, p=pageOf(pid), b=snap(pid);
  if(k==='x'){ NB.sel=null; return drawSelBox(); }
  if(k==='copy'||k==='cut'){ NB.clip=JSON.parse(JSON.stringify(selEls())); toast(k==='cut'?'Cortado':'Copiado'); if(k==='copy') return renderOpts(); }
  if(k==='del'||k==='cut'){ p.els=p.els.filter(e=>!NB.sel.ids.includes(e.id)); NB.sel=null; drawSelBox(); renderOpts(); return commitEls(pid,b); }
  if(k==='dup'){ const cp=selEls().map(e=>({...xform(e,1,0,0,14,14),id:uuid()})); p.els.push(...cp); NB.sel={pid,ids:cp.map(e=>e.id)}; commitEls(pid,b); return drawSelBox(); } }
function paste(){ if(!NB.clip) return; const p=NB.doc.pages[NB.cur], b=snap(p.id); const cp=NB.clip.map(e=>({...xform(e,1,0,0,18,18),id:uuid()})); p.els.push(...cp); NB.clip=cp; NB.tool='lasso'; NB.sel={pid:p.id,ids:cp.map(e=>e.id)}; commitEls(p.id,b); setTool('lasso'); drawSelBox(); }
function recolor(c){ if(!NB.sel) return; const pid=NB.sel.pid, p=pageOf(pid), b=snap(pid); p.els=p.els.map(e=>NB.sel.ids.includes(e.id)&&e.t!=='im'?{...e,c}:e); commitEls(pid,b); drawSelBox(); }

/* ---------- texto ---------- */
function textAt(d,p,x,y){ const hit=[...p.els].reverse().find(e=>e.t==='tx'&&hitEl(e,x,y,2)); const fs=hit?hit.fs:ls.get('mgg.nb.fs',16), col=hit?hit.c:(NB.col.text||'#1d1d1f'), s=sOf(p);
  $('.nbtxed')?.blur(); const ta=document.createElement('textarea'); ta.className='nbtxed'; ta.value=hit?hit.txt:''; ta.spellcheck=true;
  const X=hit?hit.x:x, Y=hit?hit.y:y-fs*.6; Object.assign(ta.style,{left:X*s+'px',top:Y*s+'px',font:txFont(fs,s),color:col,lineHeight:'1.25'}); d.appendChild(ta);
  if(hit){ p.els=p.els.filter(e=>e!==hit); inkDirty(p.id); }
  const fit=()=>{ ta.style.height='auto'; ta.style.height=ta.scrollHeight+'px'; ta.style.width='auto'; _mx.font=txFont(fs,s); ta.style.width=Math.max(80,Math.min(d.clientWidth-X*s-6,...ta.value.split('\n').map(l=>_mx.measureText(l).width+24)))+'px'; }; fit(); ta.oninput=fit;
  const before=hit?JSON.stringify([...p.els,hit]):snap(p.id);
  ta.onblur=()=>{ const t=ta.value.replace(/\s+$/,''); ta.remove(); if(t) p.els.push({id:hit?hit.id:uuid(),t:'tx',x:r1(X),y:r1(Y),txt:t,fs,c:col}); const after=snap(p.id); if(after!==before){ pushUndo({t:'els',pid:p.id,b:before,a:after}); touched(p.id); } else inkDirty(p.id); };
  ta.onkeydown=e=>{ if(e.key==='Escape'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey))){ e.preventDefault(); ta.blur(); } e.stopPropagation(); };
  setTimeout(()=>{ ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length); },20); }

/* ---------- imágenes ---------- */
async function insertImage(f){ if(!f) return; const b=await shrinkImage(f); const bm=await createImageBitmap(b); const path=newFile(b.type.includes('png')?'png':'jpg'); await putFile(path,b); (NB.doc.sizes ||= {})[path]=b.size;
  const p=NB.doc.pages[NB.cur]||NB.doc.pages[0], w=Math.min(p.w*.6,bm.width), h=w*bm.height/bm.width; const sc=$('#nbsc'), d=pageEl(p.id), r=d.getBoundingClientRect(), sr=sc.getBoundingClientRect();
  const cy=Math.max(10,Math.min(p.h-h-10,((sr.top+sr.height/2)-r.top)/sOf(p)-h/2)); const el={id:uuid(),t:'im',path,x:r1((p.w-w)/2),y:r1(cy),w:r1(w),h:r1(h)};
  const bf=snap(p.id); p.els.push(el); commitEls(p.id,bf); setTool('lasso'); NB.sel={pid:p.id,ids:[el.id]}; drawSelBox(); }

/* ---------- páginas ---------- */
function addPage(after,tpl){ const before=JSON.stringify(NB.doc.pages); const ref=NB.doc.pages[after]||NB.doc.pages[NB.doc.pages.length-1]; let bg={t:'tpl',tpl:tpl||'blank',paper:'w'};
  if(ref&&ref.bg.t==='tpl'&&!tpl) bg={...ref.bg}; const w=ref?.bg.t==='tpl'?ref.w:A4[0], h=ref?.bg.t==='tpl'?ref.h:A4[1];
  NB.doc.pages.splice(after+1,0,{id:uuid(),w,h,bg,els:[]}); commitPages(before); setTimeout(()=>scrollToPage(after+1),30); }
function scrollToPage(i){ const d=$('#nbpg')?.children[i]; if(d&&d.dataset.pid){ stopGlide(); $('#nbsc').scrollTop=d.offsetTop-(NB.mob?5:12); } }
function askPage(){ const n=NB.doc.pages.length; prompt2('Ir a la página','1 – '+n,v=>{ const i=parseInt(v,10); if(i>=1&&i<=n){ scrollToPage(i-1); curPage(); } else if(v.trim()) toast('El documento tiene '+n+' páginas'); }); const i=$('#pr_v'); i.inputMode='numeric'; i.enterKeyHint='go'; }
/* Índice del propio PDF (si lo trae): título y página de este documento. */
async function outline(){ const out=[]; for(const f of [...new Set(NB.doc.pages.filter(p=>p.bg.t==='pdf').map(p=>p.bg.file))]){ const d=await pdfDoc(f), at=new Map(NB.doc.pages.map((p,i)=>[p.bg.file===f?p.bg.n:-1,i]));
    const walk=async(L,lv)=>{ for(const o of L||[]){ let n=null; try{ let t=o.dest; if(typeof t==='string') t=await d.getDestination(t); if(t) n=typeof t[0]==='object'?await d.getPageIndex(t[0]):t[0]; }catch(e){} if(n!=null&&at.has(n)) out.push([o.title,at.get(n),lv]); if(lv<3) await walk(o.items,lv+1); } }; await walk(await d.getOutline(),0); } return out; }
function pagesPanel(){ const P=NB.doc.pages; let only=false, io=null, alive=true; const Q=new Set(); let busyQ=false;
  // las miniaturas se pintan de una en una y solo las que se ven
  const pump=async()=>{ if(busyQ) return; busyQ=true; while(Q.size&&alive){ const cv=[...Q].pop(); Q.delete(cv); if(!cv.isConnected||cv._ok) continue; cv._ok=1; const p=NB.doc&&NB.doc.pages[+cv.dataset.th]; if(!p) continue; const k=2*90/p.w; cv.width=180; cv.height=Math.round(p.h*k); const c=cv.getContext('2d');
      try{ await renderBg(c,p,k,cv.width,cv.height); const imgs=new Map(); for(const e of p.els) if(e.t==='im'){ const im=await imgReady(e.path); if(im) imgs.set(e.path,im); } renderInk(c,p,k,{imgs}); }catch(e){} } busyQ=false; };
  const draw=()=>{ const L=$('#pp_l'); if(!L) return; const P=NB.doc.pages, top=L.scrollTop; L.innerHTML=P.map((p,i)=>only&&!p.mark?'':`<div class="ppi ${i===NB.cur?'on':''}" data-pi="${i}"><canvas data-th="${i}" width="90" height="${Math.round(90*p.h/p.w)}" style="aspect-ratio:${p.w}/${p.h}"></canvas><div class="ppa"><b>${i+1}${p.mark?' ★':''}</b>
      <button class="nbt sm ${p.mark?'on':''}" data-pa="mark" title="Marcador">${ic('star')}</button><button class="nbt sm" data-pa="up" title="Subir" ${i?'':'disabled'}>↑</button><button class="nbt sm" data-pa="down" title="Bajar" ${i<P.length-1?'':'disabled'}>↓</button><button class="nbt sm" data-pa="dup" title="Duplicar">${ic('copy')}</button><button class="nbt sm" data-pa="del" title="Eliminar" ${P.length>1?'':'disabled'}>${ic('trash')}</button></div></div>`).join('')||'<p class="mut">No hay páginas marcadas.</p>';
    L.scrollTop=top; io?.disconnect(); io=new IntersectionObserver(es=>{ for(const e of es) e.isIntersecting?Q.add(e.target):Q.delete(e.target); pump(); },{root:L,rootMargin:'150px 0px'}); $$('[data-th]',L).forEach(c=>io.observe(c)); };
  modal(`<div class="acts top"><h2 style="margin:0;flex:1">Páginas</h2><button class="btn" data-close>Cerrar</button></div>
   <div class="nbchips" id="pp_tabs" style="margin:4px 0 10px" hidden><button class="nbchip on" data-pt="p">Miniaturas</button><button class="nbchip" data-pt="i">Índice</button></div><div id="pp_idx" class="nbmvl" hidden></div>
   <div id="pp_pg"><div class="row wrap" style="gap:8px;margin:8px 0 12px"><button class="btn sm" id="pp_go">Ir a la página…</button><label class="row" style="font-size:12px;gap:5px"><input type="checkbox" id="pp_only"> Solo marcadas</label><label class="row" style="font-size:12px;gap:5px"><input type="checkbox" id="pp_org" ${NB.mob?'':'checked'}> Organizar</label></div>
   <div class="row wrap pporg" style="gap:8px;margin:0 0 12px"><select class="inp" id="pp_tpl" style="width:auto">${Object.entries(TPL).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button class="btn sm" id="pp_add">Añadir al final</button>
     <label class="btn ghost sm" style="cursor:pointer">Añadir PDF o imagen<input type="file" id="pp_file" accept="application/pdf,image/*" multiple hidden></label></div>
   <div class="ppl" id="pp_l"></div></div>`,'wide pp'); S.modalClean=()=>{ alive=false; io?.disconnect(); };
  const org=()=>S.modal.classList.toggle('org',$('#pp_org').checked); org(); $('#pp_org').onchange=org; draw(); $(`.ppi[data-pi="${NB.cur}"]`)?.scrollIntoView({block:'center'});
  $('#pp_go').onclick=askPage;
  outline().then(O=>{ if(!O.length||!alive||!$('#pp_idx')) return; $('#pp_tabs').hidden=false; let cur=-1; O.forEach((o,k)=>{ if(o[1]<=NB.cur) cur=k; }); $('#pp_idx').innerHTML=O.map(([t,i,l],k)=>`<button class="nbmv ${k===cur?'on':''}" data-gp="${i}" style="padding-left:${12+l*16}px"><span>${esc(t)}</span><em>${i+1}</em></button>`).join('');
    $('#pp_idx').onclick=e=>{ const b=e.target.closest('[data-gp]'); if(b){ closeModal(); scrollToPage(+b.dataset.gp); } };
    $('#pp_tabs').onclick=e=>{ const b=e.target.closest('[data-pt]'); if(!b) return; const ix=b.dataset.pt==='i'; $$('#pp_tabs button').forEach(x=>x.classList.toggle('on',x===b)); $('#pp_idx').hidden=!ix; $('#pp_pg').hidden=ix; if(ix) $('#pp_idx .on')?.scrollIntoView({block:'center'}); }; }).catch(()=>{});
  $('#pp_only').onchange=e=>{ only=e.target.checked; draw(); };
  $('#pp_add').onclick=()=>{ addPage(P.length-1,$('#pp_tpl').value); NB.doc.pages[NB.doc.pages.length-1].bg.paper=(P[0]&&P[0].bg.paper)||'w'; closeModal(); };
  $('#pp_file').onchange=async e=>{ const fs=[...e.target.files]; closeModal(); await appendFiles(fs); };
  $('#pp_l').onclick=e=>{ const it=e.target.closest('[data-pi]'); if(!it) return; const i=+it.dataset.pi, a=e.target.closest('[data-pa]'); const before=JSON.stringify(NB.doc.pages);
    if(!a){ closeModal(); return setTimeout(()=>scrollToPage(i),30); } const k=a.dataset.pa, Q=NB.doc.pages;
    if(k==='mark') Q[i].mark=!Q[i].mark; else if(k==='up'&&i>0) [Q[i-1],Q[i]]=[Q[i],Q[i-1]]; else if(k==='down'&&i<Q.length-1) [Q[i+1],Q[i]]=[Q[i],Q[i+1]];
    else if(k==='dup'){ const c=JSON.parse(JSON.stringify(Q[i])); c.id=uuid(); c.els.forEach(e=>e.id=uuid()); Q.splice(i+1,0,c); } else if(k==='del'&&Q.length>1) Q.splice(i,1); else return;
    commitPages(before); draw(); }; }
async function appendFiles(files){ const before=JSON.stringify(NB.doc.pages); NB.doc.sizes ||= {}; const at=NB.doc.pages.length;
  try{ for(const f of files){ if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){ const lib=await needPdf(); const bytes=new Uint8Array(await f.arrayBuffer()); const d=await lib.getDocument({data:bytes.slice(),standardFontDataUrl:LIB.fonts,cMapUrl:LIB.cmaps,cMapPacked:true,isEvalSupported:false}).promise; const file=newFile('pdf'); await putFile(file,new Blob([bytes],{type:'application/pdf'})); NB.doc.sizes[file]=bytes.length; NB.pdfs.set(file,Promise.resolve(d));
        for(let i=0;i<d.numPages;i++){ const vp=(await d.getPage(i+1)).getViewport({scale:1}); NB.doc.pages.push({id:uuid(),w:r1(vp.width),h:r1(vp.height),bg:{t:'pdf',file,n:i},els:[]}); } }
      else if(f.type.startsWith('image/')){ const b=await shrinkImage(f); const bm=await createImageBitmap(b); const path=newFile(b.type.includes('png')?'png':'jpg'); await putFile(path,b); NB.doc.sizes[path]=b.size; NB.doc.pages.push({id:uuid(),w:595,h:r1(595*bm.height/bm.width),bg:{t:'img',path},els:[]}); } }
    commitPages(before); setTimeout(()=>scrollToPage(at),50); }catch(e){ console.error(e); toast('No se pudo añadir: '+(e.message||e)); } }

/* ---------- audio ---------- */
async function toggleRec(){ if(NB.rec) return stopRec(); if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder) return toast('Este navegador no permite grabar audio');
  let stream; try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ return toast('Sin permiso de micrófono'); }
  const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const mr=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:48000}:{}); const chunks=[]; mr.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
  const id=uuid(); NB.rec={id,mr,stream,t0:performance.now(),paused:0,chunks,nb:NB.id};
  mr.onstop=async()=>{ stream.getTracks().forEach(t=>t.stop()); const r=NB.rec&&NB.rec.id===id?NB.rec:null; const dur=(performance.now()-(r?r.t0:performance.now()))/1000; const blob=new Blob(chunks,{type:mr.mimeType||mime||'audio/webm'});
    const doc=NB.id===(r?r.nb:null)?NB.doc:null; NB.rec=null; recUI(); if(!blob.size) return; const ext=blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm'; const path=newFile(ext); await putFile(path,blob);
    const target=doc||await loadDoc(r.nb); target.recs.push({id,path,dur:Math.round(dur),created:new Date().toISOString(),size:blob.size,name:'Grabación '+(target.recs.length+1)}); (target.sizes ||= {})[path]=blob.size;
    if(doc){ dirty(); saveNow(); if(NB.auOpen) renderAudio(); } else await writeDoc(r.nb,target); toast('Grabación guardada'); };
  mr.start(1000); recUI(); NB.recTick=setInterval(recUI,500); toast('Grabando · lo que escribas quedará sincronizado con el audio'); }
function stopRec(){ if(!NB.rec) return; clearInterval(NB.recTick); try{ NB.rec.mr.stop(); }catch(e){} }
function recUI(){ const b=$('#nb_rec'); if(!b) return; if(NB.rec){ b.classList.add('rec'); b.innerHTML=ic('mic')+`<span>${fmtT((performance.now()-NB.rec.t0)/1000)}</span>`; } else { clearInterval(NB.recTick); b.classList.remove('rec'); b.innerHTML=ic('mic'); } }
function renderAudio(){ const el=$('#nb_aup'); if(!el) return; if(!NB.auOpen){ el.style.display='none'; return; } el.style.display='';
  const R=NB.doc.recs; const cur=NB.au&&NB.au.rec; const a=NB.au&&NB.au.el;
  el.innerHTML=R.length?`<div class="aur">${R.map(r=>`<button class="nbchip ${cur===r.id?'on':''}" data-aur="${r.id}">${esc(r.name||'Grabación')} · ${fmtT(r.dur||0)}</button>`).join('')}</div>
    ${cur?`<div class="aup"><button class="nbt" id="au_pp">${ic(a&&!a.paused?'pause':'play')}</button><span id="au_t">${fmtT(a?a.currentTime:0)}</span><input type="range" id="au_s" min="0" max="1000" value="0"><span>${fmtT((R.find(r=>r.id===cur)||{}).dur||0)}</span>
      <select id="au_sp" class="nbfs"><option value="1">1×</option><option value="1.5">1,5×</option><option value="2">2×</option><option value=".75">0,75×</option></select><button class="nbtx" id="au_ren">Renombrar</button><button class="nbtx bad" id="au_del">Borrar</button></div>`:'<p class="mut" style="margin:6px 0 0;font-size:12px">Elige una grabación. Mientras suena, lo escrito después se ve atenuado; con la mano (✋) toca un trazo para saltar a ese momento.</p>'}`
    :'<p class="mut" style="margin:0;font-size:12px">Aún no hay grabaciones. Pulsa el micrófono para grabar mientras escribes o dibujas.</p>';
  if(a&&$('#au_sp')) $('#au_sp').value=String(a.playbackRate); auTick(); renderOpts(); }
async function playRec(id,at){ const r=NB.doc.recs.find(x=>x.id===id); if(!r) return; if(!NB.au||NB.au.rec!==id){ if(NB.au) NB.au.el.pause(); const b=await getBlob(r.path); if(!b) return toast('No se encuentra el audio'); const el=new Audio(URL.createObjectURL(b)); el.preload='auto';
    NB.au={rec:id,el}; el.ontimeupdate=()=>{ auTick(); fadeTick(); }; el.onplay=el.onpause=el.onended=()=>{ renderAudio(); repaintAll(); }; }
  if(at!=null){ NB.au.el.currentTime=Math.max(0,at); } renderAudio(); }
function auTick(){ const a=NB.au&&NB.au.el, s=$('#au_s'), t=$('#au_t'); if(!a||!s) return; const r=NB.doc.recs.find(x=>x.id===NB.au.rec); const dur=a.duration&&isFinite(a.duration)?a.duration:(r&&r.dur)||1; if(!NB.au.drag) s.value=Math.round(a.currentTime/dur*1000); t.textContent=fmtT(a.currentTime); }
let fadeT=0; function fadeTick(){ const n=performance.now(); if(n-fadeT<200) return; fadeT=n; repaintAll(); }
function repaintAll(){ for(const p of NB.doc.pages) if(p.els.some(e=>e.rec)) inkDirty(p.id); }
function seekFromTap(d,e){ const p=pageOf(d.dataset.pid), [x,y]=pt(e,d,p); const hit=[...p.els].reverse().find(el=>el.rec&&hitEl(el,x,y,6)); if(!hit) return; playRec(hit.rec,Math.max(0,hit.tm/1000-1)).then(()=>NB.au&&NB.au.el.play()); }

/* ---------- exportar ---------- */
async function compositePage(p,k,withBg){ const W=Math.round(p.w*k), H=Math.round(p.h*k); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); if(withBg) await renderBg(c,p,k,W,H);
  const imgs=new Map(); for(const e of p.els) if(e.t==='im'){ const im=await imgReady(e.path); if(im) imgs.set(e.path,im); } const keep=NB.au; NB.au=null; renderInk(c,p,k,{imgs}); NB.au=keep; return cv; }
function saveBlob(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
const fname=t=>String(t||'Notas').replace(/[\\/:*?"<>|]+/g,'_').trim()||'Notas';
const canvasBytes=(cv,type,q)=>new Promise(r=>cv.toBlob(b=>b.arrayBuffer().then(x=>r(new Uint8Array(x))),type,q));
async function exportPDF(doc,title){ toast('Preparando PDF…'); try{ await loadScript(LIB.pdflib[0],LIB.pdflib[1]); const {PDFDocument,rgb}=PDFLib; const out=await PDFDocument.create(); const srcs=new Map();
    for(const p of doc.pages){ const hasInk=p.els.length>0;
      if(p.bg.t==='pdf'){ let src=srcs.get(p.bg.file); if(!src){ const b=await getBlob(p.bg.file); src=await PDFDocument.load(new Uint8Array(await b.arrayBuffer()),{ignoreEncryption:true}); srcs.set(p.bg.file,src); }
        const [cp]=await out.copyPages(src,[p.bg.n]); const rot=((cp.getRotation().angle%360)+360)%360;
        if(rot===0){ out.addPage(cp); if(hasInk){ const cb=cp.getCropBox(); const png=await out.embedPng(await canvasBytes(await compositePage(p,2.5,false),'image/png')); cp.drawImage(png,{x:cb.x,y:cb.y,width:cb.width,height:cb.height}); } continue; }
        const pg=out.addPage([p.w,p.h]); const jpg=await out.embedJpg(await canvasBytes(await compositePage(p,2.5,true),'image/jpeg',.9)); pg.drawImage(jpg,{x:0,y:0,width:p.w,height:p.h}); continue; }
      const pg=out.addPage([p.w,p.h]);
      if(p.bg.t==='img'){ const b=await getBlob(p.bg.path); const by=new Uint8Array(await b.arrayBuffer()); const im=b.type.includes('png')?await out.embedPng(by):await out.embedJpg(by); pg.drawImage(im,{x:0,y:0,width:p.w,height:p.h}); }
      else { const hex=PAPER[p.bg.paper||'w']; if(hex!=='#ffffff'){ const n=parseInt(hex.slice(1),16); pg.drawRectangle({x:0,y:0,width:p.w,height:p.h,color:rgb((n>>16)/255,((n>>8)&255)/255,(n&255)/255)}); }
        if(p.bg.tpl&&p.bg.tpl!=='blank'){ const tcv=document.createElement('canvas'); const k=2; tcv.width=Math.round(p.w*k); tcv.height=Math.round(p.h*k); const tc=tcv.getContext('2d'); drawTpl(tc,{...p,bg:{...p.bg,paper:'w'}},k,tcv.width,tcv.height);
          const id=tc.getImageData(0,0,tcv.width,tcv.height); for(let i=0;i<id.data.length;i+=4){ if(id.data[i]>250&&id.data[i+1]>250&&id.data[i+2]>250) id.data[i+3]=0; } tc.putImageData(id,0,0); const png=await out.embedPng(await canvasBytes(tcv,'image/png')); pg.drawImage(png,{x:0,y:0,width:p.w,height:p.h}); } }
      if(hasInk){ const png=await out.embedPng(await canvasBytes(await compositePage(p,2.5,false),'image/png')); pg.drawImage(png,{x:0,y:0,width:p.w,height:p.h}); } }
    const bytes=await out.save(); saveBlob(new Blob([bytes],{type:'application/pdf'}),fname(title)+'.pdf'); toast('PDF listo'); }catch(e){ console.error(e); toast('No se pudo exportar: '+(e.message||e)); } }
async function exportPPTX(doc,title){ toast('Preparando PowerPoint…'); try{ await loadScript(LIB.pptx[0],LIB.pptx[1]); const P=new PptxGenJS(); const p0=doc.pages[0]; const LW=p0.w/72, LH=p0.h/72; P.defineLayout({name:'NB',width:LW,height:LH}); P.layout='NB'; P.title=title||'Notas';
    for(const p of doc.pages){ const cv=await compositePage(p,2,true); const data=cv.toDataURL('image/jpeg',.9); const f=Math.min(LW/(p.w/72),LH/(p.h/72)), w=p.w/72*f, h=p.h/72*f; const sl=P.addSlide(); sl.background={color:'FFFFFF'}; sl.addImage({data,x:(LW-w)/2,y:(LH-h)/2,w,h}); }
    const blob=await P.write({outputType:'blob'}); saveBlob(blob,fname(title)+'.pptx'); toast('PowerPoint listo'); }catch(e){ console.error(e); toast('No se pudo exportar: '+(e.message||e)); } }

/* ---------- acciones de la barra ---------- */
function setTool(t,quiet){ NB.tool=t; if(!quiet) ls.set('mgg.nb.tool',t); $$('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t)); if(t!=='lasso'&&NB.sel){ NB.sel=null; drawSelBox(); } $('#nbsc')?.setAttribute('data-tool',t); renderOpts(); }
function onClick(e){ const pgo=e.target.closest('[data-pgo]'); if(pgo) return stepPage(+pgo.dataset.pgo); const t=e.target.closest('[data-tool]'); if(t) return setTool(t.dataset.tool);
  const c=e.target.closest('[data-col]'); if(c){ NB.col[NB.tool]=c.dataset.col; ls.set('mgg.nb.col',NB.col); return renderOpts(); }
  const w=e.target.closest('[data-wi]'); if(w){ NB.wi[NB.tool]=+w.dataset.wi; ls.set('mgg.nb.wi',NB.wi); return renderOpts(); }
  const em=e.target.closest('[data-erm]'); if(em){ NB.erMode=em.dataset.erm; ls.set('mgg.nb.erm',NB.erMode); return renderOpts(); }
  const sc=e.target.closest('[data-scol]'); if(sc) return recolor(sc.dataset.scol);
  const sa=e.target.closest('[data-sa]'); if(sa) return selAction(sa.dataset.sa);
  const ar=e.target.closest('[data-aur]'); if(ar) return playRec(ar.dataset.aur);
  const id=(e.target.closest('button')||{}).id;
  if(id==='nb_edit') return toggleEdit(); if(id==='nb_find') return openFind(); if(id==='nb_pgn') return askPage(); if(id==='nb_fx') return closeFind(); if(id==='nb_fs2') return stepFind(1); if(id==='nb_fp') return stepFind(-1);
  if(id==='nb_back') return closeNb(); if(id==='nb_undo') return applyUndo(false); if(id==='nb_redo') return applyUndo(true);
  if(id==='nb_img') return $('#nb_imgf').click(); if(id==='nb_pg') return pagesPanel(); if(id==='nb_add'||id==='nb_addend') return addPage(id==='nb_addend'?NB.doc.pages.length-1:NB.cur);
  if(id==='nb_zi') return setZoom(NB.zoom*1.2); if(id==='nb_zo') return setZoom(NB.zoom/1.2); if(id==='nb_paste') return paste();
  if(id==='nb_rec') return toggleRec(); if(id==='nb_au'){ NB.auOpen=!NB.auOpen; $('#nb_au').classList.toggle('on',NB.auOpen); if(!NB.auOpen&&NB.au){ NB.au.el.pause(); NB.au=null; repaintAll(); } return renderAudio(); }
  if(id==='au_pp'){ const a=NB.au&&NB.au.el; if(a){ a.paused?a.play():a.pause(); } return; }
  if(id==='au_del'){ const r=NB.doc.recs.find(x=>x.id===NB.au.rec); return confirm2('Borrar grabación',r.name||'',()=>{ NB.au.el.pause(); NB.au=null; NB.doc.recs=NB.doc.recs.filter(x=>x!==r); for(const p of NB.doc.pages) for(const el of p.els) if(el.rec===r.id){ delete el.rec; delete el.tm; } rmFiles([r.path]); dirty(); renderAudio(); repaintAll(); }); }
  if(id==='au_ren'){ const r=NB.doc.recs.find(x=>x.id===NB.au.rec); return prompt2('Renombrar grabación','Nombre',v=>{ v=v.trim(); if(v){ r.name=v; dirty(); renderAudio(); } },r.name||''); }
  if(id==='nb_more') return popMenu(e.target.closest('button'),[['pdf','Exportar a PDF'],['pptx','Exportar a PowerPoint'],['pdf1','Exportar esta página a PDF'],null,...(NB.mob?[['au','Grabaciones de audio'],['add','Añadir página aquí'],null]:[]),['ren','Renombrar'],['fav',meta(NB.id)?.data.fav?'Quitar de favoritas':'Añadir a favoritas'],['fit','Ajustar al ancho']],k=>{
    const m=meta(NB.id); saveNow(); if(k==='pdf') return exportPDF(NB.doc,m.data.title); if(k==='pptx') return exportPPTX(NB.doc,m.data.title); if(k==='pdf1') return exportPDF({...NB.doc,pages:[NB.doc.pages[NB.cur]]},m.data.title+' - p'+(NB.cur+1));
    if(k==='ren') return prompt2('Renombrar','Título',v=>{ v=v.trim(); if(v){ update(NB.id,{title:v}); $('#nb_title').value=v; } },m.data.title||''); if(k==='fav') return update(NB.id,{fav:!m.data.fav}); if(k==='fit') return setZoom(1); if(k==='add') return addPage(NB.cur); if(k==='au'){ NB.auOpen=!NB.auOpen; renderAudio(); } }); }
function onChange(e){ if(e.target.id==='nb_imgf'){ insertImage(e.target.files[0]); e.target.value=''; } if(e.target.id==='nb_cp'){ NB.col[NB.tool]=e.target.value; ls.set('mgg.nb.col',NB.col); renderOpts(); if(NB.sel) recolor(e.target.value); }
  if(e.target.id==='nb_fs') ls.set('mgg.nb.fs',+e.target.value); if(e.target.id==='au_sp'&&NB.au) NB.au.el.playbackRate=+e.target.value; }
function onInput(e){ if(e.target.id==='nb_fq'){ clearTimeout(NB.fT); NB.fT=setTimeout(()=>runFind(true),160); return; } if(e.target.id==='au_s'&&NB.au){ const a=NB.au.el, r=NB.doc.recs.find(x=>x.id===NB.au.rec); const dur=a.duration&&isFinite(a.duration)?a.duration:(r&&r.dur)||1; a.currentTime=e.target.value/1000*dur; NB.au.scrub=true; repaintAll(); NB.au.scrub=false; } }
document.addEventListener('keydown',e=>{ if(S.view!=='nb'||NB.mode!=='ed'||S.modal) return; const tg=e.target; if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT')) return; const k=e.key.toLowerCase(), ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&k==='f'){ e.preventDefault(); return openFind(); }
  if(ctrl&&k==='z'){ e.preventDefault(); return applyUndo(e.shiftKey); } if(ctrl&&k==='y'){ e.preventDefault(); return applyUndo(true); }
  if(ctrl&&k==='c'&&NB.sel){ e.preventDefault(); return selAction('copy'); } if(ctrl&&k==='x'&&NB.sel){ e.preventDefault(); return selAction('cut'); } if(ctrl&&k==='v'&&NB.clip){ e.preventDefault(); return paste(); } if(ctrl&&k==='d'&&NB.sel){ e.preventDefault(); return selAction('dup'); }
  if((k==='delete'||k==='backspace')&&NB.sel){ e.preventDefault(); return selAction('del'); } if(k==='escape'){ if(NB.fd) return closeFind(); if(NB.sel){ NB.sel=null; drawSelBox(); } return; }
  if(ctrl&&(k==='+'||k==='=')){ e.preventDefault(); return setZoom(NB.zoom*1.2); } if(ctrl&&k==='-'){ e.preventDefault(); return setZoom(NB.zoom/1.2); } if(ctrl&&k==='0'){ e.preventDefault(); return setZoom(1); }
  if(ctrl||e.altKey) return; if(k==='arrowright'||k==='pagedown'||k==='arrowleft'||k==='pageup'){ e.preventDefault(); return stepPage(k==='arrowright'||k==='pagedown'?1:-1); }
  const map={p:'pen',h:'hl',s:'shape',e:'er',l:'lasso',t:'text'}; if(map[k]){ e.preventDefault(); return setTool(map[k]); }
  if(k===' '&&!spaceHand){ spaceHand=true; $('#nbsc')?.setAttribute('data-tool','hand'); e.preventDefault(); } });
document.addEventListener('keyup',e=>{ if(e.key===' '&&spaceHand){ spaceHand=false; $('#nbsc')?.setAttribute('data-tool',NB.tool); } });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') saveNow(); });
addEventListener('pagehide',saveNow);
let rsT; addEventListener('resize',()=>{ if(S.view!=='nb'||NB.mode!=='ed') return; if(NB.mob&&document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; clearTimeout(rsT); rsT=setTimeout(()=>{ if(!NB.doc||!$('#nbsc')) return; if(NB.mob!==phone()){ savePos(); return buildEditor(true); } if(PZ.on) pzEnd(); layout(); loadPos(); paintVisible(); },150); });
addEventListener('popstate',()=>{ if(S.view==='nb'&&NB.mode==='ed'){ closeModal(); closeNb(true); } });

/* ---------- estilos ---------- */
const css=document.createElement('style'); css.textContent=`
#view.nbv{padding-bottom:0}
.nbr.lib{padding:4px 2px 30px;flex:1;min-height:0;overflow:auto}
.nbhit{position:absolute;background:#ffd84d;mix-blend-mode:multiply;opacity:.75;border-radius:2px;pointer-events:none}
.nblh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px} .nblh h2{margin:0 8px 0 0;font-size:20px;letter-spacing:.02em} .nbch{align-items:center} .nbch #nb_sort{width:auto;margin-left:auto} .nbnew{display:flex;gap:8px;margin-left:auto}
.nbi{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.btn .nbi{width:15px;height:15px;margin-right:4px;vertical-align:-3px}
.nbchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px} .nbchip{padding:5px 12px;border-radius:999px;border:1px solid var(--line2);font-size:12px;background:var(--surface,#fff);color:var(--ink);cursor:pointer;white-space:nowrap} .nbchip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)} .nbchip.add{border-style:dashed;color:var(--mut)}
.nbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px}
.nbcard{position:relative;cursor:pointer;border-radius:10px;padding:8px;transition:background .15s} .nbcard:hover{background:var(--hover,rgba(0,0,0,.04))}
.nbcov{aspect-ratio:3/4;border-radius:6px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.14),0 6px 18px rgba(0,0,0,.06);overflow:hidden;display:flex;align-items:center;justify-content:center;position:relative} .nbcov img{width:100%;height:100%;object-fit:cover;object-position:top} .nbcov span{color:var(--mut);font-size:11px}
.nbfav{position:absolute;top:6px;right:7px;color:#f2b400;font-style:normal;font-size:15px;text-shadow:0 1px 2px rgba(0,0,0,.2)}
.nbct{margin-top:8px;display:flex;flex-direction:column;gap:2px;padding-right:22px} .nbct b{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .nbct span{font-size:11px;color:var(--mut)}
.nbmore{position:absolute;right:4px;bottom:10px;border:0;background:none;color:var(--mut);cursor:pointer;padding:4px;border-radius:6px} .nbmore:hover{background:var(--hover,rgba(0,0,0,.06));color:var(--ink)}
.nbcard{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none} .nbcard img{pointer-events:none}
.nbfg{margin-bottom:18px} .nbfi{display:block;width:100%;height:auto;max-width:130px;margin:0 auto;fill:#4aa3f0} .nbfi path:last-child{fill:#7cc4ff}
.nbfd .nbct{text-align:center;padding:0 22px} .nbfd.nbover,.nbcr .nbover{background:rgba(1,112,233,.14);box-shadow:0 0 0 2px var(--info)}
.nbdrag{opacity:.35} .nbghost{position:fixed;z-index:97;margin:0;pointer-events:none;opacity:.92;background:none!important}
.nbcr{display:flex;align-items:center;flex-wrap:wrap;gap:2px;margin-bottom:14px;font-size:14px} .nbcr button{border:0;background:none;color:var(--info);cursor:pointer;padding:7px 8px;border-radius:7px;font:inherit} .nbcr button:hover{background:var(--hover,rgba(0,0,0,.05))} .nbcr i{color:var(--mut2);font-style:normal} .nbcr b{padding:7px 8px;font-weight:600}
.nbmvl{display:flex;flex-direction:column;max-height:50vh;overflow:auto;margin:12px 0;border:1px solid var(--line);border-radius:10px} .nbmv{display:flex;align-items:center;gap:8px;border:0;background:none;color:var(--ink);text-align:left;padding:11px 12px;font-size:13.5px;cursor:pointer;flex:none} .nbmv+.nbmv{border-top:1px solid var(--line)} .nbmv:hover:not(:disabled){background:var(--hover,rgba(0,0,0,.05))} .nbmv:disabled{opacity:.45;cursor:default} .nbmv .nbi{color:var(--info)} .nbmv em{margin-left:auto;font-style:normal;font-size:11px;color:var(--mut)}
.nbempty{grid-column:1/-1;padding:40px 0;text-align:center}
.nbuse{margin-top:28px;font-size:12px;color:var(--mut);display:flex;flex-direction:column;gap:6px;max-width:520px} .nbbar2{height:6px;border-radius:3px;background:var(--line);overflow:hidden} .nbbar2 i{display:block;height:100%;background:var(--ink)}
.nbtpl{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px} .nbtpl button{display:flex;flex-direction:column;align-items:center;gap:4px;border:2px solid transparent;border-radius:8px;padding:5px;background:none;cursor:pointer;font-size:11px;color:var(--ink)} .nbtpl button.on{border-color:var(--ink)} .nbtpl canvas{box-shadow:0 0 0 1px var(--line2);border-radius:3px}
.nbr.ed{display:flex;flex-direction:column;flex:1;min-height:0;height:100%;background:var(--bg)}
.nbr.ed.mob{position:fixed;inset:0;z-index:40;padding-top:env(safe-area-inset-top)}
.nbtb{display:flex;align-items:center;gap:2px;padding:6px 6px;border-bottom:1px solid var(--line);background:var(--surface,#fff);overflow-x:auto;scrollbar-width:none;flex:none} .nbtb::-webkit-scrollbar{display:none}
.nbtitle{border:0;background:none;font:600 14px var(--font);color:var(--ink);min-width:80px;width:28ch;padding:6px 6px;border-radius:6px} .nbtitle:focus{outline:1px solid var(--line2)}
.nbsp{flex:1;min-width:6px} .nbtools{display:flex;gap:2px;align-items:center}
.nbt{display:inline-flex;align-items:center;gap:4px;justify-content:center;min-width:34px;height:34px;border:0;border-radius:8px;background:none;color:var(--ink);cursor:pointer;flex:none;padding:0 6px;font-size:12px} .nbt:hover{background:var(--hover,rgba(0,0,0,.06))} .nbt.on{background:var(--ink);color:var(--bg)} .nbt:disabled{opacity:.3;cursor:default} .nbt.sm{min-width:26px;height:26px}
.nbt.rec{background:#d0312d;color:#fff;animation:nbrp 1.4s infinite} @keyframes nbrp{50%{background:#e9605b}}
.nbopts{display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--line);background:var(--surface,#fff);min-height:42px;overflow-x:auto;scrollbar-width:none;flex:none}
.nbc{width:24px;height:24px;border-radius:50%;border:2px solid var(--surface,#fff);box-shadow:0 0 0 1px var(--line2);background:var(--c);cursor:pointer;flex:none;padding:0;position:relative} .nbc.on{box-shadow:0 0 0 2px var(--ink)} .nbcp input{opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
.nbw{width:32px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:7px;background:none;cursor:pointer;flex:none} .nbw i{display:block;border-radius:50%;background:var(--ink)} .nbw.on{background:var(--hover,rgba(0,0,0,.08));box-shadow:inset 0 0 0 1px var(--line2)}
.nbtx{border:1px solid var(--line2);background:var(--surface,#fff);border-radius:7px;padding:5px 10px;font-size:12px;cursor:pointer;color:var(--ink);white-space:nowrap;flex:none} .nbtx.on{background:var(--ink);color:var(--bg);border-color:var(--ink)} .nbtx.bad{color:var(--bad)}
.nbsep{width:1px;height:22px;background:var(--line2);margin:0 4px;flex:none} .nbhint{font-size:11.5px;color:var(--mut);margin-left:6px;white-space:nowrap} .nbfs{width:auto;padding:3px 6px;border:1px solid var(--line2);border-radius:6px;background:var(--surface,#fff);color:var(--ink);font-size:12px}
.nbsc{flex:1;min-height:0;overflow:auto;background:#e9e9ec;touch-action:none;position:relative;overscroll-behavior:contain} .nbsc[data-tool="hand"]{cursor:grab} .nbsc[data-tool="text"] .nbp{cursor:text} .nbsc[data-tool="pen"] .nbp,.nbsc[data-tool="hl"] .nbp,.nbsc[data-tool="shape"] .nbp{cursor:crosshair}
.nbpages{display:flex;flex-direction:column;align-items:center;gap:16px;padding:16px 8px 30px;width:max-content;min-width:100%;box-sizing:border-box}
.nbp{position:relative;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18),0 8px 24px rgba(0,0,0,.08);flex:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.nbp canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.nbpn{position:absolute;right:-2px;bottom:-18px;font-size:10.5px;color:#8a8a8e}
.nbaddend{display:flex;align-items:center;gap:6px;border:1px dashed #b5b5bb;background:none;color:#6c6c72;border-radius:8px;padding:10px 18px;cursor:pointer;font-size:12.5px;margin-top:6px}
.nbsb{position:absolute;border:1.5px dashed #1f5fd1;background:rgba(31,95,209,.05);pointer-events:none;border-radius:3px} .nbsb .nbh{position:absolute;right:-8px;bottom:-8px;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #1f5fd1}
.nbselbar{position:absolute;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px;align-items:center;background:var(--surface,#fff);border:1px solid var(--line2);border-radius:12px;padding:6px 8px;box-shadow:0 8px 24px rgba(0,0,0,.18);z-index:5;max-width:calc(100% - 20px);overflow-x:auto}
.nbr.ed{position:relative}
.nbscw{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.nbpager{position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:2px;background:var(--surface,#fff);border:1px solid var(--line2);border-radius:12px;padding:3px;box-shadow:0 6px 18px rgba(0,0,0,.15);z-index:4;font-size:12px;font-variant-numeric:tabular-nums;user-select:none}
.nbpager .nbt{font-size:20px;line-height:1;min-width:34px;height:34px} .nbpager span{min-width:52px;text-align:center}
.nbtxed{position:absolute;z-index:4;border:1px dashed #1f5fd1;background:rgba(255,255,255,.85);resize:none;overflow:hidden;padding:0 2px;margin:0;outline:none;font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;min-height:1.3em}
.nbaup{border-top:1px solid var(--line);background:var(--surface,#fff);padding:8px 10px calc(8px + env(safe-area-inset-bottom));flex:none} .aur{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none} .aup{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12px;flex-wrap:wrap} .aup input[type=range]{flex:1;min-width:120px}
.nbload{padding:40px;text-align:center;color:var(--mut)}
.ppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;max-height:62vh;overflow:auto;padding:4px}
.ppi{display:flex;gap:8px;align-items:flex-start;padding:6px;border-radius:8px;cursor:pointer;border:1px solid transparent} .ppi.on{border-color:var(--ink)} .ppi:hover{background:var(--hover,rgba(0,0,0,.04))} .ppi canvas{box-shadow:0 0 0 1px var(--line2);background:#fff;flex:none}
.ppa{display:flex;flex-direction:column;gap:2px;align-items:flex-start} .ppa b{font-size:12px;padding-left:4px}
.nbpop{z-index:96}
.nbqw{display:flex;align-items:center;gap:8px;flex:1;min-width:0;max-width:420px;height:38px;padding:0 4px 0 12px;border:1px solid var(--line2);border-radius:999px;background:var(--surface,#fff);color:var(--mut)} .nbqw:focus-within{border-color:var(--ink)} .nbqw input{flex:1;min-width:0;border:0;outline:0;background:none;color:var(--ink);font:400 14px var(--font);-webkit-appearance:none;appearance:none} .nbqw input::-webkit-search-cancel-button{display:none} .nbqw button{border:0;background:none;padding:7px;color:var(--mut);display:flex} .nbqw button[hidden]{display:none}
.nbsh{font-size:11px;font-weight:400;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:18px 0 10px}
.nbin{background:var(--surface,#fff);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:12px;max-width:900px} .nbinh{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid var(--line)} .nbinh .nbi{color:var(--mut);width:16px} .nbinh b{font-weight:600;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1} .nbinh span{font-size:11.5px;color:var(--mut);white-space:nowrap}
.nbinr{display:flex;gap:12px;width:100%;text-align:left;padding:10px 14px;border:0;background:none;color:var(--ink);font-size:13px;line-height:1.45;cursor:pointer} .nbinr+.nbinr{border-top:1px solid var(--line)} .nbinr:hover{background:var(--soft)} .nbinr i{font-style:normal;color:var(--mut);font-size:11.5px;flex:0 0 62px;padding-top:1px;font-variant-numeric:tabular-nums} .nbinr span{min-width:0;overflow-wrap:anywhere} .nbinr mark{background:#ffe58f;color:#000;border-radius:2px;padding:0 1px} .nbinm{width:100%;border:0;border-top:1px solid var(--line);background:none;color:var(--info);padding:11px 14px;font-size:13px;text-align:left;cursor:pointer}
.nbst{color:var(--mut);font-size:12.5px;margin:12px 2px}
.nbspin{display:inline-block;width:14px;height:14px;border:2px solid var(--line2);border-top-color:var(--ink);border-radius:50%;animation:nbsp .8s linear infinite;vertical-align:-2px} @keyframes nbsp{to{transform:rotate(1turn)}}
.nbload .nbspin{width:26px;height:26px}
.nbpgw{width:max-content;min-width:100%} .nbsc[data-tool="hand"]{touch-action:pan-x pan-y} .nbsc{overflow-anchor:none} .nbp:not(.ok)::before{content:'';position:absolute;left:50%;top:min(45%,240px);width:22px;height:22px;margin:-11px;border:2px solid #ddd;border-top-color:#888;border-radius:50%;animation:nbsp .8s linear infinite}
.nbp canvas.hd{inset:auto}
:root[data-theme="dark"] .nbsc{background:#1c1c1e}
.nbfind{display:flex;align-items:center;gap:4px;padding:6px 10px;border-bottom:1px solid var(--line);background:var(--surface,#fff);flex:none} .nbfind[hidden]{display:none} .nbfind #nb_fn{font-size:12px;color:var(--mut);white-space:nowrap;padding:0 6px;font-variant-numeric:tabular-nums}
#nb_pgn{border:0;background:none;color:var(--ink);font:inherit;font-size:12px;min-width:64px;height:34px;padding:0 4px;cursor:pointer;font-variant-numeric:tabular-nums;white-space:nowrap}
.nbmv.on{font-weight:600;background:var(--soft)} .nbmv span{min-width:0} .ovl:not(.org) .pporg,.ovl:not(.org) .ppa .nbt{display:none!important} .ovl:not(.org) .ppl{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))} .ovl:not(.org) .ppi{flex-direction:column;align-items:center;gap:4px} .ppi canvas{width:90px;height:auto} [hidden].nbmvl,[hidden].nbchips{display:none} #pp_idx{max-height:62vh}
html.nbfix,html.nbfix body{overflow:hidden!important}
.nbr.ed.mob .nbtb{gap:0;padding:4px 4px;overflow:hidden} .nbr.ed.mob .nbtitle{flex:1;width:auto;min-width:40px;font-size:16px;text-overflow:ellipsis}
.nbr.ed.mob .nbt{min-width:42px;height:44px;border-radius:10px} .nbr.ed.mob .nbt .nbi{width:21px;height:21px}
.nbr.ed.mob.read .ed,.nbr.ed.mob.read .nbbot,.nbr.ed.mob:not(.read) .rd,.nbr.ed.mob:not(.read) #nb_more{display:none} .nbr.ed.mob.read #nb_rec.rec{display:inline-flex}
.nbr.ed.mob .nbdone{font-size:15px;font-weight:600;color:var(--info);padding:0 10px}
.nbbot{border-top:1px solid var(--line);background:var(--surface,#fff);padding-bottom:env(safe-area-inset-bottom);flex:none} .nbbot .nbopts{border-bottom:1px solid var(--line);min-height:46px;gap:9px} .nbbot .nbc{width:28px;height:28px} .nbbot .nbw{width:38px;height:36px} .nbbot .nbtools{justify-content:space-around;padding:3px 4px} .nbr.ed.mob .nbtools .nbt{flex:1;max-width:52px;min-width:36px}
.nbr.ed.mob .nbpages{gap:8px;padding:5px 5px 70px} .nbr.ed.mob .nbpn{display:none} .nbr.ed.mob .nbpager{left:50%;right:auto;transform:translateX(-50%);bottom:12px;border-radius:999px} .nbr.ed.mob.read .nbpager{bottom:calc(12px + env(safe-area-inset-bottom))} .nbr.ed.mob .nbselbar{bottom:calc(112px + env(safe-area-inset-bottom))} .nbr.ed.mob .nbfind .nbqw input{font-size:16px} .nbr.ed.mob .nbpager .nbt{height:38px} .nbr.ed.mob .nbtxed{border-radius:0}
@media (max-width:820px){ .nblh{gap:10px;margin-bottom:12px} .nblh h2{display:none} .nblh .nbqw{flex:1 1 100%;max-width:none;height:44px;order:-1} .nblh .nbqw input{font-size:16px} .nbnew{margin-left:0;flex:1} .nbnew .btn{flex:1;justify-content:center;height:38px;padding:0 6px} .nbch{flex-wrap:nowrap} .nbch #nb_sort{font-size:12.5px;height:36px;padding:0 20px 0 8px;border:0;background-color:transparent;background-position:right 5px center} .nbchip{padding:8px 12px;font-size:12.5px} .nbmore{padding:10px;right:-2px;bottom:4px} .nbinr{padding:12px 14px;font-size:14px} .nbinr i{flex-basis:54px} .nbmv{min-height:46px;font-size:15px} .nbgrid{grid-template-columns:repeat(2,1fr);gap:10px} .nbfg{grid-template-columns:repeat(3,1fr)} .nbfd .nbct{padding:0} .nbfd .nbmore{bottom:auto;top:2px;right:0} .nbimpx{display:none} .nbhint{display:none} }
`; document.head.appendChild(css);

/* ---------- buscar dentro de los Docs ----------
   El texto de cada PDF se saca una sola vez y se guarda en este dispositivo ('txt:'+ruta). A eso se suma lo escrito encima con la herramienta Texto.
   Lo escrito a mano con el lápiz y los PDF escaneados no tienen texto: no se pueden buscar. */
const TX={docs:new Map(),p:null,cb:null,done:0,total:0,need:0,bad:[],err:[],ready:false};
/* El texto también se guarda en tu nube junto al PDF: lo saca una vez cualquier dispositivo y los demás solo bajan el texto (unos cientos de KB), no el PDF. */
const txPath=f=>f.replace(/\.pdf$/i,'')+'.txt.json';
const txUp=()=>ls.get('mgg.nb.txup.'+S.uid,[]), txMark=f=>{ const L=txUp(); if(!L.includes(f)) ls.set('mgg.nb.txup.'+S.uid,[...L,f].slice(-300)); };
async function txPush(file,t){ if(!S.cloud||txUp().includes(file)) return; try{ const {error}=await S.cloud.storage.from(BUCKET).upload(txPath(file),new Blob([JSON.stringify({v:1,t})],{type:'application/json'}),{contentType:'application/json',upsert:true}); if(!error) txMark(file); }catch(e){} }
async function savedText(file){ const c=await IDB.get('txt:'+file); if(Array.isArray(c)){ txPush(file,c); return c; }
  if(S.cloud) try{ const {data,error}=await S.cloud.storage.from(BUCKET).download(txPath(file)); if(!error&&data){ const o=JSON.parse(await data.text()); if(o&&Array.isArray(o.t)){ await IDB.put('txt:'+file,o.t); txMark(file); return o.t; } } }catch(e){} return null; }
async function pdfText(file){
  const had=NB.pdfs.has(file), d=await pdfDoc(file), out=new Array(d.numPages); TX.done=0; TX.total=d.numPages; let i=0;
  await Promise.all([0,1,2,3].map(async()=>{ while(i<d.numPages){ const k=i++, pg=await d.getPage(k+1), tc=await pg.getTextContent();
    out[k]=tc.items.map(x=>(x.str||'')+(x.hasEOL?' ':'')).join('').normalize('NFKC').replace(/[\u2010\u00AD]\s+(?=\p{Ll})/gu,'').replace(/\s+/g,' ').trim(); TX.done++; if(TX.done%10===0) TX.cb&&TX.cb(false); } }));
  await IDB.put('txt:'+file,out); txPush(file,out); TX.total=0; if(!had&&!(NB.doc&&NB.doc.pages.some(p=>p.bg.file===file))){ NB.pdfs.delete(file); d.destroy(); } return out; }
/* mode: 'light' = solo texto ya sacado (al arrancar la app); true = leer todo aunque haya que bajar mucho; sin nada = automático: en el móvil baja solo hasta 40 MB, y nada si el teléfono tiene activado el ahorro de datos. */
const AUTO=40*1048576;
function prepText(cb,mode){ if(cb) TX.cb=cb; if(TX.p) return mode==='light'||(TX.mode!=='light'&&mode!==true)?TX.p:TX.p.then(()=>prepText(cb,mode));
  const todo=metas().filter(m=>{ const c=TX.docs.get(m.id); return !c||c.rev!==(m.data.rev||0)||(c.part&&!(c.part==='big'&&mode!==true)&&mode!=='light')||(NB.id===m.id&&NB.dirty); });
  for(const id of TX.docs.keys()) if(!meta(id)) TX.docs.delete(id);
  if(!todo.length){ TX.ready=mode!=='light'||![...TX.docs.values()].some(c=>c.part); return Promise.resolve(); }
  TX.ready=false; TX.mode=mode; TX.err=[]; let got=0; TX.p=(async()=>{ for(const m of todo){ try{ const doc=NB.id===m.id&&NB.doc?NB.doc:await loadDoc(m.id), T={}; let part='', need=0;
      for(const f of new Set(doc.pages.filter(p=>p.bg.t==='pdf').map(p=>p.bg.file))){ const c=await savedText(f); if(c){ T[f]=c; continue; } if(mode==='light'){ part='light'; continue; }
        const sz=(doc.sizes&&doc.sizes[f])||m.data.bytes||0; if(mode!==true&&isMobile()&&!(await IDB.get(f))){ if(got+sz>AUTO||navigator.connection?.saveData){ part='big'; need+=sz; continue; } got+=sz; }
        T[f]=await pdfText(f); }
      const pages=doc.pages.map(p=>{ const t=[p.bg.t==='pdf'&&T[p.bg.file]?T[p.bg.file][p.bg.n]:'',...p.els.filter(e=>e.t==='tx').map(e=>e.txt)].filter(Boolean).join(' · ').replace(/\s+/g,' '); return {t,q:norm(t)}; });
      TX.docs.set(m.id,{rev:m.data.rev||0,part,need,pages}); TX.bad=TX.bad.filter(x=>x!==m.id); const np=doc.pages.filter(p=>p.bg.t==='pdf').length;
      if(!part&&np&&pages.reduce((a,p)=>a+p.t.length,0)<np*15) TX.bad.push(m.id); }catch(e){ console.warn('texto',e); TX.err.push(m.data.title||'Sin título'); } TX.cb&&TX.cb(true); } })()
    .finally(()=>{ TX.p=null; TX.total=0; TX.need=[...TX.docs.values()].reduce((a,c)=>a+(c.need||0),0); TX.ready=mode!=='light'; TX.cb&&TX.cb(true); }); return TX.p; }
function findText(terms,only){ const out=[], ph=terms.join(' '), long=[...terms].sort((a,b)=>b.length-a.length)[0]; if(!long||long.length<2) return out;
  for(const m of metas()){ if(only&&m.id!==only) continue; const c=TX.docs.get(m.id); if(!c) continue; c.pages.forEach((p,i)=>{ if(!terms.every(x=>p.q.includes(x))) return; let k=p.q.indexOf(ph); const ex=k>=0; if(!ex) k=p.q.indexOf(long);
    let a=Math.max(0,k-35); if(a) a=p.t.indexOf(' ',a)+1||a; if(a>k) a=k; out.push({id:m.id,title:m.data.title||'Sin título',i,rank:ex?0:1,t:(a?'…':'')+p.t.slice(a,a+130)+(p.t.length>a+130?'…':'')}); }); } return out; }
/* ---------- buscar en el documento abierto ---------- */
function openFind(at){ if(!NB.doc) return; const b=$('#nb_fb'); if(!b) return; const back=b.hidden&&!at?keepAnchor():null; b.hidden=false; NB.fd ||= {L:[],k:0,terms:[]}; const q=$('#nb_fq'); if(!q._b){ q._b=1; q.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); if(NB.mob) q.blur(); stepFind(e.shiftKey?-1:1); } if(e.key==='Escape'){ e.stopPropagation(); closeFind(); } }; }
  if(at){ q.value=at.terms.join(' '); NB.fd.want=at.i; goHit(at); runFind(); } else { back&&back(); q.focus(); q.select(); if(q.value) runFind(true); } }
function closeFind(){ const back=keepAnchor(); NB.fd=null; $('#nb_fb').hidden=true; $('#nb_fq').blur(); $$('.nbhit').forEach(x=>x.remove()); back(); }
async function runFind(jump){ const F=NB.fd, q=$('#nb_fq'), n=$('#nb_fn'); if(!F||!q) return; const v=q.value; const ts=norm(v).split(/\s+/).filter(Boolean); if(ts.join('').length<2){ F.L=[]; n.textContent=''; $$('.nbhit').forEach(x=>x.remove()); return; }
  const id=NB.id; if(!TX.docs.get(id)||TX.docs.get(id).part||NB.dirty){ n.innerHTML='<span class="nbspin"></span>'; await prepText(null,true); if(NB.fd!==F||NB.id!==id||q.value!==v) return; }
  F.terms=ts; const all=findText(ts,id), ex=all.filter(x=>!x.rank); F.L=(ex.length?ex:all).map(x=>x.i); if(!F.L.length){ $$('.nbhit').forEach(x=>x.remove()); n.textContent='Nada'; return; }
  const from=F.want??NB.cur; let k=F.L.findIndex(i=>i>=from); F.k=k<0?0:k; F.want=null; showFind(jump); }
function showFind(jump){ const F=NB.fd; $('#nb_fn').textContent=F.L.length?`${F.k+1} de ${F.L.length} pág.`:''; if(jump&&F.L.length) goHit({i:F.L[F.k],terms:F.terms}); }
function stepFind(s){ const F=NB.fd; if(!F) return; if(!F.L.length) return runFind(true); F.k=(F.k+s+F.L.length)%F.L.length; showFind(true); }
async function goHit(at){ await new Promise(r=>setTimeout(r,60)); if(!NB.doc) return; const doc=NB.doc, i=Math.min(at.i,doc.pages.length-1), p=doc.pages[i]; scrollToPage(i); NB.cur=i; updPager(); $$('.nbhit').forEach(x=>x.remove());
  const R=[], add=(str,x,y,w,h)=>{ const s=norm(str); if(!s) return; for(const t of at.terms) for(let k=s.indexOf(t);k>=0;k=s.indexOf(t,k+t.length)) { _mx.font=txFont(20); const T=_mx.measureText(s).width||1, a=_mx.measureText(s.slice(0,k)).width/T, b=_mx.measureText(s.slice(0,k+t.length)).width/T; R.push([x+w*a-1,y,w*(b-a)+2,h]); } };
  for(const e of p.els) if(e.t==='tx') String(e.txt).split('\n').forEach((l,j)=>{ _mx.font=txFont(e.fs); add(l,e.x,e.y+j*e.fs*1.25,_mx.measureText(l).width,e.fs*1.25); });
  if(p.bg.t==='pdf') try{ const pg=await (await pdfDoc(p.bg.file)).getPage(p.bg.n+1), vp=pg.getViewport({scale:1}); for(const it of (await pg.getTextContent()).items){ if(!it.str||Math.abs(it.transform[1])>.01) continue; const [x,y]=vp.convertToViewportPoint(it.transform[4],it.transform[5]), h=it.height||10; add(it.str,x,y-h*.9,it.width,h*1.15); } }catch(e){ console.warn(e); }
  if(NB.doc!==doc) return; const d=pageEl(p.id); if(!d) return; for(const [x,y,w,h] of R){ const m=document.createElement('i'); m.className='nbhit'; m.style.cssText=`left:${x/p.w*100}%;top:${y/p.h*100}%;width:${w/p.w*100}%;height:${h/p.h*100}%`; d.appendChild(m); }
  if(R.length){ const sc=$('#nbsc'), y=Math.min(...R.map(r=>r[1]))/p.h*d.offsetHeight; if(y>sc.clientHeight*.7) sc.scrollTop=d.offsetTop+y-sc.clientHeight*.35; if(NB.zoom>1.05){ const x=(Math.min(...R.map(r=>r[0])))/p.w*d.offsetWidth; sc.scrollLeft=d.offsetLeft+x-sc.clientWidth*.4; } } }

/* ---------- API para la app ---------- */
window.NBdbg=()=>NB;
window.NBX={
  render(){ const v=$('#view'); v.classList.add('nbv'); if(S.nbOpen){ const id=S.nbOpen, at=S.nbAt; S.nbOpen=null; S.nbAt=null;
      if(NB.mode==='ed'&&NB.doc&&$('#nbroot.ed')){ if(NB.id===id){ if(at) openFind(at); return; } saveNow(); stopRec(); if(NB.au){ NB.au.el.pause(); NB.au=null; } }
      return openNb(id,null,at); }
    if(NB.mode==='ed'&&NB.id&&meta(NB.id)){ if($('#nbroot.ed')){ if(NB.doc){ const t=$('#nb_title'); if(t&&document.activeElement!==t) t.value=meta(NB.id).data.title||''; } return; } return openNb(NB.id); }
    NB.mode='lib'; renderLib(); },
  leave(){ document.documentElement.classList.remove('nbfix'); if(NB.mode==='ed'){ savePos(); saveNow(); stopRec(); if(NB.au){ NB.au.el.pause(); NB.au=null; } } },
  open:id=>openNb(id), txt:TX, status:txStatus, prep:prepText, find:findText,
};
})();
