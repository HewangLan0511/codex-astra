(()=>{
 const key=Symbol.for('astra.muse.v7');
 if(window[key])return;
 const selector='[data-app-shell-main-pane] .thread-scroll-container[data-mcp-app-scroll-host="true"],[data-app-shell-main-pane] [role="main"][class*="[container-name:home-main-content]"],[data-app-shell-main-pane] main.thread-pane';
 const dotMsgSel='.messaging-root:not(.dot-call-transcript-panel):not([data-floating]) .messages-scroll[data-role="messages-scroll"]';
 const hostExcludeSel='[data-app-shell-focus-area="right-panel"],[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])';
 const titlePrimarySel='[data-app-shell-main-titlebar] [data-app-shell-header-toolbar],[data-app-shell-main-pane] [data-pane-header-placement],[data-app-shell-main-pane] [data-app-shell-header-toolbar],[data-app-shell-main-titlebar]';
 const titleFallbackSel='[data-pane-header-placement],[data-app-shell-header-toolbar]';
 const popBodyBaseSel='[class^="ModelPickerDropdownContent-"],[class*=" ModelPickerDropdownContent-"],[class^="MenuList-"]:not([data-stacked]),[class*=" MenuList-"]:not([data-stacked]),[class^="Popover-"]:not([role="tooltip"]):not([data-tooltip]),[class*=" Popover-"]:not([role="tooltip"]):not([data-tooltip]),[class^="popover-"]:not([role="tooltip"]):not([data-tooltip]),[class*=" popover-"]:not([role="tooltip"]):not([data-tooltip]),[class^="permissionPopover-"],[class*=" permissionPopover-"],[class^="suggestionMenu-"],[class*=" suggestionMenu-"],[class^="compactSuggestionMenu-"],[class*=" compactSuggestionMenu-"],.settings-dialog';
 const popoverSelector='[data-radix-popper-content-wrapper],'+popBodyBaseSel;
 const modalSelector='.codex-dialog,[role="dialog"][aria-modal="true"],[role="alertdialog"][aria-modal="true"],[data-radix-dialog-content],[data-radix-alert-dialog-content]';
 const modalExcludeSel='[data-radix-popper-content-wrapper],.astra-meter,[role="tooltip"],[data-tooltip],[data-settings-panel="true"],[data-app-shell-floating-left-panel="true"],[data-app-navigation-rail]';
 const bannerSelector=':is([class^="container-"],[class*=" container-"]) > aside[role="status"]:is([class^="surface-"],[class*=" surface-"]),aside[role="status"]:is([class^="banner-"],[class*=" banner-"],[class^="catalog-"],[class*=" catalog-"]),aside[role="status"][class*="rounded-"]:not([class*="composerContext-"]):not([class*="border-b"])';
 const bannerExcludeSel='[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"]),[data-composer-body],[data-astra-rp-glass="1"],[data-settings-panel="true"],.reply-chain-focus-panel,[data-app-navigation-rail],[data-astra-pop-body="1"],[data-astra-modal-body="1"]';
 const popperStopSelector='#root,#app,[data-app-shell-root],[data-app-shell-main-pane],[data-app-shell-focus-area],[data-app-navigation-rail],[data-astra-lp-clip],[data-astra-rp-clip],[data-astra-rp-glass],.astra-holder,[data-app-shell-titlebar],[data-app-shell-main-titlebar],main,aside,header,nav';
 const popperContentSelector=':is([role="menu"],[role="listbox"],[role="dialog"],[data-radix-menu-content],[data-radix-popover-content],[class*="shadow-(--shadow-dropdown-overlay)"],'+popBodyBaseSel+'):not(.astra-meter):not([role="tooltip"]):not([data-tooltip]):not([data-stacked])';
 const resizeHandleSel='.overlay-rWTixT,.group\\/panel-resizer,[role="separator"][aria-orientation="vertical"],[data-resize-handle],[aria-label*="Resize" i]';
 const AR=2532/1720;
 const ENABLE_KEY='astra_theme_enabled_v1';
 const STILL_KEY='astra_theme_still_v1';
 function readBoolFlag(k,def){
  try{const v=localStorage.getItem(k);return v===null?def:v!=='0'}catch{return def}
 }
 function writeBoolFlag(k,val){
  try{localStorage.setItem(k,val?'1':'0')}catch{}
 }
 let themeEnabled=readBoolFlag(ENABLE_KEY,true);
 let stillMode=readBoolFlag(STILL_KEY,false);
 if(!themeEnabled)document.documentElement.setAttribute('data-astra-off','1');
 else document.documentElement.removeAttribute('data-astra-off');
 if(stillMode)document.documentElement.setAttribute('data-astra-still','1');
 else document.documentElement.removeAttribute('data-astra-still');

 const mounted=new Map();
 let rightPane=null,leftPane=null,subPage=null;
 let toggleBtn=null,toggleIcon=null,toggleLabel=null,toggleToast=null,toastTimer=0,togglePosStamp='',togglePosRaf=0,menuBarEl=null,menuBarOb=null;
 let busy=false,raf=0,fastRaf=0,moveTimer=0,sbScrollTimer=0,sbScrollEl=null,mainScrolling=false,mainScrollTimer=0,dragResizing=false;
 let winFocused=typeof document.hasFocus==='function'?document.hasFocus():true;
 let paneAnimActive=false,paneAnimTimer=0,pendingAttach=false,motionToken=0;
 let lastVw=window.innerWidth,lastVh=window.innerHeight;
 const reducedMotionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)')||null;

 const bmpSpecs=[
  {artKey:'sky',bmp:'--astra-bmp-sky',attr:'data-astra-bmp-sky',minBytes:16384,kind:'sky',defW:2532,defH:1720},
  {artKey:'girl',bmp:'--astra-bmp-girl',kind:'hero',defW:922,defH:1105},
  {artKey:'heroHalo',bmp:'--astra-bmp-hero-halo',kind:'hero',defW:952,defH:1380},
  {artKey:'lamp',bmp:'--astra-bmp-lamp',kind:'prop',defW:360,defH:520},
  {artKey:'moonSway',bmp:'--astra-bmp-moon-sway',kind:'prop',defW:310,defH:680},
  {artKey:'moonRing',bmp:'--astra-bmp-moon-ring',kind:'prop',defW:310,defH:680},
  {artKey:'glass',bmp:'--astra-bmp-glass',kind:'prop',defW:448,defH:448},
  {artKey:'cup',bmp:'--astra-bmp-cup',kind:'prop',defW:460,defH:500}
 ];
 const bmpSpecByKey=new Map(bmpSpecs.map(s=>[s.artKey,s]));
 const bmpUrls=new Map();
 let bmpBakeToken=0,bmpDebounce=0,bmpDprMq=null,bmpDprListener=null,bmpLastKey='',bmpBaking=false,bmpDoneCount=0;

 function syncThemeStylesheet(on){
  const payload=window[Symbol.for('astra.css.payload.v1')];
  if(!payload)return;
  if(payload.mode==='cdp'){
   if(typeof window.astraToggleCssV1==='function')window.astraToggleCssV1(on?'1':'0');
   return;
  }
  const head=document.head||document.documentElement;
  if(!head)return;
  const existing=document.getElementById('astra-theme-style');
  if(on){
   if(!existing){
    const st=document.createElement('style');
    st.id='astra-theme-style';
    st.textContent=payload.themeCss||'';
    head.append(st);
   }else if(!existing.textContent&&payload.themeCss){
    existing.textContent=payload.themeCss;
   }
  }else if(existing){
   existing.remove();
  }
 }

 function syncWallPause(){
  const pause=!themeEnabled||document.hidden||!winFocused||mainScrolling||dragResizing||paneAnimActive||!!moveTimer;
  for(const row of mounted.values()){
   row.wall.classList.toggle('astra-paused',pause);
   if(row.window)row.window.classList.toggle('astra-paused',pause);
  }
 }

 const starPoints=[[702,262],[403,496],[295,637],[542,281],[667,66],[1190,286],[659,815],[1719,815],[1190,1344],[1519,1545],[1834,328],[1998,713],[1874,771],[396,1450],[710,1619],[265,1117],[909,160],[1683,142],[1585,219],[2430,270],[1190,49],[845,606]];
 const starStream=[[181,1145],[265,1182],[345,1234],[421,1270],[492,1319],[563,1375],[650,1451],[730,1523],[1742,403],[1805,361],[1870,312],[1939,281],[2005,266],[2100,245],[2229,231],[2310,199],[2405,157]];
 const starIce=[[460,1175],[463,1190],[578,965],[399,733],[942,296],[730,387],[1150,229],[1480,523],[1639,1035],[2125,352],[2381,465],[2075,536],[1870,312],[1830,380],[1750,435],[1655,722],[1754,942],[1810,933],[1932,993],[1591,238],[2152,1260],[1513,1305],[582,1369],[315,1125],[192,1024],[1025,439],[252,711],[1401,1542],[370,244],[707,185],[449,569],[506,125],[1350,108],[1450,246],[1560,348],[1997,336],[2242,264],[2350,152],[2450,315],[2021,592],[1880,834],[1782,1250],[1630,1361],[1311,1490],[865,1580],[502,1352],[337,1190],[140,1040],[728,878],[940,578],[1292,567],[1574,911]];

 // Leg 2: Runtime hardware-compositing probe (marks data-glass-fallback="1" on software raster)
 (function detectGlassCapability(){
  try{
   const c=document.createElement('canvas');
   const gl=c.getContext('webgl2',{failIfMajorPerformanceCaveat:true})||c.getContext('webgl',{failIfMajorPerformanceCaveat:true});
   if(!gl)document.documentElement.setAttribute('data-glass-fallback','1');
   else document.documentElement.removeAttribute('data-glass-fallback');
  }catch{
   document.documentElement.setAttribute('data-glass-fallback','1');
  }
 })();

 function isLightTheme(){
  return document.documentElement.getAttribute('data-theme')==='light';
 }

 function extractDataUri(cssVal){
  const m=/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)\s]+))\s*\)/i.exec(cssVal||'');
  const uri=m?(m[1]||m[2]||m[3]||''):'';
  return uri.startsWith('data:image/svg+xml')?uri:'';
 }

 function parseSvgAspect(uri,defW,defH){
  try{
   const comma=uri.indexOf(',');
   if(comma<0)return {vw:defW,vh:defH};
   const meta=uri.slice(0,comma),payload=uri.slice(comma+1);
   const head=/;base64/i.test(meta)?atob(payload.slice(0,1600)):decodeURIComponent(payload.slice(0,1600));
   const m=/\bviewBox\s*=\s*["']([^"']+)["']/i.exec(head);
   if(m){
    const p=m[1].trim().split(/[\s,]+/).map(Number);
    if(p.length===4&&p[2]>0&&p[3]>0)return {vw:p[2],vh:p[3]};
   }
  }catch{}
  return {vw:defW,vh:defH};
 }

 function computeBitmapDims(kind,vw,vh){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const winH=Math.max(600,window.innerHeight||1080);
  const ratio=vw/vh;
  let w=vw,h=vh;
  if(kind==='sky'){
   w=Math.min(2532,Math.max(1600,Math.ceil(Math.max(window.innerWidth||1920,winH*AR)*dpr)));
   h=Math.max(1,Math.round(w/ratio));
   if(h>1720){h=1720;w=Math.max(1,Math.round(h*ratio))}
  }else if(kind==='hero'){
   const maxH=Math.min(1800,Math.max(1024,Math.ceil(winH*.88*dpr)));
   h=Math.min(maxH,Math.max(1,Math.round(maxH)));
   w=Math.max(1,Math.round(h*ratio));
  }else{
   const maxSide=Math.min(768,Math.max(384,Math.ceil(winH*.42*dpr)));
   if(vw>=vh){
    w=maxSide;h=Math.max(1,Math.round(w/ratio));
   }else{
    h=maxSide;w=Math.max(1,Math.round(h*ratio));
   }
  }
  return {w:Math.max(1,Math.round(w)),h:Math.max(1,Math.round(h))};
 }

 function canvasToBlob(canvas,type,quality){
  return new Promise(resolve=>{
   try{canvas.toBlob(b=>resolve(b||null),type,quality)}catch{resolve(null)}
  });
 }

 function currentBmpEnvKey(){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  return dpr.toFixed(2)+','+Math.round(window.innerWidth||0)+','+Math.round(window.innerHeight||0);
 }

 async function bakeOneFromUri(artKey,uri,tok){
  const spec=bmpSpecByKey.get(artKey);
  if(!spec||!uri||tok!==bmpBakeToken||!themeEnabled||isLightTheme())return false;
  const {vw,vh}=parseSvgAspect(uri,spec.defW,spec.defH);
  const {w,h}=computeBitmapDims(spec.kind,vw,vh);
  const img=new Image();
  img.decoding='async';
  img.width=w;
  img.height=h;
  img.src=uri;
  try{
   if(img.decode)await img.decode();
   else await new Promise((res,rej)=>{img.onload=res;img.onerror=rej});
  }catch{return false}
  if(tok!==bmpBakeToken||!themeEnabled||isLightTheme())return false;
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  let blob=null;
  try{
   const ctx=canvas.getContext('2d');
   if(!ctx)return false;
   ctx.drawImage(img,0,0,w,h);
   blob=await canvasToBlob(canvas,'image/webp',0.93);
   if(!blob)blob=await canvasToBlob(canvas,'image/png');
  }finally{
   canvas.width=0;canvas.height=0;
  }
  if(!blob||(spec.minBytes&&blob.size<spec.minBytes)||tok!==bmpBakeToken||!themeEnabled||isLightTheme())return false;
  let newUrl='';
  try{newUrl=URL.createObjectURL(blob)}catch{return false}
  if(tok!==bmpBakeToken||!themeEnabled||isLightTheme()){
   try{URL.revokeObjectURL(newUrl)}catch{}
   return false;
  }
  const prevUrl=bmpUrls.get(spec.bmp)||'';
  bmpUrls.set(spec.bmp,newUrl);
  document.documentElement.style.setProperty(spec.bmp,'url("'+newUrl+'")');
  if(spec.attr)document.documentElement.setAttribute(spec.attr,'1');
  if(prevUrl&&prevUrl!==newUrl){
   requestAnimationFrame(()=>{try{URL.revokeObjectURL(prevUrl)}catch{}});
  }
  bmpDoneCount++;
  document.documentElement.dataset.astraBmpState=bmpUrls.size+'/'+bmpSpecs.length;
  if(bmpUrls.size>=bmpSpecs.length){
   bmpLastKey=currentBmpEnvKey();
   bmpBaking=false;
  }
  return true;
 }

 window[Symbol.for('astra.art.bake.v1')]=(artKey,uri,tok)=>bakeOneFromUri(artKey,uri,tok);

 async function bakeArtBitmaps(){
  if(!themeEnabled||isLightTheme()){
   document.documentElement.removeAttribute('data-astra-bmp-sky');
   document.documentElement.dataset.astraBmpState=!themeEnabled?'off':'light';
   return;
  }
  const tok=++bmpBakeToken;
  bmpBaking=true;
  bmpDoneCount=0;
  document.documentElement.dataset.astraBmpState=bmpUrls.size+'/'+bmpSpecs.length;
  setTimeout(()=>{if(tok===bmpBakeToken)bmpBaking=false},8000);
  if(typeof window.astraRequestArtV1==='function'){
   window.astraRequestArtV1(JSON.stringify({token:tok,keys:bmpSpecs.map(s=>s.artKey)}));
  }else{
   bmpBaking=false;
  }
 }

 function scheduleBitmapRebake(delay=400){
  clearTimeout(bmpDebounce);
  bmpDebounce=setTimeout(()=>{
   bmpDebounce=0;
   if(themeEnabled&&!document.hidden&&!isLightTheme())bakeArtBitmaps();
  },delay);
 }

 function handleThemeChange(){
  updateToggleUI();
  if(!themeEnabled||isLightTheme()){
   bmpBakeToken++;
   clearTimeout(bmpDebounce);bmpDebounce=0;
   document.documentElement.removeAttribute('data-astra-bmp-sky');
   document.documentElement.dataset.astraBmpState=!themeEnabled?'off':'light';
   return;
  }
  if(bmpUrls.has('--astra-bmp-sky')){
   document.documentElement.setAttribute('data-astra-bmp-sky','1');
  }
  if(bmpUrls.size<bmpSpecs.length||bmpLastKey!==currentBmpEnvKey()){
   scheduleBitmapRebake(120);
  }else{
   document.documentElement.dataset.astraBmpState=bmpUrls.size+'/'+bmpSpecs.length;
  }
 }

 function watchDprChanges(){
  if(!window.matchMedia)return;
  if(bmpDprMq&&bmpDprListener){
   try{bmpDprMq.removeEventListener('change',bmpDprListener)}catch{try{bmpDprMq.removeListener(bmpDprListener)}catch{}}
  }
  const dpr=window.devicePixelRatio||1;
  bmpDprMq=window.matchMedia('(resolution: '+dpr+'dppx)');
  bmpDprListener=()=>{
   watchDprChanges();
   scheduleBitmapRebake(400);
  };
  try{bmpDprMq.addEventListener('change',bmpDprListener,{once:true})}catch{try{bmpDprMq.addListener(bmpDprListener)}catch{}}
 }

 // Leg 3: Strict drag/resize-only gating for data-astra-moving="1"
 function setMovingAttr(on){
  if(on){
   if(!document.documentElement.hasAttribute('data-astra-moving')){
    document.documentElement.setAttribute('data-astra-moving','1');
   }
  }else if(!dragResizing){
   document.documentElement.removeAttribute('data-astra-moving');
  }
 }

 function markWindowResizing(){
  setMovingAttr(true);
  syncWallPause();
  clearTimeout(moveTimer);
  moveTimer=setTimeout(()=>{
   moveTimer=0;
   setMovingAttr(false);
   syncWallPause();
   flushPendingAttach();
  },160);
 }

 function isMotionActive(){
  return dragResizing||paneAnimActive||!!moveTimer||mainScrolling;
 }

 function flushPendingAttach(){
  if(pendingAttach&&!isMotionActive()&&!document.hidden){
   pendingAttach=false;
   schedule();
  }
 }

 // Leg 3B: Panel slide/spring animation unloading (hard ceiling 480ms, horizontal-only)
 function endPaneAnim(consumePending=true){
  if(paneAnimTimer){clearTimeout(paneAnimTimer);paneAnimTimer=0}
  if(paneAnimActive){
   paneAnimActive=false;
   document.documentElement.removeAttribute('data-astra-pane-anim');
  }
  if(consumePending)flushPendingAttach();
 }

 function startMotionTrack(triggerPaneAnim=true,maxMs=480){
  if(triggerPaneAnim&&!dragResizing){
   if(!paneAnimActive){
    paneAnimActive=true;
    document.documentElement.setAttribute('data-astra-pane-anim','1');
   }
   if(!paneAnimTimer){
    paneAnimTimer=setTimeout(()=>{
     paneAnimTimer=0;
     motionToken++;
     endPaneAnim(false);
     pendingAttach=false;
     if(themeEnabled&&!document.hidden&&!dragResizing&&!moveTimer)attach(true);
     else pendingAttach=true;
    },480);
   }
  }
  if(!rightPane)syncRightPane();
  if(!leftPane)syncLeftPane();
  const tok=++motionToken;
  const deadline=performance.now()+Math.min(maxMs,480);
  let stable=0,prev='',frame=0;
  function step(){
   if(tok!==motionToken||document.hidden)return;
   if(frame<10){
    if(!rightPane)syncRightPane();
    if(!leftPane)syncLeftPane();
   }
   frame++;
   let sig='';
   for(const h of [...mounted.keys()]){
    const r=placeFast(h,false);
    if(r)sig+=Math.round(r.left*2)+','+Math.round(r.top*2)+','+Math.round(r.width*2)+';';
   }
   if(rightPane){
    const rr=placeRightPaneFast(false);
    if(rr)sig+='rp:'+Math.round(rr.left*2)+','+Math.round(rr.width*2)+';';
   }
   if(leftPane){
    const lr=placeLeftPaneFast(false);
    if(lr)sig+='lp:'+Math.round(lr.left*2)+','+Math.round(lr.width*2)+';';
   }
   if(subPage){
    const sr=placeSubPageFast();
    if(sr)sig+='sp:'+Math.round(sr.left*2)+','+Math.round(sr.width*2)+';';
   }
   if(sig===prev)stable++;else{stable=0;prev=sig}
   if((stable<3||(triggerPaneAnim&&frame<8))&&performance.now()<deadline){
    requestAnimationFrame(step);
   }else{
    if(paneAnimActive)endPaneAnim(false);
    pendingAttach=false;
    if(!dragResizing&&!moveTimer)attach(true);
    else pendingAttach=true;
   }
  }
  requestAnimationFrame(step);
 }

 function isResizeHandleTarget(target){
  const start=target instanceof Element?target:target?.parentElement;
  if(!start)return false;
  if(start.closest(resizeHandleSel))return true;
  let el=start,depth=0;
  while(el&&el!==document.body&&depth<4){
   const cur=getComputedStyle(el).cursor;
   if(cur&&/(?:col-resize|ew-resize)/.test(cur))return true;
   el=el.parentElement;
   depth++;
  }
  return false;
 }

 function endDragResize(){
  if(!dragResizing)return;
  dragResizing=false;
  if(!moveTimer)document.documentElement.removeAttribute('data-astra-moving');
  syncWallPause();
  flushPendingAttach();
 }

 function sanitizePopovers(){
  const prevBusy=busy;
  busy=true;
  try{
   const keep=new Set(),rawBodies=new Set(),keepBodies=new Set();
   for(const el of document.querySelectorAll(popoverSelector)){
    if(!el.isConnected||el.classList.contains('astra-native-tip')||el.closest('[data-app-navigation-rail],.astra-native-tip'))continue;
    let bodyEl=el;
    if(el.matches('[data-radix-popper-content-wrapper]')){
     bodyEl=el.querySelector(popperContentSelector);
     if(!bodyEl)continue;
    }
    const exiting=!!(el.closest('[data-exiting],[data-exiting-active]')||bodyEl.getAttribute('data-state')==='closed'||bodyEl.hasAttribute('inert')||bodyEl.getAttribute('aria-hidden')==='true');
    if(!exiting)rawBodies.add(bodyEl);
    let n=el.matches('[data-radix-popper-content-wrapper]')?el:el.parentElement;
    while(n&&n!==document.body&&n!==document.documentElement){
     if(n.matches(popperStopSelector))break;
     if(!exiting&&!n.hasAttribute('data-exiting')&&!n.hasAttribute('data-exiting-active')&&!n.classList.contains('astra-native-tip')){
      keep.add(n);
      if(n.getAttribute('data-astra-popper-clear')!=='1')n.setAttribute('data-astra-popper-clear','1');
     }
     n=n.parentElement;
    }
   }
   for(const bodyEl of rawBodies){
    let nested=false;
    for(let p=bodyEl.parentElement;p&&p!==document.body;p=p.parentElement){
     if(rawBodies.has(p)){nested=true;break}
    }
    if(!nested){
     keepBodies.add(bodyEl);
     if(bodyEl.getAttribute('data-astra-pop-body')!=='1')bodyEl.setAttribute('data-astra-pop-body','1');
    }
   }
   for(const stale of document.querySelectorAll('[data-astra-popper-clear="1"]')){
    if(!keep.has(stale))stale.removeAttribute('data-astra-popper-clear');
   }
   for(const stale of document.querySelectorAll('[data-astra-pop-body="1"]')){
    if(!keepBodies.has(stale))stale.removeAttribute('data-astra-pop-body');
   }

   // Centered modal dialogs (.codex-dialog / Radix Dialog / AlertDialog): clear ancestor isolation & tag body
   const keepModalClear=new Set(),rawModals=new Set(),keepModals=new Set();
   for(const el of document.querySelectorAll(modalSelector)){
    if(!el.isConnected||el.matches(modalExcludeSel)||el.closest(modalExcludeSel))continue;
    if(rawBodies.has(el)||el.matches(popBodyBaseSel)||el.closest(popBodyBaseSel))continue;
    const exiting=!!(el.closest('[data-exiting],[data-exiting-active]')||el.getAttribute('data-state')==='closed'||el.hasAttribute('inert')||(el.getAttribute('aria-hidden')==='true'&&el.getAttribute('data-aria-hidden')!=='true'));
    if(exiting)continue;
    rawModals.add(el);
    let n=el.parentElement;
    while(n&&n!==document.body&&n!==document.documentElement){
     if(n.matches(popperStopSelector))break;
     if(!n.hasAttribute('data-exiting')&&!n.hasAttribute('data-exiting-active')){
      keepModalClear.add(n);
      if(n.getAttribute('data-astra-modal-clear')!=='1')n.setAttribute('data-astra-modal-clear','1');
     }
     n=n.parentElement;
    }
   }
   for(const mEl of rawModals){
    let nested=false;
    for(let p=mEl.parentElement;p&&p!==document.body;p=p.parentElement){
     if(rawModals.has(p)){nested=true;break}
    }
    if(!nested){
     keepModals.add(mEl);
     if(mEl.getAttribute('data-astra-modal-body')!=='1')mEl.setAttribute('data-astra-modal-body','1');
    }
   }
   for(const stale of document.querySelectorAll('[data-astra-modal-clear="1"]')){
    if(!keepModalClear.has(stale))stale.removeAttribute('data-astra-modal-clear');
   }
   for(const stale of document.querySelectorAll('[data-astra-modal-body="1"]')){
    if(!keepModals.has(stale))stale.removeAttribute('data-astra-modal-body');
   }

   // Floating / Image-Viewer Composers & All Status/Rate-Limit Banners (Beacon / Recovery / Catalog / Generic cards)
   const keepFloatComp=new Set(),keepBanner=new Set(),keepFloatClear=new Set();
   for(const banner of document.querySelectorAll(bannerSelector)){
    if(!banner.isConnected||!banner.offsetWidth||!banner.offsetHeight)continue;
    if(banner.closest(bannerExcludeSel))continue;
    keepBanner.add(banner);
    if(banner.getAttribute('data-astra-composer-banner')!=='1')banner.setAttribute('data-astra-composer-banner','1');
    let p=banner.parentElement,pSteps=0;
    while(p&&p!==document.body&&p!==document.documentElement&&pSteps<14){
     if(p.matches('.astra-holder,[data-app-shell-main-pane],[data-app-shell-root]'))break;
     keepFloatClear.add(p);
     if(p.getAttribute('data-astra-float-glass-clear')!=='1')p.setAttribute('data-astra-float-glass-clear','1');
     if(p.offsetWidth>=window.innerWidth*0.9&&p.offsetHeight>=window.innerHeight*0.9)break;
     p=p.parentElement;pSteps++;
    }
   }
   for(const comp of document.querySelectorAll('[data-composer-surface-variant]:not([data-composer-surface-variant="inline"])')){
    if(!comp.isConnected||!comp.offsetWidth||!comp.offsetHeight)continue;
    if(comp.closest('.reply-chain-focus-panel,[data-astra-rp-glass="1"],[data-settings-panel="true"],[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])'))continue;
    const inMainHolder=!!comp.closest('[data-app-shell-main-pane] .astra-holder');
    if(!inMainHolder){
     keepFloatComp.add(comp);
     if(comp.getAttribute('data-astra-float-composer')!=='1')comp.setAttribute('data-astra-float-composer','1');
     const body=comp.querySelector('[data-composer-body]');
     if(body){
      let n=body,steps=0;
      while(n&&n!==document.body&&n!==document.documentElement&&steps<10){
       if(n.matches('[data-app-shell-root],[data-app-shell-main-pane]'))break;
       keepFloatClear.add(n);
       if(n.getAttribute('data-astra-float-glass-clear')!=='1')n.setAttribute('data-astra-float-glass-clear','1');
       if(n!==body&&n.offsetWidth>=window.innerWidth*0.9&&n.offsetHeight>=window.innerHeight*0.9)break;
       n=n.parentElement;steps++;
      }
     }
    }
   }
   for(const stale of document.querySelectorAll('[data-astra-float-composer="1"]')){
    if(!keepFloatComp.has(stale))stale.removeAttribute('data-astra-float-composer');
   }
   for(const stale of document.querySelectorAll('[data-astra-composer-banner="1"]')){
    if(!keepBanner.has(stale))stale.removeAttribute('data-astra-composer-banner');
   }
   for(const stale of document.querySelectorAll('[data-astra-float-glass-clear="1"]')){
    if(!keepFloatClear.has(stale))stale.removeAttribute('data-astra-float-glass-clear');
   }
  }finally{busy=prevBusy}
 }

 function drawDustCanvas(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const W=canvas.width,H=canvas.height;
  ctx.clearRect(0,0,W,H);
  const drawCross=(cx,cy,rad,warm)=>{
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad);
   if(warm){
    g.addColorStop(0,'rgba(255,246,213,0.72)');
    g.addColorStop(0.36,'rgba(255,223,146,0.22)');
    g.addColorStop(1,'rgba(255,223,146,0)');
   }else{
    g.addColorStop(0,'rgba(255,255,255,0.78)');
    g.addColorStop(0.28,'rgba(174,202,255,0.34)');
    g.addColorStop(0.56,'rgba(145,172,255,0.11)');
    g.addColorStop(1,'rgba(145,172,255,0)');
   }
   ctx.fillStyle=g;
   ctx.beginPath();
   ctx.arc(cx,cy,rad,0,Math.PI*2);
   ctx.fill();
   ctx.fillStyle=warm?'rgba(255,246,213,0.68)':'rgba(224,234,255,0.72)';
   const arm=rad*0.72,waist=Math.max(0.7,rad*0.14);
   ctx.beginPath();
   ctx.moveTo(cx,cy-arm);
   ctx.lineTo(cx+waist,cy-waist);
   ctx.lineTo(cx+arm,cy);
   ctx.lineTo(cx+waist,cy+waist);
   ctx.lineTo(cx,cy+arm);
   ctx.lineTo(cx-waist,cy+waist);
   ctx.lineTo(cx-arm,cy);
   ctx.lineTo(cx-waist,cy-waist);
   ctx.closePath();
   ctx.fill();
  };
  starStream.forEach(([x,y])=>{
   const cx=(x/2532)*W,cy=(y/1720)*H,rad=(0.0134*W)*0.5;
   drawCross(cx,cy,rad,true);
  });
  starIce.forEach(([x,y],i)=>{
   const cx=(x/2532)*W,cy=(y/1720)*H,rad=((1.05+(i%6)*.18)/100*W)*0.5;
   drawCross(cx,cy,rad,false);
  });
 }

 function titleInUse(el,skipHost){
  for(const [h,row] of mounted)if(h!==skipHost&&row.title===el)return true;
  return false;
 }

 function detachTitle(host,row){
  if(!row)return;
  row.window?.remove();
  if(row.title){
   row.ob.unobserve(row.title);
   if(!titleInUse(row.title,host)){
    row.title.classList.remove('astra-title','astra-has-window','astra-relative');
    row.title.removeAttribute('data-astra-title');
    row.title.removeAttribute('data-astra-has-window');
    row.title.removeAttribute('data-astra-relative');
   }
  }
  row.title=null;row.window=null;row.headSky=null;row.headDecor=null;row.headStamp='';row.headSkySize='';row.headInlineMode='';
 }

 function cleanup(host){
  const row=mounted.get(host);if(!row)return;
  busy=true;
  try{
   detachTitle(host,row);
   row.wall.remove();
   host.classList.remove('astra-active');
   host.removeAttribute('data-astra-active');
   let rootStillUsed=false;
   for(const [h,r] of mounted)if(h!==host&&r.root===row.root){rootStillUsed=true;break}
   if(!rootStillUsed){
    row.root.classList.remove('astra-holder','astra-static-position');
    row.root.removeAttribute('data-astra-holder');
    row.root.removeAttribute('data-astra-static-pos');
    for(const el of row.root.querySelectorAll('[data-astra-glass-clear="1"]'))el.removeAttribute('data-astra-glass-clear');
    for(const el of row.root.querySelectorAll('[data-astra-footer-wrap="1"]'))el.removeAttribute('data-astra-footer-wrap');
   }
   const mp=host.closest?.('[data-app-shell-main-pane]');
   if(mp){mp.removeAttribute('data-astra-has-stage');mp.removeAttribute('data-astra-has-thread')}
   if(!subPage){
    const surf=host.closest?.('main[data-app-shell-main-surface="default"]');
    surf?.removeAttribute('data-astra-surface-night');
   }
   row.path.forEach(p=>p.classList.remove('astra-through'));
   row.ob.disconnect();
   mounted.delete(host);
  }finally{busy=false}
 }

 function isHostEligible(host){
  if(!(host&&host.isConnected&&host.offsetWidth&&host.offsetHeight&&host.closest('[data-app-shell-main-pane]')&&!host.closest(hostExcludeSel)))return false;
  if(host.matches('main.thread-pane')&&!host.querySelector(dotMsgSel))return false;
  return true;
 }

 function findRoot(host){
  if(!isHostEligible(host))return null;
  const mainPane=host.closest('[data-app-shell-main-pane]');
  const activePage=host.closest('[data-app-shell-active-page]');
  const path=[];let root=host.parentElement;
  while(root&&root!==document.body&&root!==mainPane&&root!==activePage&&(!root.offsetHeight||!root.offsetWidth||getComputedStyle(root).display==='contents')){
   path.push(root);root=root.parentElement;
  }
  if(!root||root===document.body||!mainPane.contains(root)||root.closest(hostExcludeSel))return null;
  if(activePage&&!activePage.contains(root))return null;
  let coverRoot=false;
  const mr=mainPane.getBoundingClientRect();
  const hr=host.getBoundingClientRect();
  let rr=root.getBoundingClientRect();
  if(rr.top>mr.top+8){
   let cur=root,extra=[];
   while(cur&&cur.parentElement&&cur.parentElement!==document.body&&cur.parentElement!==mainPane&&cur.parentElement!==activePage&&mainPane.contains(cur.parentElement)){
    const p=cur.parentElement;
    if(p.closest(hostExcludeSel))break;
    const pr=p.getBoundingClientRect();
    if(pr.width&&pr.height&&Math.abs(pr.left-hr.left)<=6&&Math.abs(pr.width-hr.width)<=6){
     extra.push(cur);
     cur=p;
     if(pr.top<=mr.top+4){
      path.push(...extra);
      root=cur;
      coverRoot=true;
      break;
     }
    }else if(!p.offsetWidth||!p.offsetHeight||getComputedStyle(p).display==='contents'){
     extra.push(cur);
     cur=p;
    }else{
     break;
    }
   }
  }
  return {root,path,coverRoot};
 }

 function isHiddenTitleEl(el){
  return !el.offsetWidth||!el.offsetHeight||el.hasAttribute('inert')||el.getAttribute('aria-hidden')==='true'||getComputedStyle(el).visibility==='hidden';
 }

 function findTitle(a){
  let hasMainTitlebar=false;
  for(const mt of document.querySelectorAll('[data-app-shell-main-titlebar]')){
   if(!isHiddenTitleEl(mt)&&!mt.closest('[data-app-shell-active-page="false"]')){hasMainTitlebar=true;break}
  }
  const scan=(sel,allowExpanding)=>{
   let title=null,best=Infinity;
   for(const el of document.querySelectorAll(sel)){
    if(isHiddenTitleEl(el))continue;
    if(el.closest('[data-app-shell-active-page="false"]'))continue;
    const mt=el.closest('[data-app-shell-main-titlebar]');
    if(mt&&mt!==el&&isHiddenTitleEl(mt))continue;
    if(el.closest('[data-app-shell-focus-area="right-panel"],[data-app-navigation-rail]'))continue;
    if(el.matches('[data-app-shell-titlebar],[data-pip-obstacle="app-shell-header"]'))continue;
    if(hasMainTitlebar&&!el.closest('[data-app-shell-main-titlebar],[data-app-shell-main-pane]'))continue;
    const rect=el.getBoundingClientRect();
    if(rect.height<8||rect.height>90||rect.top>a.top+95||rect.bottom<a.top-12)continue;
    if(allowExpanding){
     if(rect.width<1||rect.left<a.left-32||rect.left>a.left+64||rect.right>a.right+35)continue;
    }else{
     if(rect.width<a.width*.69||rect.left<a.left-32||rect.right>a.right+35)continue;
    }
    const distance=allowExpanding
     ?(Math.abs(rect.left-a.left)+Math.abs(rect.bottom-a.top))
     :(Math.abs(rect.left-a.left)+Math.abs(rect.right-a.right)+Math.abs(rect.top-a.top));
    const moreSpecific=title&&title.contains(el)&&Math.abs(distance-best)<2;
    if(distance<best||moreSpecific){title=el;best=distance}
   }
   return title;
  };
  return scan(titlePrimarySel,false)||(hasMainTitlebar?scan('[data-app-shell-main-titlebar]',true):scan(titleFallbackSel,false));
 }

 function syncAnimationPairs(pairs){
  for(const [srcEl,dstEl] of pairs){
   const sa=srcEl.getAnimations?.()[0],da=dstEl.getAnimations?.()[0];
   if(sa&&da&&sa.startTime!=null)da.startTime=sa.startTime;
  }
 }

 function makePane(title,sky,decor){
  if(!title)return null;
  for(const old of title.querySelectorAll(':scope > .astra-window'))old.remove();
  title.classList.add('astra-title','astra-has-window');
  title.setAttribute('data-astra-title','1');
  title.setAttribute('data-astra-has-window','1');
  if(getComputedStyle(title).position==='static'){
   title.classList.add('astra-relative');
   title.setAttribute('data-astra-relative','1');
  }

  const pane=document.createElement('div');
  pane.className='astra-window';pane.setAttribute('aria-hidden','true');

  const pairs=[];
  const headSky=document.createElement('div');
  headSky.className='astra-sky';
  if(!reducedMotionQuery?.matches){
   let clonedStars=0;
   for(const child of sky.children){
    if(child.matches('.astra-meteor')){
     const clone=child.cloneNode(true);
     headSky.append(clone);
     pairs.push([child,clone]);
    }else if(clonedStars<6&&child.matches('.astra-star:not(.astra-ice):not(.astra-trace)')&&parseFloat(child.style.top)<12){
     const clone=child.cloneNode(true);
     headSky.append(clone);
     pairs.push([child,clone]);
     clonedStars++;
    }
   }
  }

  const headDecor=document.createElement('div');
  headDecor.className='astra-decor astra-decor-head';
  for(const sel of ['.astra-moon-unit','.astra-lamp-unit','.astra-frame']){
   const srcEl=decor.querySelector(sel);
   if(!srcEl)continue;
   const clone=srcEl.cloneNode(true);
   headDecor.append(clone);
   const srcAnim=srcEl.matches('.astra-moon-unit')?srcEl.querySelector('.astra-moon-sway'):srcEl;
   const dstAnim=clone.matches('.astra-moon-unit')?clone.querySelector('.astra-moon-sway'):clone;
   if(srcAnim&&dstAnim)pairs.push([srcAnim,dstAnim]);
  }

  pane.append(headSky,headDecor);
  title.append(pane);
  if(pairs.length)requestAnimationFrame(()=>syncAnimationPairs(pairs));
  return {pane,headSky,headDecor};
 }

 function buildWall(){
  const mk=(parent,cls)=>{
   const el=document.createElement('div');el.className=cls;parent.append(el);return el;
  };
  const wall=document.createElement('div');
  wall.className='astra-wall';wall.setAttribute('aria-hidden','true');

  // L1: Full-viewport fixed starfield & central astrolabe (<=25 animated layers + 1 static dust canvas)
  const sky=mk(wall,'astra-sky');
  const dust=document.createElement('canvas');
  dust.className='astra-sky-dust';
  dust.width=1266;dust.height=860;
  drawDustCanvas(dust);
  sky.append(dust);

  const reduced=!!reducedMotionQuery?.matches;
  if(!reduced){
   starPoints.forEach(([x,y],i)=>{
    const dot=mk(sky,'astra-star');
    dot.style.left=(x/25.32)+'%';dot.style.top=(y/17.2)+'%';
    dot.style.width=(1.82+(i%5)*.15)+'%';
    dot.style.animationDuration='16s';
    dot.style.animationDelay=-((i*.618034%1)*16)+'s';
   });
   mk(sky,'astra-meteor');
   mk(sky,'astra-meteor second');
   mk(sky,'astra-arc');
  }

  // L2: Chat-anchored movable ornaments
  const decor=mk(wall,'astra-decor');

  const moonUnit=mk(decor,'astra-prop astra-moon-unit');
  mk(moonUnit,'astra-moon-ring');
  mk(moonUnit,'astra-moon-sway');

  mk(decor,'astra-prop astra-lamp-unit');

  const glassUnit=mk(decor,'astra-prop astra-glass-unit');
  for(let i=0;i<3;i++)mk(glassUnit,'astra-dust').style.animationDelay=(-i*.73)+'s';

  const cupUnit=mk(decor,'astra-prop astra-cup-unit');
  for(let i=0;i<3;i++){
   const ember=mk(cupUnit,'astra-steam');
   ember.style.left=(49.5+i*6.8)+'%';
   ember.style.animationDelay=(-i*2.33)+'s';
  }

  const heroUnit=mk(decor,'astra-prop astra-hero-unit');
  mk(heroUnit,'astra-hero-halo');
  for(const k of ['astra-orbit','astra-orbit inner']){
   const ring=mk(heroUnit,k);
   for(let j=0;j<4;j++){
    const p=document.createElement('i');
    p.style.setProperty('--angle',(j*90+(k==='astra-orbit'?0:32))+'deg');
    ring.append(p);
   }
  }
  mk(heroUnit,'astra-girl');
  mk(decor,'astra-frame');

  return {wall,sky,decor};
 }

 function isPaneAsideEligible(aside){
  return !!(aside&&aside.isConnected&&!aside.hasAttribute('inert')&&!(aside.getAttribute('aria-hidden')==='true'&&aside.getAttribute('data-aria-hidden')!=='true')&&aside.offsetWidth>=20&&aside.offsetHeight>=20&&!aside.closest('[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])'));
 }

 function findRightPaneHead(aside){
  const ar=aside.getBoundingClientRect();
  if(!ar.width||!ar.height)return null;
  for(const cand of document.querySelectorAll('div[data-app-shell-focus-area="right-panel"]')){
   if(cand===aside||aside.contains(cand)||cand.contains(aside))continue;
   if(!cand.isConnected||cand.hasAttribute('inert')||(cand.getAttribute('aria-hidden')==='true'&&cand.getAttribute('data-aria-hidden')!=='true'))continue;
   if(cand.closest('[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])'))continue;
   if(cand.offsetWidth<20||cand.offsetHeight<20)continue;
   if(!cand.querySelector('[data-app-shell-tab-row]'))continue;
   const cr=cand.getBoundingClientRect();
   if(Math.abs(cr.left-ar.left)<=12&&Math.abs(cr.right-ar.right)<=12&&Math.abs(cr.bottom-ar.top)<=12)return cand;
  }
  return null;
 }

 function findRightPaneTargets(){
  let best=null,bestArea=0;
  for(const aside of document.querySelectorAll('aside[data-app-shell-focus-area="right-panel"]')){
   if(!isPaneAsideEligible(aside))continue;
   const wrap=aside.firstElementChild;
   if(!wrap)continue;
   const tabs=aside.querySelector('[data-app-shell-tabs]');
   let clip=null;
   for(const ch of wrap.children){
    if(!ch.classList.contains('overflow-hidden')||ch.offsetWidth<20||ch.offsetHeight<20)continue;
    if(tabs&&!ch.contains(tabs))continue;
    clip=ch;break;
   }
   if(!clip){
    let cArea=0;
    for(const ch of wrap.children){
     if(ch.offsetWidth<20||ch.offsetHeight<20)continue;
     if(ch.matches('[role="separator"],[data-resize-handle]'))continue;
     if(tabs&&!ch.contains(tabs))continue;
     const area=ch.offsetWidth*ch.offsetHeight;
     if(area>cArea){clip=ch;cArea=area}
    }
   }
   if(!clip)continue;
   let glass=null;
   for(const ch of clip.children){
    if(ch.classList.contains('astra-pane-wall'))continue;
    if(!ch.offsetWidth||!ch.offsetHeight)continue;
    glass=ch;break;
   }
   if(!glass)continue;
   const area=aside.offsetWidth*aside.offsetHeight;
   if(area>bestArea){
    bestArea=area;
    best={aside,clip,glass,head:findRightPaneHead(aside)};
   }
  }
  return best;
 }

 // Silent static L1 starfield for right pane: 0 animated stars/meteors/arcs so blur(16px) never re-invalidates at 60/120fps
 function buildPaneWall(){
  const wall=document.createElement('div');
  wall.className='astra-pane-wall';wall.setAttribute('aria-hidden','true');
  const sky=document.createElement('div');
  sky.className='astra-sky';
  wall.append(sky);
  return {wall,sky};
 }

 function buildPaneHeadWall(){
  const wall=document.createElement('div');
  wall.className='astra-rp-head-wall';wall.setAttribute('aria-hidden','true');
  const sky=document.createElement('div');
  sky.className='astra-sky';
  const glass=document.createElement('div');
  glass.className='astra-rp-head-glass';
  wall.append(sky,glass);
  return {wall,sky};
 }

 function cleanupRightPane(){
  if(!rightPane)return;
  busy=true;
  try{
   rightPane.ob?.disconnect();
   rightPane.wall?.remove();
   rightPane.headWall?.remove();
   rightPane.clip?.removeAttribute('data-astra-rp-clip');
   if(rightPane.glass){
    rightPane.glass.removeAttribute('data-astra-rp-glass');
    for(const fw of rightPane.glass.querySelectorAll('[data-astra-footer-wrap="1"]'))fw.removeAttribute('data-astra-footer-wrap');
   }
   rightPane.head?.removeAttribute('data-astra-rp-head');
   rightPane=null;
  }finally{busy=false}
 }

 // Hot path (O(1), strict read-then-write, zero querySelectorAll / getComputedStyle / forced reflow)
 function placeRightPaneFast(detectMotion=false){
  if(!rightPane)return null;
  const {aside,clip,glass,sky,head,headWall,headSky}=rightPane;
  if(!isPaneAsideEligible(aside)||!clip.isConnected||!glass.isConnected||(head&&(!head.isConnected||head.hasAttribute('inert')||head.getAttribute('aria-hidden')==='true'))){
   pendingAttach=true;
   if(!isMotionActive())schedule();
   return null;
  }
  // Phase 1: Pure DOM reads
  const ow=clip.offsetWidth,oh=clip.offsetHeight;
  if(ow<20||oh<20){
   pendingAttach=true;
   if(!isMotionActive())schedule();
   return null;
  }
  const r=clip.getBoundingClientRect();
  if(!r.width||!r.height)return null;
  const hasHead=!!(head&&headWall&&headSky&&headWall.isConnected&&head.offsetWidth>=20&&head.offsetHeight>=20);
  const hr=hasHead?head.getBoundingClientRect():null;
  const how=hasHead?head.offsetWidth:0,hoh=hasHead?head.offsetHeight:0;
  const vw=window.innerWidth,vh=window.innerHeight;
  const rx=ow/r.width,ry=oh/r.height;
  const bgW=Math.max(vw,vh*AR),bgH=Math.max(vh,vw/AR);
  const bgLeft=(vw-bgW)/2,bgTop=(vh-bgH)/2;

  // Horizontal-only motion detection for Leg 3B (never inspects height)
  if(detectMotion&&!dragResizing){
   if(rightPane.prevW!=null){
    const dw=Math.abs(r.width-rightPane.prevW),dl=Math.abs(r.left-rightPane.prevL);
    if(dw>=2||dl>=2){
     rightPane.hStreak=(rightPane.hStreak||0)+1;
     if(rightPane.hStreak>=2&&!paneAnimActive)startMotionTrack(true,480);
    }else{
     rightPane.hStreak=0;
    }
   }
   rightPane.prevW=r.width;rightPane.prevL=r.left;
  }else{
   rightPane.prevW=r.width;rightPane.prevL=r.left;
  }

  // Phase 2: Pure DOM writes (only changed properties)
  const skyW=(bgW*rx).toFixed(1)+'px',skyH=(bgH*ry).toFixed(1)+'px';
  const skySize=skyW+','+skyH;
  const txX=(Math.round(((bgLeft-r.left)*rx)*5)/5).toFixed(1);
  const txY=(Math.round(((bgTop-r.top)*ry)*5)/5).toFixed(1);
  const skyTx='translate3d('+txX+'px,'+txY+'px,0)';
  if(rightPane.skySize!==skySize){
   rightPane.skySize=skySize;
   sky.style.width=skyW;
   sky.style.height=skyH;
  }
  if(rightPane.skyTx!==skyTx){
   rightPane.skyTx=skyTx;
   sky.style.transform=skyTx;
  }
  if(hasHead&&hr&&hr.width&&hr.height&&how&&hoh){
   const hrx=how/hr.width,hry=hoh/hr.height;
   const hSkyW=(bgW*hrx).toFixed(1)+'px',hSkyH=(bgH*hry).toFixed(1)+'px';
   const hSkySize=hSkyW+','+hSkyH;
   const hTxX=(Math.round(((bgLeft-hr.left)*hrx)*5)/5).toFixed(1);
   const hTxY=(Math.round(((bgTop-hr.top)*hry)*5)/5).toFixed(1);
   const hSkyTx='translate3d('+hTxX+'px,'+hTxY+'px,0)';
   if(rightPane.headSkySize!==hSkySize){
    rightPane.headSkySize=hSkySize;
    headSky.style.width=hSkyW;
    headSky.style.height=hSkyH;
   }
   if(rightPane.headSkyTx!==hSkyTx){
    rightPane.headSkyTx=hSkyTx;
    headSky.style.transform=hSkyTx;
   }
  }
  return r;
 }

 function markFooterWraps(container){
  if(!container)return;
  const keep=new Set();
  for(const f of container.querySelectorAll('[data-thread-scroll-footer]')){
   const p=f.parentElement;
   if(p&&p!==container){
    keep.add(p);
    if(p.getAttribute('data-astra-footer-wrap')!=='1')p.setAttribute('data-astra-footer-wrap','1');
   }
  }
  for(const stale of container.querySelectorAll('[data-astra-footer-wrap="1"]')){
   if(!keep.has(stale))stale.removeAttribute('data-astra-footer-wrap');
  }
 }

 function syncRightPane(){
  const target=findRightPaneTargets();
  if(!target){cleanupRightPane();return}
  if(rightPane&&rightPane.clip===target.clip&&rightPane.glass===target.glass&&rightPane.head===target.head&&rightPane.wall.isConnected&&(!target.head||rightPane.headWall?.isConnected)){
   busy=true;
   try{
    if(target.clip.firstElementChild!==rightPane.wall)target.clip.prepend(rightPane.wall);
    if(target.clip.getAttribute('data-astra-rp-clip')!=='1')target.clip.setAttribute('data-astra-rp-clip','1');
    if(target.glass.getAttribute('data-astra-rp-glass')!=='1')target.glass.setAttribute('data-astra-rp-glass','1');
    markFooterWraps(target.glass);
    if(target.head&&rightPane.headWall){
     if(target.head.firstElementChild!==rightPane.headWall)target.head.prepend(rightPane.headWall);
     if(target.head.getAttribute('data-astra-rp-head')!=='1')target.head.setAttribute('data-astra-rp-head','1');
    }
   }finally{busy=false}
   placeRightPaneFast(false);
   return;
  }
  cleanupRightPane();
  busy=true;
  try{
   for(const old of target.clip.querySelectorAll(':scope > .astra-pane-wall'))old.remove();
   const {wall,sky}=buildPaneWall();
   target.clip.setAttribute('data-astra-rp-clip','1');
   target.glass.setAttribute('data-astra-rp-glass','1');
   markFooterWraps(target.glass);
   target.clip.prepend(wall);
   let headWall=null,headSky=null;
   if(target.head){
    for(const old of target.head.querySelectorAll(':scope > .astra-rp-head-wall'))old.remove();
    const hw=buildPaneHeadWall();
    headWall=hw.wall;headSky=hw.sky;
    target.head.setAttribute('data-astra-rp-head','1');
    target.head.prepend(headWall);
   }
   const ob=new ResizeObserver(()=>{
    placeRightPaneFast(true);
   });
   ob.observe(target.clip);
   ob.observe(target.glass);
   if(target.head)ob.observe(target.head);
   rightPane={...target,wall,sky,headWall,headSky,ob,skySize:'',skyTx:'',headSkySize:'',headSkyTx:'',prevW:null,prevL:null,hStreak:0};
  }finally{busy=false}
  placeRightPaneFast(false);
 }

 function clearSbScrolling(){
  if(sbScrollTimer){clearTimeout(sbScrollTimer);sbScrollTimer=0}
  if(sbScrollEl){sbScrollEl.removeAttribute('data-astra-sb-scrolling');sbScrollEl=null}
 }

 function clearMainScrolling(){
  if(mainScrollTimer){clearTimeout(mainScrollTimer);mainScrollTimer=0}
  if(mainScrolling){
   mainScrolling=false;
   syncWallPause();
  }
 }

 function onScrollActivity(e){
  if(!themeEnabled)return;
  const t=e.target instanceof Element?e.target:e.target?.parentElement;
  if(!t)return;
  const sb=t.closest('#app-shell-sidebar');
  if(sb){
   if(sbScrollEl&&sbScrollEl!==sb)sbScrollEl.removeAttribute('data-astra-sb-scrolling');
   sbScrollEl=sb;
   if(!sb.hasAttribute('data-astra-sb-scrolling'))sb.setAttribute('data-astra-sb-scrolling','1');
   clearTimeout(sbScrollTimer);
   sbScrollTimer=setTimeout(()=>{
    sbScrollTimer=0;
    if(sbScrollEl){sbScrollEl.removeAttribute('data-astra-sb-scrolling');sbScrollEl=null}
   },120);
   return;
  }
  if(mainScrolling){
   clearTimeout(mainScrollTimer);
   mainScrollTimer=setTimeout(()=>{
    mainScrollTimer=0;
    mainScrolling=false;
    syncWallPause();
    flushPendingAttach();
   },180);
   return;
  }
  if(t.closest('.thread-scroll-container,.messages-scroll,[data-app-shell-main-pane]')){
   mainScrolling=true;
   syncWallPause();
   clearTimeout(mainScrollTimer);
   mainScrollTimer=setTimeout(()=>{
    mainScrollTimer=0;
    mainScrolling=false;
    syncWallPause();
    flushPendingAttach();
   },180);
  }
 }

 function findLeftPaneTarget(){
  for(const aside of document.querySelectorAll('aside.app-shell-left-panel')){
   if(!isPaneAsideEligible(aside))continue;
   const clip=aside.firstElementChild;
   if(!clip||!clip.classList.contains('overflow-hidden')||clip.offsetWidth<20||clip.offsetHeight<20||!clip.querySelector('#app-shell-sidebar'))continue;
   return {aside,clip};
  }
  return null;
 }

 // Silent static L1 starfield + obsidian directional scrim for docked left sidebar (0 animated stars, 0 inert, 0 backdrop-filter)
 function buildLeftWall(){
  const wall=document.createElement('div');
  wall.className='astra-left-wall';wall.setAttribute('aria-hidden','true');
  const sky=document.createElement('div');
  sky.className='astra-sky';
  const scrim=document.createElement('div');
  scrim.className='astra-left-scrim';
  wall.append(sky,scrim);
  return {wall,sky};
 }

 function cleanupLeftPane(){
  if(!leftPane)return;
  busy=true;
  try{
   leftPane.ob?.disconnect();
   leftPane.wall?.remove();
   leftPane.clip?.removeAttribute('data-astra-lp-clip');
   leftPane.aside?.removeAttribute('data-astra-lp-aside');
   leftPane=null;
  }finally{busy=false}
 }

 // Hot path (O(1), strict read-then-write, zero querySelectorAll / getComputedStyle / forced reflow)
 function placeLeftPaneFast(detectMotion=false){
  if(!leftPane)return null;
  const {aside,clip,wall,sky}=leftPane;
  if(!isPaneAsideEligible(aside)||!clip.isConnected||!wall.isConnected){
   cleanupLeftPane();
   return null;
  }
  // Phase 1: Pure DOM reads
  const aow=aside.offsetWidth,aoh=aside.offsetHeight;
  const ow=clip.offsetWidth,oh=clip.offsetHeight;
  if(aow<20||aoh<20||ow<20||oh<20){
   cleanupLeftPane();
   return null;
  }
  const r=clip.getBoundingClientRect();
  if(!r.width||!r.height)return null;
  const vw=window.innerWidth,vh=window.innerHeight;
  const rx=ow/r.width,ry=oh/r.height;
  const bgW=Math.max(vw,vh*AR),bgH=Math.max(vh,vw/AR);
  const bgLeft=(vw-bgW)/2,bgTop=(vh-bgH)/2;

  // Horizontal-only motion detection for Leg 3B (never inspects height)
  if(detectMotion&&!dragResizing){
   if(leftPane.prevW!=null){
    const dw=Math.abs(r.width-leftPane.prevW),dl=Math.abs(r.left-leftPane.prevL);
    if(dw>=2||dl>=2){
     leftPane.hStreak=(leftPane.hStreak||0)+1;
     if(leftPane.hStreak>=2&&!paneAnimActive)startMotionTrack(true,480);
    }else{
     leftPane.hStreak=0;
    }
   }
   leftPane.prevW=r.width;leftPane.prevL=r.left;
  }else{
   leftPane.prevW=r.width;leftPane.prevL=r.left;
  }

  // Phase 2: Pure DOM writes (only changed properties; docked r.left===0 => 0 writes on width drag)
  const skyW=(bgW*rx).toFixed(1)+'px',skyH=(bgH*ry).toFixed(1)+'px';
  const skySize=skyW+','+skyH;
  const txX=(Math.round(((bgLeft-r.left)*rx)*5)/5).toFixed(1);
  const txY=(Math.round(((bgTop-r.top)*ry)*5)/5).toFixed(1);
  const skyTx='translate3d('+txX+'px,'+txY+'px,0)';
  if(leftPane.skySize!==skySize){
   leftPane.skySize=skySize;
   sky.style.width=skyW;
   sky.style.height=skyH;
  }
  if(leftPane.skyTx!==skyTx){
   leftPane.skyTx=skyTx;
   sky.style.transform=skyTx;
  }
  return r;
 }

 function syncLeftPane(){
  const target=findLeftPaneTarget();
  if(!target){cleanupLeftPane();return}
  if(leftPane&&leftPane.aside===target.aside&&leftPane.clip===target.clip&&leftPane.wall.isConnected){
   busy=true;
   try{
    if(target.clip.firstElementChild!==leftPane.wall)target.clip.prepend(leftPane.wall);
    if(target.clip.getAttribute('data-astra-lp-clip')!=='1')target.clip.setAttribute('data-astra-lp-clip','1');
    if(target.aside.getAttribute('data-astra-lp-aside')!=='1')target.aside.setAttribute('data-astra-lp-aside','1');
   }finally{busy=false}
   placeLeftPaneFast(false);
   return;
  }
  cleanupLeftPane();
  busy=true;
  try{
   for(const old of target.clip.querySelectorAll(':scope > .astra-left-wall'))old.remove();
   const {wall,sky}=buildLeftWall();
   target.clip.setAttribute('data-astra-lp-clip','1');
   target.aside.setAttribute('data-astra-lp-aside','1');
   target.clip.prepend(wall);
   const ob=new ResizeObserver(()=>{
    placeLeftPaneFast(true);
   });
   ob.observe(target.clip);
   ob.observe(target.aside);
   leftPane={...target,wall,sky,ob,skySize:'',skyTx:'',prevW:null,prevL:null,hStreak:0};
  }finally{busy=false}
  placeLeftPaneFast(false);
 }

 // Secondary utility pages (Plugins / Skills / Spaces / Code Review / More / Settings):
 // Pure viewport-locked GPU sky bitmap + calm obsidian scrim (0 dragon girl, 0 animated stars, 0 backdrop-filter)
 function findSubPageTarget(hasMainHost){
  if(hasMainHost)return null;
  let best=null,bestArea=0;
  for(const mp of document.querySelectorAll('[data-app-shell-main-pane]')){
   if(!mp.isConnected||mp.hasAttribute('inert')||(mp.getAttribute('aria-hidden')==='true'&&mp.getAttribute('data-aria-hidden')!=='true'))continue;
   if(mp.closest('[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])'))continue;
   if(mp.offsetWidth<100||mp.offsetHeight<100)continue;
   const area=mp.offsetWidth*mp.offsetHeight;
   if(area>bestArea){best=mp;bestArea=area}
  }
  return best?{host:best}:null;
 }

 function buildSubWall(){
  const wall=document.createElement('div');
  wall.className='astra-sub-wall';wall.setAttribute('aria-hidden','true');
  const sky=document.createElement('div');
  sky.className='astra-sky';
  const scrim=document.createElement('div');
  scrim.className='astra-sub-scrim';
  wall.append(sky,scrim);
  return {wall,sky};
 }

 function cleanupSubPage(){
  if(!subPage)return;
  busy=true;
  try{
   subPage.ob?.disconnect();
   subPage.wall?.remove();
   subPage.host?.removeAttribute('data-astra-sub-host');
   subPage.host?.removeAttribute('data-astra-sub-kind');
   if(!mounted.size){
    const surf=subPage.host?.closest?.('main[data-app-shell-main-surface="default"]');
    surf?.removeAttribute('data-astra-surface-night');
   }
   subPage=null;
  }finally{busy=false}
 }

 function placeSubPageFast(){
  if(!subPage)return null;
  const {host,wall,sky}=subPage;
  if(!host.isConnected||!wall.isConnected||host.offsetWidth<100||host.offsetHeight<100||host.closest('[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])')){
   cleanupSubPage();
   return null;
  }
  const ow=host.offsetWidth,oh=host.offsetHeight;
  const r=host.getBoundingClientRect();
  if(!r.width||!r.height)return null;
  const vw=window.innerWidth,vh=window.innerHeight;
  const rx=ow/r.width,ry=oh/r.height;
  const bgW=Math.max(vw,vh*AR),bgH=Math.max(vh,vw/AR);
  const bgLeft=(vw-bgW)/2,bgTop=(vh-bgH)/2;
  const skyW=(bgW*rx).toFixed(1)+'px',skyH=(bgH*ry).toFixed(1)+'px';
  const skySize=skyW+','+skyH;
  const txX=(Math.round(((bgLeft-r.left)*rx)*5)/5).toFixed(1);
  const txY=(Math.round(((bgTop-r.top)*ry)*5)/5).toFixed(1);
  const skyTx='translate3d('+txX+'px,'+txY+'px,0)';
  if(subPage.skySize!==skySize){
   subPage.skySize=skySize;
   sky.style.width=skyW;
   sky.style.height=skyH;
  }
  if(subPage.skyTx!==skyTx){
   subPage.skyTx=skyTx;
   sky.style.transform=skyTx;
  }
  return r;
 }

 function syncSubPage(hasMainHost){
  const target=findSubPageTarget(hasMainHost);
  if(!target){cleanupSubPage();return}
  const surf=target.host.closest('main[data-app-shell-main-surface="default"]');
  const isSettings=!!target.host.querySelector('[data-settings-panel="true"]');
  if(subPage&&subPage.host===target.host&&subPage.wall.isConnected){
   busy=true;
   try{
    if(target.host.firstElementChild!==subPage.wall)target.host.prepend(subPage.wall);
    if(target.host.getAttribute('data-astra-sub-host')!=='1')target.host.setAttribute('data-astra-sub-host','1');
    if(isSettings){
     if(target.host.getAttribute('data-astra-sub-kind')!=='settings')target.host.setAttribute('data-astra-sub-kind','settings');
    }else{
     target.host.removeAttribute('data-astra-sub-kind');
    }
    if(surf&&surf.getAttribute('data-astra-surface-night')!=='1')surf.setAttribute('data-astra-surface-night','1');
   }finally{busy=false}
   placeSubPageFast();
   return;
  }
  cleanupSubPage();
  busy=true;
  try{
   for(const old of target.host.querySelectorAll(':scope > .astra-sub-wall'))old.remove();
   const {wall,sky}=buildSubWall();
   target.host.setAttribute('data-astra-sub-host','1');
   if(isSettings)target.host.setAttribute('data-astra-sub-kind','settings');
   if(surf)surf.setAttribute('data-astra-surface-night','1');
   target.host.prepend(wall);
   const ob=new ResizeObserver(()=>{
    placeSubPageFast();
   });
   ob.observe(target.host);
   subPage={host:target.host,wall,sky,ob,skySize:'',skyTx:''};
  }finally{busy=false}
  placeSubPageFast();
 }

 // Cold-path DOM maintenance for main stage (runs ONLY inside attach(), never inside hot RO frames)
 function syncHostDomState(host,row){
  const {root,wall}=row;
  root.classList.add('astra-holder');
  if(root.getAttribute('data-astra-holder')!=='1')root.setAttribute('data-astra-holder','1');
  if(getComputedStyle(root).position==='static'){
   root.classList.add('astra-static-position');
   if(root.getAttribute('data-astra-static-pos')!=='1')root.setAttribute('data-astra-static-pos','1');
  }
  row.path.forEach(p=>p.classList.add('astra-through'));
  const pane=row.window;
  if(row.title&&pane){
   if(!pane.isConnected&&row.title.isConnected)row.title.append(pane);
   row.title.classList.add('astra-title','astra-has-window');
   if(row.title.getAttribute('data-astra-title')!=='1')row.title.setAttribute('data-astra-title','1');
   if(row.title.getAttribute('data-astra-has-window')!=='1')row.title.setAttribute('data-astra-has-window','1');
   if(getComputedStyle(row.title).position==='static'){
    row.title.classList.add('astra-relative');
    if(row.title.getAttribute('data-astra-relative')!=='1')row.title.setAttribute('data-astra-relative','1');
   }
  }
  const clearKeep=new Set();
  for(const body of root.querySelectorAll('[data-composer-surface-variant]:not([data-composer-surface-variant="inline"]) [data-composer-body]')){
   if(body.closest('.reply-chain-focus-panel'))continue;
   for(let n=body;n&&n!==root;n=n.parentElement){
    clearKeep.add(n);
    if(n.getAttribute('data-astra-glass-clear')!=='1')n.setAttribute('data-astra-glass-clear','1');
   }
  }
  for(const stale of root.querySelectorAll('[data-astra-glass-clear="1"]')){
   if(!clearKeep.has(stale))stale.removeAttribute('data-astra-glass-clear');
  }
  markFooterWraps(root);
  const mp=host.closest('[data-app-shell-main-pane]');
  if(mp){
   if(mp.getAttribute('data-astra-has-stage')!=='1')mp.setAttribute('data-astra-has-stage','1');
   if(host.matches('.thread-scroll-container[data-mcp-app-scroll-host="true"]')){
    if(mp.getAttribute('data-astra-has-thread')!=='1')mp.setAttribute('data-astra-has-thread','1');
   }else{
    mp.removeAttribute('data-astra-has-thread');
   }
  }
  const surf=host.closest('main[data-app-shell-main-surface="default"]');
  if(surf&&surf.getAttribute('data-astra-surface-night')!=='1')surf.setAttribute('data-astra-surface-night','1');
  if(!wall.hasAttribute('data-ready'))wall.setAttribute('data-ready','');
  if(!host.classList.contains('astra-active'))host.classList.add('astra-active');
  if(host.getAttribute('data-astra-active')!=='1')host.setAttribute('data-astra-active','1');
  syncWallPause();
 }

 // Hot path (O(1), strict read-then-write, zero querySelectorAll / getComputedStyle / post-write offsetWidth read)
 function placeFast(host,detectMotion=false){
  const row=mounted.get(host);if(!row)return null;
  const {wall,root,sky,decor}=row;
  if(!wall.isConnected||!root.contains(host)||!isHostEligible(host)){
   pendingAttach=true;
   if(!isMotionActive())schedule();
   return null;
  }

  // Phase 1: Pure DOM reads (batched before any style write)
  const b=root.getBoundingClientRect();
  const a=row.coverRoot?b:host.getBoundingClientRect();
  if(!a.width||!a.height||!b.width||!b.height){
   pendingAttach=true;
   if(!isMotionActive())schedule();
   return null;
  }
  const rootOW=root.offsetWidth,rootOH=root.offsetHeight;
  const rootCL=root.clientLeft,rootCT=root.clientTop;
  const pane=row.window;
  const hasPane=!!(pane&&row.headSky&&row.headDecor&&pane.isConnected);
  const tr=row.title&&row.title.isConnected&&row.title.offsetHeight?row.title.getBoundingClientRect():null;
  const dest=hasPane?pane.getBoundingClientRect():null;
  const paneOW=hasPane?pane.offsetWidth:0;
  const paneOH=hasPane?pane.offsetHeight:0;
  const vw=window.innerWidth,vh=window.innerHeight;

  // Horizontal-only motion detection for Leg 3B (never inspects height/scrollHeight)
  if(detectMotion&&!dragResizing){
   if(row.prevTop!=null&&Math.abs(a.top-row.prevTop)>=20){
    pendingAttach=true;
    if(!isMotionActive())schedule();
   }
   if(row.prevW!=null){
    const dw=Math.abs(a.width-row.prevW),dl=Math.abs(a.left-row.prevL);
    if(dw>=2||dl>=2){
     row.hStreak=(row.hStreak||0)+1;
     if(row.hStreak>=2&&!paneAnimActive)startMotionTrack(true,480);
    }else{
     row.hStreak=0;
    }
   }
   row.prevW=a.width;row.prevL=a.left;row.prevTop=a.top;
  }else{
   row.prevW=a.width;row.prevL=a.left;row.prevTop=a.top;
  }

  // Compute all values from reads
  const rx=rootOW/b.width,ry=rootOH/b.height;
  const bgW=Math.max(vw,vh*AR),bgH=Math.max(vh,vw/AR);
  const bgLeft=(vw-bgW)/2,bgTop=(vh-bgH)/2;

  const decLeft=a.left;
  const decTop=tr?Math.min(a.top,tr.top):a.top;
  const decW=a.width;
  const decH=Math.max(a.height,a.bottom-decTop);

  const rightGap=Math.max(0,vw-a.right);
  const rightOpen=rightGap>120?Math.min(1,(rightGap-120)/260):0;
  const narrowFade=decW>=620?1:Math.max(.18,(decW-400)/220);
  const sideFade=decW>=660?1:Math.max(.08,(decW-440)/220);

  const wallMatchesRoot=
   Math.abs(a.left-b.left)<0.5&&
   Math.abs(a.top-b.top)<0.5&&
   Math.abs(a.width-b.width)<0.5&&
   Math.abs(a.height-b.height)<0.5&&
   rootCL===0&&rootCT===0;

  const wallStamp=wallMatchesRoot
   ?'inset0'
   :[
     ((a.left-b.left)*rx-rootCL).toFixed(2)+'px',
     ((a.top-b.top)*ry-rootCT).toFixed(2)+'px',
     (a.width*rx).toFixed(2)+'px',
     (a.height*ry).toFixed(2)+'px'
    ].join(',');

  const skyW=(bgW*rx).toFixed(1)+'px',skyH=(bgH*ry).toFixed(1)+'px';
  const skySize=skyW+','+skyH;
  const skyTx='translate3d('+(Math.round(((bgLeft-a.left)*rx)*5)/5).toFixed(1)+'px,'+(Math.round(((bgTop-a.top)*ry)*5)/5).toFixed(1)+'px,0)';

  const decTopPx=((decTop-a.top)*ry).toFixed(2)+'px';
  const rOpenStr=rightOpen.toFixed(2);
  const nFadeStr=narrowFade.toFixed(2);
  const sFadeStr=sideFade.toFixed(2);
  const decStamp=decTopPx+','+rOpenStr+','+nFadeStr+','+sFadeStr;

  // Phase 2: Pure DOM writes (zero reads after this line!)
  if(row.wallStamp!==wallStamp){
   row.wallStamp=wallStamp;
   if(wallMatchesRoot){
    wall.style.left='';wall.style.top='';wall.style.width='';wall.style.height='';
   }else{
    const parts=wallStamp.split(',');
    wall.style.left=parts[0];wall.style.top=parts[1];wall.style.width=parts[2];wall.style.height=parts[3];
   }
  }

  if(row.skySize!==skySize){
   row.skySize=skySize;
   sky.style.width=skyW;
   sky.style.height=skyH;
  }
  if(row.skyTx!==skyTx){
   row.skyTx=skyTx;
   sky.style.transform=skyTx;
  }

  if(row.decStamp!==decStamp){
   row.decStamp=decStamp;
   decor.style.setProperty('--astra-decor-top',decTopPx);
   decor.style.setProperty('--astra-right-open',rOpenStr);
   decor.style.setProperty('--astra-narrow-fade',nFadeStr);
   decor.style.setProperty('--astra-side-fade',sFadeStr);
  }

  if(hasPane&&dest&&dest.width&&dest.height&&paneOW&&paneOH){
   const sx=paneOW/dest.width,sy=paneOH/dest.height;
   const hSkyW=(bgW*sx).toFixed(1)+'px',hSkyH=(bgH*sy).toFixed(1)+'px';
   const hSkySize=hSkyW+','+hSkyH;
   if(row.headSkySize!==hSkySize){
    row.headSkySize=hSkySize;
    row.headSky.style.width=hSkyW;
    row.headSky.style.height=hSkyH;
   }
   const hSkyTx='translate3d('+(Math.round(((bgLeft-dest.left)*sx)*5)/5).toFixed(1)+'px,'+(Math.round(((bgTop-dest.top)*sy)*5)/5).toFixed(1)+'px,0)';
   const headAligned=Math.abs(decLeft-dest.left)<0.5&&Math.abs(decW-dest.width)<0.5;
   const hDecTopPx=((decTop-dest.top)*sy).toFixed(2)+'px';
   const hDecHPx=(decH*sy).toFixed(2)+'px';
   const hMode=headAligned?'css':'abs';
   const hDecW=headAligned?'':(decW*sx).toFixed(2)+'px';
   const hDecTx=headAligned?'':'translate3d('+((decLeft-dest.left)*sx).toFixed(2)+'px,0px,0)';
   const hStamp=hSkyTx+'|'+hMode+'|'+hDecTopPx+'|'+hDecHPx+'|'+hDecW+'|'+hDecTx+'|'+rOpenStr+','+nFadeStr+','+sFadeStr;
   if(row.headStamp!==hStamp){
    row.headStamp=hStamp;
    row.headSky.style.transform=hSkyTx;
    if(row.headInlineMode!==hMode){
     row.headInlineMode=hMode;
     if(headAligned){
      row.headDecor.style.width='';
      row.headDecor.style.transform='';
      row.headDecor.style.right='';
     }else{
      row.headDecor.style.right='auto';
     }
    }
    if(!headAligned){
     row.headDecor.style.width=hDecW;
     row.headDecor.style.transform=hDecTx;
    }
    row.headDecor.style.setProperty('--astra-head-dec-top',hDecTopPx);
    row.headDecor.style.setProperty('--astra-head-dec-h',hDecHPx);
    row.headDecor.style.setProperty('--astra-right-open',rOpenStr);
    row.headDecor.style.setProperty('--astra-narrow-fade',nFadeStr);
    row.headDecor.style.setProperty('--astra-side-fade',sFadeStr);
   }
  }

  return a;
 }

 function showToggleToast(text){
  if(!document.body)return;
  if(!toggleToast||!toggleToast.isConnected){
   const prevBusy=busy;busy=true;
   try{
    toggleToast=document.getElementById('astra-theme-toast');
    if(!toggleToast){
     toggleToast=document.createElement('div');
     toggleToast.id='astra-theme-toast';
     toggleToast.setAttribute('role','status');
     toggleToast.setAttribute('aria-live','polite');
     document.body.append(toggleToast);
    }
   }finally{busy=prevBusy}
  }
  toggleToast.textContent=text;
  if(toggleBtn&&toggleBtn.isConnected){
   const topPx=parseInt(toggleBtn.style.top,10);
   const rightPx=parseInt(toggleBtn.style.right,10);
   toggleToast.style.top=(Number.isFinite(topPx)?topPx+28:36)+'px';
   toggleToast.style.right=(Number.isFinite(rightPx)?rightPx:152)+'px';
  }
  toggleToast.setAttribute('data-show','1');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{
   toastTimer=0;
   toggleToast?.removeAttribute('data-show');
  },1600);
 }

 function updateToggleUI(){
  if(!toggleBtn||!toggleIcon||!toggleLabel)return;
  if(isLightTheme()){
   toggleBtn.dataset.state='light';
   toggleBtn.removeAttribute('data-still');
   toggleIcon.textContent='✧';
   toggleLabel.textContent='暮星(仅暗色)';
   toggleBtn.setAttribute('aria-pressed','false');
   toggleBtn.title='暮星皮肤仅在暗色模式下生效（请在设置中切换为暗色主题）';
   return;
  }
  if(themeEnabled){
   toggleBtn.dataset.state='on';
   if(stillMode)toggleBtn.setAttribute('data-still','1');
   else toggleBtn.removeAttribute('data-still');
   toggleIcon.textContent='✦';
   toggleLabel.textContent=stillMode?'暮星 · 静':'暮星';
   toggleBtn.setAttribute('aria-pressed','true');
   toggleBtn.title='左键：切换为原版 Codex；右键或 Shift+左键：'+(stillMode?'恢复星光动效':'暂停星光动效（静夜模式）');
  }else{
   toggleBtn.dataset.state='off';
   toggleBtn.removeAttribute('data-still');
   toggleIcon.textContent='✧';
   toggleLabel.textContent='原版';
   toggleBtn.setAttribute('aria-pressed','false');
   toggleBtn.title='左键：开启暮星皮肤';
  }
 }

 function isToggleAreaObstructed(bar,top,right,compact,vw){
  if(typeof document.elementsFromPoint!=='function')return false;
  const estW=compact?26:60;
  const left=vw-right-estW;
  const y=top+11;
  if(y<0||y>=(window.innerHeight||0))return false;
  const xs=[left+6,left+estW*0.5,vw-right-6];
  for(const rawX of xs){
   const x=Math.max(1,Math.min(vw-1,Math.round(rawX)));
   const stack=document.elementsFromPoint(x,y);
   let under=null;
   for(const el of stack){
    if(el===toggleBtn||toggleBtn?.contains(el))continue;
    if(el===toggleToast||toggleToast?.contains(el))continue;
    under=el;
    break;
   }
   if(!under)continue;
   if(bar){
    if(under===bar)continue;
    if(bar.contains(under)){
     if(under.closest('button,a,[role="button"],[role="menuitem"],input,select'))return true;
     continue;
    }
    if(under.contains(bar))continue;
    return true;
   }else{
    if(under.closest('button,a,[role="button"],[role="menuitem"],[role="dialog"],[aria-modal="true"],[data-radix-dialog-content]'))return true;
   }
  }
  return false;
 }

 function positionToggleButton(){
  if(!toggleBtn||!toggleBtn.isConnected)return;
  const bar=document.querySelector('[data-app-shell-frame][data-app-shell-application-menu-bar="true"] > .h-toolbar-sm');
  const shellFrame=bar||document.querySelector('[data-app-shell-frame]');
  if(bar!==menuBarEl){
   menuBarOb?.disconnect();menuBarOb=null;
   menuBarEl=bar||null;
   if(menuBarEl){
    menuBarOb=new ResizeObserver(()=>positionToggleButton());
    menuBarOb.observe(menuBarEl);
   }
  }
  const vw=window.innerWidth||0;
  let top=7,right=152,compact=false,hidden=false;
  if(!shellFrame){
   hidden=true;
  }else if(bar&&bar.offsetHeight>=20&&bar.offsetWidth>=120){
   const br=bar.getBoundingClientRect();
   const prRaw=parseFloat(getComputedStyle(bar).paddingRight);
   const pr=Number.isFinite(prRaw)&&prRaw>=40?prRaw:140;
   top=Math.max(2,Math.round(br.top+(br.height-22)/2));
   right=Math.max(12,Math.round(Math.max(0,vw-br.right)+pr+10));
   let menuRight=br.left;
   for(const ch of bar.children){
    if(ch.offsetWidth>0&&ch.offsetHeight>0){
     const cr=ch.getBoundingClientRect();
     if(cr.right>menuRight)menuRight=cr.right;
    }
   }
   const avail=(vw-right)-(menuRight+10);
   if(avail<28)hidden=true;
   else if(avail<92)compact=true;
  }else{
   const wco=navigator.windowControlsOverlay?.visible?navigator.windowControlsOverlay.getTitlebarAreaRect?.():null;
   if(wco&&wco.height>=20&&wco.width>0){
    top=Math.max(2,Math.round(wco.top+(wco.height-22)/2));
    right=Math.max(12,Math.round(Math.max(0,vw-(wco.x+wco.width))+10));
   }else{
    top=7;right=148;
    if(vw<420)compact=true;
   }
  }
  if(!hidden&&isToggleAreaObstructed(bar,top,right,compact,vw))hidden=true;
  const stamp=top+','+right+','+(compact?1:0)+','+(hidden?1:0);
  if(stamp!==togglePosStamp){
   togglePosStamp=stamp;
   toggleBtn.style.top=top+'px';
   toggleBtn.style.right=right+'px';
   if(compact)toggleBtn.setAttribute('data-compact','1');else toggleBtn.removeAttribute('data-compact');
   if(hidden)toggleBtn.setAttribute('data-hidden','1');else toggleBtn.removeAttribute('data-hidden');
   if(toggleToast){
    toggleToast.style.top=(top+28)+'px';
    toggleToast.style.right=right+'px';
   }
  }
 }

 function scheduleTogglePos(){
  if(togglePosRaf||document.hidden)return;
  togglePosRaf=requestAnimationFrame(()=>{togglePosRaf=0;positionToggleButton()});
 }

 function purgeAllSkinDom(){
  for(const h of [...mounted.keys()])cleanup(h);
  cleanupRightPane();
  cleanupLeftPane();
  cleanupSubPage();
  const prevBusy=busy;busy=true;
  try{
   for(const el of document.querySelectorAll('.astra-wall,.astra-window,.astra-pane-wall,.astra-rp-head-wall,.astra-left-wall,.astra-sub-wall'))el.remove();
   for(const el of document.querySelectorAll('.astra-title,.astra-has-window,.astra-relative,[data-astra-title="1"],[data-astra-has-window="1"],[data-astra-relative="1"]')){
    el.classList.remove('astra-title','astra-has-window','astra-relative');
    el.removeAttribute('data-astra-title');
    el.removeAttribute('data-astra-has-window');
    el.removeAttribute('data-astra-relative');
   }
   for(const el of document.querySelectorAll('.astra-holder,.astra-static-position,.astra-active,.astra-through,[data-astra-holder="1"],[data-astra-static-pos="1"],[data-astra-active="1"]')){
    el.classList.remove('astra-holder','astra-static-position','astra-active','astra-through');
    el.removeAttribute('data-astra-holder');
    el.removeAttribute('data-astra-static-pos');
    el.removeAttribute('data-astra-active');
   }
   for(const el of document.querySelectorAll('[data-astra-glass-clear="1"]'))el.removeAttribute('data-astra-glass-clear');
   for(const el of document.querySelectorAll('[data-astra-popper-clear="1"]'))el.removeAttribute('data-astra-popper-clear');
   for(const el of document.querySelectorAll('[data-astra-pop-body="1"]'))el.removeAttribute('data-astra-pop-body');
   for(const el of document.querySelectorAll('[data-astra-modal-clear="1"]'))el.removeAttribute('data-astra-modal-clear');
   for(const el of document.querySelectorAll('[data-astra-modal-body="1"]'))el.removeAttribute('data-astra-modal-body');
   for(const el of document.querySelectorAll('[data-astra-float-composer="1"]'))el.removeAttribute('data-astra-float-composer');
   for(const el of document.querySelectorAll('[data-astra-composer-banner="1"]'))el.removeAttribute('data-astra-composer-banner');
   for(const el of document.querySelectorAll('[data-astra-float-glass-clear="1"]'))el.removeAttribute('data-astra-float-glass-clear');
   for(const el of document.querySelectorAll('[data-astra-rp-clip="1"]'))el.removeAttribute('data-astra-rp-clip');
   for(const el of document.querySelectorAll('[data-astra-rp-glass="1"]'))el.removeAttribute('data-astra-rp-glass');
   for(const el of document.querySelectorAll('[data-astra-rp-head="1"]'))el.removeAttribute('data-astra-rp-head');
   for(const el of document.querySelectorAll('[data-astra-lp-clip="1"]'))el.removeAttribute('data-astra-lp-clip');
   for(const el of document.querySelectorAll('[data-astra-lp-aside="1"]'))el.removeAttribute('data-astra-lp-aside');
   for(const el of document.querySelectorAll('[data-astra-sub-host="1"]'))el.removeAttribute('data-astra-sub-host');
   for(const el of document.querySelectorAll('[data-astra-has-stage="1"]'))el.removeAttribute('data-astra-has-stage');
   for(const el of document.querySelectorAll('[data-astra-has-thread="1"]'))el.removeAttribute('data-astra-has-thread');
   for(const el of document.querySelectorAll('[data-astra-surface-night="1"]'))el.removeAttribute('data-astra-surface-night');
   for(const el of document.querySelectorAll('[data-astra-footer-wrap="1"]'))el.removeAttribute('data-astra-footer-wrap');
   for(const el of document.querySelectorAll('[data-astra-sb-scrolling="1"]'))el.removeAttribute('data-astra-sb-scrolling');
  }finally{busy=prevBusy}
 }

 function toggleStillMode(announce=true){
  if(isLightTheme()){
   if(announce)showToggleToast('✧ 暮星皮肤仅在暗色模式下生效');
   return;
  }
  if(!themeEnabled){
   if(announce)showToggleToast('✧ 请先左键开启暮星皮肤');
   return;
  }
  stillMode=!stillMode;
  writeBoolFlag(STILL_KEY,stillMode);
  if(stillMode)document.documentElement.setAttribute('data-astra-still','1');
  else document.documentElement.removeAttribute('data-astra-still');
  updateToggleUI();
  if(announce)showToggleToast(stillMode?'✦ 静夜模式：已暂停星光与摆件微动':'✦ 动态模式：已恢复星光动效');
 }

 function setThemeEnabled(on,announce=true){
  const next=!!on;
  themeEnabled=next;
  writeBoolFlag(ENABLE_KEY,next);
  if(!next){
   document.documentElement.setAttribute('data-astra-off','1');
   syncThemeStylesheet(false);
   syncObservers();
   clearTimeout(moveTimer);moveTimer=0;
   dragResizing=false;
   motionToken++;
   endPaneAnim(false);
   clearSbScrolling();
   clearMainScrolling();
   clearTimeout(bmpDebounce);bmpDebounce=0;
   bmpBakeToken++;
   if(raf){cancelAnimationFrame(raf);raf=0}
   if(fastRaf){cancelAnimationFrame(fastRaf);fastRaf=0}
   pendingAttach=false;
   document.documentElement.removeAttribute('data-astra-moving');
   document.documentElement.removeAttribute('data-astra-bmp-sky');
   document.documentElement.dataset.astraBmpState='off';
   purgeAllSkinDom();
   updateToggleUI();
   positionToggleButton();
   if(announce)showToggleToast('✧ 已切换为原版 Codex（零样式残留）');
   return;
  }
  document.documentElement.removeAttribute('data-astra-off');
  syncThemeStylesheet(true);
  syncObservers();
  updateToggleUI();
  if(!isLightTheme()){
   attach(true);
   requestAnimationFrame(()=>{if(themeEnabled&&!document.hidden)attach(true)});
   if(bmpUrls.has('--astra-bmp-sky')){
    document.documentElement.setAttribute('data-astra-bmp-sky','1');
   }
   if(bmpUrls.size<bmpSpecs.length||bmpLastKey!==currentBmpEnvKey()){
    scheduleBitmapRebake(80);
   }else{
    document.documentElement.dataset.astraBmpState=bmpUrls.size+'/'+bmpSpecs.length;
   }
  }
  positionToggleButton();
  if(announce)showToggleToast(stillMode?'✦ 已开启暮星皮肤（静夜模式）':'✦ 已开启暮星皮肤');
 }

 function ensureToggleButton(){
  if(!document.body)return;
  if(toggleBtn&&toggleBtn.isConnected)return;
  const prevBusy=busy;busy=true;
  try{
   const existing=document.getElementById('astra-theme-toggle');
   if(existing)existing.remove();
   const btn=document.createElement('button');
   btn.id='astra-theme-toggle';
   btn.type='button';
   const icon=document.createElement('span');
   icon.className='astra-toggle-icon';
   icon.setAttribute('aria-hidden','true');
   const label=document.createElement('span');
   label.className='astra-toggle-label';
   btn.append(icon,label);
   btn.addEventListener('click',e=>{
    e.stopPropagation();
    if(isLightTheme()){
     showToggleToast('✧ 暮星皮肤仅在暗色模式下生效');
     return;
    }
    if(e.shiftKey){
     e.preventDefault();
     toggleStillMode(true);
     return;
    }
    setThemeEnabled(!themeEnabled,true);
   });
   btn.addEventListener('dblclick',e=>{e.stopPropagation()});
   btn.addEventListener('contextmenu',e=>{
    e.preventDefault();
    e.stopPropagation();
    toggleStillMode(true);
   });
   document.body.append(btn);
   toggleBtn=btn;toggleIcon=icon;toggleLabel=label;togglePosStamp='';
  }finally{busy=prevBusy}
  updateToggleUI();
  positionToggleButton();
 }

 function attach(force=false){
  if(!themeEnabled||document.hidden||busy)return;
  if(!force&&isMotionActive()){pendingAttach=true;return}
  const titles=new Set(),activeWalls=new Set(),activePanes=new Set();
  let mainHost=null,mainFound=null,mainArea=0;
  for(const host of document.querySelectorAll(selector)){
   if(!isHostEligible(host))continue;
   const found=findRoot(host);
   if(!found)continue;
   const area=host.offsetWidth*host.offsetHeight;
   if(area>mainArea){mainHost=host;mainFound=found;mainArea=area}
  }
  for(const h of [...mounted.keys()])if(h!==mainHost)cleanup(h);
  if(mainHost){
   const host=mainHost;
   const {root,path,coverRoot}=mainFound;
   const a=coverRoot?root.getBoundingClientRect():host.getBoundingClientRect();
   const title=findTitle(a);
   if(title)titles.add(title);

   let needMount=true;
   if(mounted.has(host)){
    const row=mounted.get(host);
    if(row.root===root&&row.coverRoot===coverRoot&&row.wall.isConnected){
     needMount=false;
     busy=true;
     try{
      row.path.forEach(p=>{if(!path.includes(p))p.classList.remove('astra-through')});
      row.path=path;
      path.forEach(p=>p.classList.add('astra-through'));
      if(row.title!==title){
       detachTitle(host,row);
       row.title=title;
       const built=makePane(title,row.sky,row.decor);
       if(built){row.window=built.pane;row.headSky=built.headSky;row.headDecor=built.headDecor}
       if(title)row.ob.observe(title);
      }
      syncHostDomState(host,row);
     }finally{busy=false}
     placeFast(host,false);
     if(mounted.has(host)){
      activeWalls.add(row.wall);
      if(row.window)activePanes.add(row.window);
     }
    }else{
     cleanup(host);
    }
   }

   if(needMount){
    for(const orphan of root.querySelectorAll(':scope > .astra-wall'))orphan.remove();
    busy=true;
    let row;
    try{
     path.forEach(p=>p.classList.add('astra-through'));
     root.classList.add('astra-holder');
     if(getComputedStyle(root).position==='static')root.classList.add('astra-static-position');
     const {wall,sky,decor}=buildWall();
     const built=makePane(title,sky,decor);
     root.append(wall);
     const ob=new ResizeObserver(()=>{
      placeFast(host,true);
     });
     row={
      root,path,coverRoot,ob,wall,sky,decor,title,
      window:built?.pane||null,headSky:built?.headSky||null,headDecor:built?.headDecor||null,
      wallStamp:'',skySize:'',skyTx:'',decStamp:'',headSkySize:'',headStamp:'',headInlineMode:'',
      prevW:null,prevL:null,hStreak:0
     };
     mounted.set(host,row);
     if(title)ob.observe(title);
     ob.observe(host);ob.observe(root);
     syncHostDomState(host,row);
    }finally{busy=false}
    placeFast(host,false);
    if(mounted.has(host)){
     activeWalls.add(row.wall);
     if(row.window)activePanes.add(row.window);
    }
    if(!isLightTheme()&&!bmpUrls.has('--astra-bmp-sky')&&!bmpBaking&&!bmpDebounce&&bmpBakeToken>0)scheduleBitmapRebake(80);
   }
  }
  busy=true;
  try{
   for(const w of document.querySelectorAll('.astra-wall'))if(!activeWalls.has(w))w.remove();
   for(const p of document.querySelectorAll('.astra-window'))if(!activePanes.has(p))p.remove();
   for(const el of document.querySelectorAll('.astra-title,[data-astra-title="1"]')){
    if(!titles.has(el)){
     el.classList.remove('astra-title','astra-has-window','astra-relative');
     el.removeAttribute('data-astra-title');
     el.removeAttribute('data-astra-has-window');
     el.removeAttribute('data-astra-relative');
    }
   }
   for(const el of titles)if(!el.parentElement?.closest('.astra-title,[data-astra-title="1"]')){
    el.classList.add('astra-title');
    el.setAttribute('data-astra-title','1');
   }
  }finally{busy=false}
  syncRightPane();
  syncLeftPane();
  syncSubPage(!!mainHost);
  busy=true;
  try{
   for(const pw of document.querySelectorAll('.astra-pane-wall'))if(!rightPane||pw!==rightPane.wall)pw.remove();
   for(const hw of document.querySelectorAll('.astra-rp-head-wall'))if(!rightPane||hw!==rightPane.headWall)hw.remove();
   for(const el of document.querySelectorAll('[data-astra-rp-clip="1"]'))if(!rightPane||el!==rightPane.clip)el.removeAttribute('data-astra-rp-clip');
   for(const el of document.querySelectorAll('[data-astra-rp-glass="1"]'))if(!rightPane||el!==rightPane.glass)el.removeAttribute('data-astra-rp-glass');
   for(const el of document.querySelectorAll('[data-astra-rp-head="1"]'))if(!rightPane||el!==rightPane.head)el.removeAttribute('data-astra-rp-head');
   for(const lw of document.querySelectorAll('.astra-left-wall'))if(!leftPane||lw!==leftPane.wall)lw.remove();
   for(const el of document.querySelectorAll('[data-astra-lp-clip="1"]'))if(!leftPane||el!==leftPane.clip)el.removeAttribute('data-astra-lp-clip');
   for(const el of document.querySelectorAll('[data-astra-lp-aside="1"]'))if(!leftPane||el!==leftPane.aside)el.removeAttribute('data-astra-lp-aside');
   for(const sw of document.querySelectorAll('.astra-sub-wall'))if(!subPage||sw!==subPage.wall)sw.remove();
   for(const el of document.querySelectorAll('[data-astra-sub-host="1"]'))if(!subPage||el!==subPage.host)el.removeAttribute('data-astra-sub-host');
   if(!mainHost){
    for(const el of document.querySelectorAll('[data-astra-has-stage="1"]'))el.removeAttribute('data-astra-has-stage');
    for(const el of document.querySelectorAll('[data-astra-has-thread="1"]'))el.removeAttribute('data-astra-has-thread');
   }
   if(!mainHost&&!subPage){
    for(const el of document.querySelectorAll('[data-astra-surface-night="1"]'))el.removeAttribute('data-astra-surface-night');
   }
  }finally{busy=false}
  sanitizePopovers();
  positionToggleButton();
 }

 function schedule(){
  if(raf||document.hidden)return;
  raf=requestAnimationFrame(()=>{raf=0;attach()});
 }

 function scheduleFastSync(){
  if(fastRaf||document.hidden)return;
  fastRaf=requestAnimationFrame(()=>{
   fastRaf=0;
   for(const h of [...mounted.keys()])placeFast(h,false);
   if(rightPane)placeRightPaneFast(false);
   if(leftPane)placeLeftPaneFast(false);
   if(subPage)placeSubPageFast();
  });
 }

 const layoutAttrs=new Set(['data-app-shell-sidebar-open','data-app-shell-workspace-layout','data-app-shell-trailing-sidebar-visible','data-app-shell-right-panel-full-width','data-pane-header-placement','inert','aria-hidden']);
 const popperAttrs=new Set(['data-entering','data-exiting','data-exiting-active','data-state','hidden']);
 const scrollNoiseSel='[data-turn-key],[data-message-id],[data-user-message-bubble],.messages-scroll,.threadScroller-deqDIC,[data-codex-terminal],.ProseMirror,[contenteditable="true"]';
 function isScrollNoiseTarget(t){
  if(!(t instanceof Element))return false;
  if(t.closest(scrollNoiseSel))return true;
  const sc=t.closest('.thread-scroll-container');
  if(sc&&mounted.has(sc)&&!t.closest('[data-composer-surface-variant],[data-thread-scroll-footer],[data-composer-body]'))return true;
  return false;
 }
 const mo=new MutationObserver(records=>{
  if(busy||document.hidden||!themeEnabled)return;
  let track=false,hit=false,popHit=false,themeHit=false,pageSwap=false;
  for(const rec of records){
   const t=rec.target;
   if(t instanceof Element&&t.closest('.astra-wall,.astra-window,.astra-pane-wall,.astra-rp-head-wall,.astra-left-wall,.astra-sub-wall,.astra-meter,#astra-theme-toggle,#astra-theme-toast'))continue;
   if(rec.type==='childList'){
    if(isScrollNoiseTarget(t))continue;
    let onlyOwn=rec.addedNodes.length+rec.removedNodes.length>0;
    if(onlyOwn){
     for(const n of rec.addedNodes){
      if(!(n instanceof Element&&n.matches('.astra-wall,.astra-window,.astra-pane-wall,.astra-rp-head-wall,.astra-left-wall,.astra-sub-wall,.astra-meter,#astra-theme-toggle,#astra-theme-toast'))){onlyOwn=false;break}
     }
    }
    if(onlyOwn){
     for(const n of rec.removedNodes){
      if(!(n instanceof Element&&n.matches('.astra-wall,.astra-window,.astra-pane-wall,.astra-rp-head-wall,.astra-left-wall,.astra-sub-wall,.astra-meter,#astra-theme-toggle,#astra-theme-toast'))){onlyOwn=false;break}
     }
    }
    if(onlyOwn)continue;
    if(!popHit){
     for(const n of rec.addedNodes){
      if(n instanceof Element&&(n.matches(popoverSelector)||n.matches(popperContentSelector)||n.matches(modalSelector)||n.matches(bannerSelector)||n.closest('[data-radix-popper-content-wrapper]')||n.querySelector(popoverSelector)||n.querySelector(popperContentSelector)||n.querySelector(modalSelector)||n.querySelector(bannerSelector))){popHit=true;break}
     }
    }
    if(!popHit){
     if(t instanceof Element&&t.closest('[data-radix-popper-content-wrapper],[data-astra-popper-clear="1"],[data-astra-modal-clear="1"],[data-astra-float-glass-clear="1"]')){
      popHit=true;
     }else{
      for(const n of rec.removedNodes){
       if(n instanceof Element&&(n.matches(popoverSelector)||n.matches(popperContentSelector)||n.matches(modalSelector)||n.matches(bannerSelector)||n.querySelector(popoverSelector)||n.querySelector(popperContentSelector)||n.querySelector(modalSelector)||n.querySelector(bannerSelector))){popHit=true;break}
      }
     }
    }
   }else if(rec.type==='attributes'){
    if(rec.attributeName==='data-theme'){themeHit=true}
    if(rec.attributeName==='data-app-shell-active-page'){pageSwap=true}
    if(popperAttrs.has(rec.attributeName)){
     if(t instanceof Element&&(t.matches(popoverSelector)||t.matches(popperContentSelector)||t.matches(modalSelector)||t.querySelector(popoverSelector)||t.querySelector(popperContentSelector)||t.querySelector(modalSelector)||t.closest(popoverSelector)||t.closest(modalSelector))){popHit=true;continue}
    }
    if(layoutAttrs.has(rec.attributeName)){
     if(rec.attributeName==='inert'||rec.attributeName==='aria-hidden'){
      if(t instanceof Element&&t.matches('[data-app-shell-main-titlebar]')){pageSwap=true;continue}
      if(!(t instanceof Element&&t.matches('aside[data-app-shell-focus-area="right-panel"],aside.app-shell-left-panel')))continue;
     }
     if(rec.attributeName==='data-app-shell-workspace-layout')pageSwap=true;
     track=true;
    }
   }
   hit=true;
  }
  if(!hit&&!popHit&&!themeHit&&!pageSwap&&!track)return;
  if(!pageSwap&&mounted.size){
   for(const h of mounted.keys()){
    if(!isHostEligible(h)){pageSwap=true;break}
   }
  }
  if(popHit){sanitizePopovers();scheduleTogglePos()}
  if(themeHit)handleThemeChange();
  if(hit||pageSwap)scheduleTogglePos();
  if(pageSwap){
   attach(true);
   let needTitleRecheck=false;
   for(const [h,r] of mounted){
    if(!r.title||!r.title.isConnected||r.title.offsetWidth<h.offsetWidth*.69){needTitleRecheck=true;break}
   }
   if(needTitleRecheck){
    requestAnimationFrame(()=>{if(themeEnabled&&!document.hidden)attach(true)});
   }
   if(track){
    if(!rightPane)syncRightPane();
    if(!leftPane)syncLeftPane();
    startMotionTrack(true,480);
   }
  }else if(track){
   pendingAttach=true;
   if(!rightPane)syncRightPane();
   if(!leftPane)syncLeftPane();
   startMotionTrack(true,480);
  }else if(hit){
   if(isMotionActive())pendingAttach=true;
   else schedule();
  }
 });
 const offMo=new MutationObserver(()=>{
  if(busy||themeEnabled)return;
  if(!toggleBtn||!toggleBtn.isConnected){ensureToggleButton();positionToggleButton()}
  else scheduleTogglePos();
 });
 function syncObservers(){
  mo.disconnect();
  offMo.disconnect();
  if(!document.body)return;
  if(themeEnabled){
   mo.observe(document.body,{
    childList:true,subtree:true,attributes:true,
    attributeFilter:['data-app-shell-sidebar-open','data-app-shell-workspace-layout','data-app-shell-trailing-sidebar-visible','data-app-shell-right-panel-full-width','data-pane-header-placement','data-app-shell-active-page','data-theme','hidden','inert','aria-hidden','data-entering','data-exiting','data-exiting-active','data-state']
   });
  }else{
   offMo.observe(document.body,{childList:true,subtree:false});
  }
 }
 syncObservers();
 const themeMo=new MutationObserver(handleThemeChange);
 themeMo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

 document.addEventListener('wheel',onScrollActivity,{capture:true,passive:true});
 document.addEventListener('scroll',onScrollActivity,{capture:true,passive:true});
 document.addEventListener('pointerdown',e=>{
  if(!themeEnabled||e.button!==0)return;
  if(!isResizeHandleTarget(e.target))return;
  dragResizing=true;
  setMovingAttr(true);
  syncWallPause();
 },{capture:true,passive:true});
 window.addEventListener('pointermove',e=>{
  if(dragResizing&&e.buttons===0)endDragResize();
 },{capture:true,passive:true});
 window.addEventListener('pointerup',endDragResize,{capture:true,passive:true});
 window.addEventListener('pointercancel',endDragResize,{capture:true,passive:true});
 window.addEventListener('focus',()=>{
  winFocused=true;
  syncWallPause();
 },{passive:true});
 window.addEventListener('blur',()=>{
  winFocused=false;
  endDragResize();
  endPaneAnim(true);
  clearSbScrolling();
  clearMainScrolling();
  syncWallPause();
 },{passive:true});
 window.addEventListener('resize',()=>{
  positionToggleButton();
  if(!themeEnabled)return;
  const vw=window.innerWidth,vh=window.innerHeight;
  if(Math.abs(vw-lastVw)>=2||Math.abs(vh-lastVh)>=2){
   lastVw=vw;lastVh=vh;
   markWindowResizing();
   scheduleBitmapRebake(400);
  }
  scheduleFastSync();
  startMotionTrack(false,260);
 },{passive:true});
 document.addEventListener('transitionend',e=>{
  if(!themeEnabled)return;
  const t=e.target instanceof Element?e.target:null;
  if(t&&isScrollNoiseTarget(t))return;
  if(isMotionActive())pendingAttach=true;
  else schedule();
 },{passive:true});
 const onOverlayToggleTrigger=()=>{
  scheduleTogglePos();
  if(themeEnabled&&!document.hidden)schedule();
  setTimeout(()=>{
   scheduleTogglePos();
   if(themeEnabled&&!document.hidden)sanitizePopovers();
  },120);
 };
 document.addEventListener('click',onOverlayToggleTrigger,{capture:true,passive:true});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape')onOverlayToggleTrigger();
 },{capture:true,passive:true});
 ensureToggleButton();
 positionToggleButton();
 syncThemeStylesheet(themeEnabled);
 if(themeEnabled)attach();
 watchDprChanges();
 requestAnimationFrame(()=>{
  positionToggleButton();
  if(themeEnabled&&!isLightTheme())bakeArtBitmaps();
 });
 window[key]=setInterval(()=>{
  if(!toggleBtn||!toggleBtn.isConnected){ensureToggleButton();positionToggleButton()}
  else if(!document.hidden)positionToggleButton();
  if(!themeEnabled||document.hidden||!winFocused||isMotionActive())return;
  attach();
 },2500);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   clearTimeout(moveTimer);moveTimer=0;
   dragResizing=false;
   motionToken++;
   endPaneAnim(false);
   clearSbScrolling();
   clearMainScrolling();
   document.documentElement.removeAttribute('data-astra-moving');
   syncWallPause();
  }else{
   winFocused=typeof document.hasFocus==='function'?document.hasFocus():true;
   ensureToggleButton();
   positionToggleButton();
   if(themeEnabled)attach();
   syncWallPause();
  }
 });
})()
