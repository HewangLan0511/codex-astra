(()=>{
 const key=Symbol.for('astra.muse.v7');
 if(window[key])return;
 const selector='[data-app-shell-main-pane] .thread-scroll-container[data-mcp-app-scroll-host="true"],[data-app-shell-main-pane] [role="main"][class*="[container-name:home-main-content]"],[data-app-shell-main-pane] main.thread-pane:has(.messaging-root:not(.dot-call-transcript-panel):not([data-floating]) .messages-scroll[data-role="messages-scroll"])';
 const hostExcludeSel='[data-app-shell-focus-area="right-panel"],[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]';
 const titlePrimarySel='[data-app-shell-main-titlebar] [data-app-shell-header-toolbar],[data-app-shell-main-pane] [data-pane-header-placement],[data-app-shell-main-pane] [data-app-shell-header-toolbar],[data-app-shell-main-titlebar]';
 const titleFallbackSel='[data-pane-header-placement],[data-app-shell-header-toolbar]';
 const resizeHandleSel='.overlay-rWTixT,.group\\/panel-resizer,[role="separator"][aria-orientation="vertical"],[data-resize-handle],[aria-label*="Resize" i]';
 const AR=2532/1720;

 const mounted=new Map();
 let busy=false,raf=0,fastRaf=0,moveTimer=0,dragResizing=false;
 let paneAnimActive=false,paneAnimTimer=0,pendingAttach=false,motionToken=0;
 let lastVw=window.innerWidth,lastVh=window.innerHeight;
 const reducedMotionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)')||null;

 const bmpSpecs=[
  {src:null,fromEl:'.astra-sky',bmp:'--astra-bmp-sky',attr:'data-astra-bmp-sky',minBytes:16384,kind:'sky',defW:2532,defH:1720},
  {src:'--astra-src-girl',bmp:'--astra-bmp-girl',kind:'hero',defW:922,defH:1105},
  {src:'--astra-src-hero-halo',bmp:'--astra-bmp-hero-halo',kind:'hero',defW:952,defH:1380},
  {src:'--astra-src-lamp',bmp:'--astra-bmp-lamp',kind:'prop',defW:360,defH:520},
  {src:'--astra-src-moon-sway',bmp:'--astra-bmp-moon-sway',kind:'prop',defW:310,defH:680},
  {src:'--astra-src-moon-ring',bmp:'--astra-bmp-moon-ring',kind:'prop',defW:310,defH:680},
  {src:'--astra-src-glass',bmp:'--astra-bmp-glass',kind:'prop',defW:448,defH:448},
  {src:'--astra-src-cup',bmp:'--astra-bmp-cup',kind:'prop',defW:460,defH:500}
 ];
 const bmpUrls=new Map();
 let bmpBakeToken=0,bmpDebounce=0,bmpDprMq=null,bmpDprListener=null,bmpLastKey='',skySrcUri='',bmpBaking=false;

 const starPoints=[[702,262],[403,496],[295,637],[542,281],[667,66],[1190,286],[659,815],[1719,815],[1190,1344],[1519,1545],[1834,328],[1998,713],[1874,771],[396,1450],[710,1619],[265,1117],[909,160],[1683,142],[1585,219],[2430,270],[1190,49],[845,606]];
 const starStream=[[181,1145],[265,1182],[345,1234],[421,1270],[492,1319],[563,1375],[650,1451],[730,1523],[1742,403],[1805,361],[1870,312],[1939,281],[2005,266],[2100,245],[2229,231],[2310,199],[2405,157]];
 const starIce=[[460,1175],[463,1190],[578,965],[399,733],[942,296],[730,387],[1150,229],[1480,523],[1639,1035],[2125,352],[2381,465],[2075,536],[1870,312],[1830,380],[1750,435],[1655,722],[1754,942],[1810,933],[1932,993],[1591,238],[2152,1260],[1513,1305],[582,1369],[315,1125],[192,1024],[1025,439],[252,711],[1401,1542],[370,244],[707,185],[449,569],[506,125],[1350,108],[1450,246],[1560,348],[1997,336],[2242,264],[2350,152],[2450,315],[2021,592],[1880,834],[1782,1250],[1630,1361],[1311,1490],[865,1580],[502,1352],[337,1190],[140,1040],[728,878],[940,578],[1292,567],[1574,911]];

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

 function readSkySourceUri(sel='.astra-sky'){
  if(skySrcUri)return skySrcUri;
  const hadAttr=document.documentElement.getAttribute('data-astra-bmp-sky')==='1';
  if(hadAttr)document.documentElement.removeAttribute('data-astra-bmp-sky');
  let uri='';
  try{
   const existing=document.querySelector(sel);
   if(existing&&existing.isConnected){
    uri=extractDataUri(getComputedStyle(existing).backgroundImage);
   }
   if(!uri){
    const parent=document.body||document.documentElement;
    if(parent){
     const probe=document.createElement('div');
     probe.className='astra-sky';
     probe.style.cssText='position:fixed;left:-9999px;top:0;width:0;height:0;visibility:hidden;pointer-events:none';
     const prevBusy=busy;
     busy=true;
     try{
      parent.append(probe);
      uri=extractDataUri(getComputedStyle(probe).backgroundImage);
     }finally{
      probe.remove();
      busy=prevBusy;
     }
    }
   }
  }finally{
   if(hadAttr&&!isLightTheme()&&bmpUrls.has('--astra-bmp-sky')){
    document.documentElement.setAttribute('data-astra-bmp-sky','1');
   }
  }
  if(uri)skySrcUri=uri;
  return uri;
 }

 async function bakeSingleArt(spec,rootCs,tok){
  const uri=spec.fromEl?readSkySourceUri(spec.fromEl):extractDataUri(rootCs.getPropertyValue(spec.src));
  if(!uri)return false;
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
  if(tok!==bmpBakeToken||isLightTheme())return false;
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
  if(!blob||(spec.minBytes&&blob.size<spec.minBytes)||tok!==bmpBakeToken||isLightTheme())return false;
  let newUrl='';
  try{newUrl=URL.createObjectURL(blob)}catch{return false}
  if(tok!==bmpBakeToken||isLightTheme()){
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
  return true;
 }

 async function bakeArtBitmaps(){
  if(isLightTheme()){
   document.documentElement.removeAttribute('data-astra-bmp-sky');
   document.documentElement.dataset.astraBmpState='light';
   return;
  }
  const tok=++bmpBakeToken;
  bmpBaking=true;
  const envKey=currentBmpEnvKey();
  const rootCs=getComputedStyle(document.documentElement);
  let okCount=0;
  document.documentElement.dataset.astraBmpState='0/'+bmpSpecs.length;
  try{
   for(const spec of bmpSpecs){
    if(tok!==bmpBakeToken||isLightTheme())return;
    const ok=await bakeSingleArt(spec,rootCs,tok);
    if(ok){
     okCount++;
     if(tok===bmpBakeToken&&!isLightTheme()){
      document.documentElement.dataset.astraBmpState=okCount+'/'+bmpSpecs.length;
     }
    }
   }
   if(tok===bmpBakeToken&&!isLightTheme()){
    bmpLastKey=envKey;
    document.documentElement.dataset.astraBmpState=okCount+'/'+bmpSpecs.length;
   }
  }finally{
   if(tok===bmpBakeToken)bmpBaking=false;
  }
 }

 function scheduleBitmapRebake(delay=400){
  clearTimeout(bmpDebounce);
  bmpDebounce=setTimeout(()=>{
   bmpDebounce=0;
   if(!document.hidden&&!isLightTheme())bakeArtBitmaps();
  },delay);
 }

 function handleThemeChange(){
  if(isLightTheme()){
   bmpBakeToken++;
   clearTimeout(bmpDebounce);bmpDebounce=0;
   document.documentElement.removeAttribute('data-astra-bmp-sky');
   document.documentElement.dataset.astraBmpState='light';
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
  clearTimeout(moveTimer);
  moveTimer=setTimeout(()=>{
   moveTimer=0;
   setMovingAttr(false);
   flushPendingAttach();
  },160);
 }

 function isMotionActive(){
  return dragResizing||paneAnimActive||!!moveTimer;
 }

 function flushPendingAttach(){
  if(pendingAttach&&!isMotionActive()&&!document.hidden){
   pendingAttach=false;
   schedule();
  }
 }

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
     if(!document.hidden&&!dragResizing&&!moveTimer)attach(true);
     else pendingAttach=true;
    },480);
   }
  }
  const tok=++motionToken;
  const deadline=performance.now()+Math.min(maxMs,480);
  let stable=0,prev='',frame=0;
  function step(){
   if(tok!==motionToken||document.hidden)return;
   frame++;
   let sig='';
   for(const h of [...mounted.keys()]){
    const r=placeFast(h,false);
    if(r)sig+=Math.round(r.left*2)+','+Math.round(r.top*2)+','+Math.round(r.width*2)+';';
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
  flushPendingAttach();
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
   }
   row.path.forEach(p=>p.classList.remove('astra-through'));
   row.ob.disconnect();
   mounted.delete(host);
  }finally{busy=false}
 }

 function isHostEligible(host){
  return !!(host&&host.isConnected&&host.offsetWidth&&host.offsetHeight&&host.closest('[data-app-shell-main-pane]')&&!host.closest(hostExcludeSel));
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
  if(!wall.hasAttribute('data-ready'))wall.setAttribute('data-ready','');
  if(!host.classList.contains('astra-active'))host.classList.add('astra-active');
  if(host.getAttribute('data-astra-active')!=='1')host.setAttribute('data-astra-active','1');
 }

 function placeFast(host,detectMotion=false){
  const row=mounted.get(host);if(!row)return null;
  const {wall,root,sky,decor}=row;
  if(!wall.isConnected||!root.contains(host)||!isHostEligible(host)){
   pendingAttach=true;
   if(!isMotionActive())schedule();
   return null;
  }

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

 function attach(force=false){
  if(document.hidden||busy)return;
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
      prevW:null,prevL:null,prevTop:null,hStreak:0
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
  });
 }

 const layoutAttrs=new Set(['data-app-shell-sidebar-open','data-app-shell-workspace-layout','data-app-shell-trailing-sidebar-visible','data-app-shell-right-panel-full-width','data-pane-header-placement','inert','aria-hidden']);
 const mo=new MutationObserver(records=>{
  if(busy||document.hidden)return;
  let track=false,hit=false,themeHit=false,pageSwap=false;
  for(const rec of records){
   const t=rec.target;
   if(t instanceof Element&&t.closest('.astra-wall,.astra-window,.astra-meter'))continue;
   if(rec.type==='childList'){
    let onlyOwn=rec.addedNodes.length+rec.removedNodes.length>0;
    if(onlyOwn){
     for(const n of rec.addedNodes){
      if(!(n instanceof Element&&n.matches('.astra-wall,.astra-window,.astra-meter'))){onlyOwn=false;break}
     }
    }
    if(onlyOwn){
     for(const n of rec.removedNodes){
      if(!(n instanceof Element&&n.matches('.astra-wall,.astra-window,.astra-meter'))){onlyOwn=false;break}
     }
    }
    if(onlyOwn)continue;
   }else if(rec.type==='attributes'){
    if(rec.attributeName==='data-theme'){themeHit=true}
    if(rec.attributeName==='data-app-shell-active-page'){pageSwap=true}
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
  if(!pageSwap&&mounted.size){
   for(const h of mounted.keys()){
    if(!isHostEligible(h)){pageSwap=true;break}
   }
  }
  if(themeHit)handleThemeChange();
  if(pageSwap){
   attach(true);
   let needTitleRecheck=false;
   for(const [h,r] of mounted){
    if(!r.title||!r.title.isConnected||r.title.offsetWidth<h.offsetWidth*.69){needTitleRecheck=true;break}
   }
   if(needTitleRecheck){
    requestAnimationFrame(()=>{if(!document.hidden)attach(true)});
   }
   if(track)startMotionTrack(true,480);
  }else if(track){
   pendingAttach=true;
   startMotionTrack(true,480);
  }else if(hit){
   if(isMotionActive())pendingAttach=true;
   else schedule();
  }
 });
 if(document.body){
  mo.observe(document.body,{
   childList:true,subtree:true,attributes:true,
   attributeFilter:['data-app-shell-sidebar-open','data-app-shell-workspace-layout','data-app-shell-trailing-sidebar-visible','data-app-shell-right-panel-full-width','data-pane-header-placement','data-app-shell-active-page','data-theme','hidden','inert','aria-hidden']
  });
 }
 const themeMo=new MutationObserver(handleThemeChange);
 themeMo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

 document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(!isResizeHandleTarget(e.target))return;
  dragResizing=true;
  setMovingAttr(true);
 },{capture:true,passive:true});
 window.addEventListener('pointermove',e=>{
  if(dragResizing&&e.buttons===0)endDragResize();
 },{capture:true,passive:true});
 window.addEventListener('pointerup',endDragResize,{capture:true,passive:true});
 window.addEventListener('pointercancel',endDragResize,{capture:true,passive:true});
 window.addEventListener('blur',()=>{
  endDragResize();
  endPaneAnim(true);
 },{passive:true});
 window.addEventListener('resize',()=>{
  const vw=window.innerWidth,vh=window.innerHeight;
  if(Math.abs(vw-lastVw)>=2||Math.abs(vh-lastVh)>=2){
   lastVw=vw;lastVh=vh;
   markWindowResizing();
   scheduleBitmapRebake(400);
  }
  scheduleFastSync();
  startMotionTrack(false,260);
 },{passive:true});
 document.addEventListener('transitionend',()=>{
  if(isMotionActive())pendingAttach=true;
  else schedule();
 },{passive:true});

 attach();
 watchDprChanges();
 requestAnimationFrame(()=>{
  if(!isLightTheme())bakeArtBitmaps();
 });
 window[key]=setInterval(()=>{
  if(!isMotionActive())attach();
 },1800);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   clearTimeout(moveTimer);moveTimer=0;
   dragResizing=false;
   motionToken++;
   endPaneAnim(false);
   document.documentElement.removeAttribute('data-astra-moving');
  }else{
   attach();
  }
 });
})()
