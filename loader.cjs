'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function buildVirtualArt(){
 const src=read('静夜.svg');
 function takeGroup(re){
  const m=re.exec(src);if(!m)return null;
  let depth=0,i=m.index;
  const tag=/<\/?g\b[^>]*>/g;tag.lastIndex=i;
  let t;
  while((t=tag.exec(src))){
   if(t[0].startsWith('</g')){if(--depth===0)return src.slice(i,t.index+t[0].length)}
   else if(!t[0].endsWith('/>'))depth++;
  }
  return null;
 }
 function takeDef(id){
  const m=new RegExp('<(?:linearGradient|radialGradient)\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/(?:linearGradient|radialGradient)>').exec(src);
  return m?m[0]:'';
 }
 const glassWrap=takeGroup(/<g transform="translate\(140 787\)"><g id="glass">/);
 const cupWrap=takeGroup(/<g transform="translate\(83 1228\)"><g id="cup">/);
 const quillWrap=takeGroup(/<g id="quill-current">/);
 const novaDefs=(/<defs><radialGradient id="nova68">[\s\S]*?<\/radialGradient><\/defs>/.exec(src)||[''])[0];
 const novaCircle=(/<circle cx="1998" cy="713" r="57" fill="url\(#nova68\)" opacity="\.64" \/>/.exec(src)||[''])[0];
 const novaPath=(/<path d="M1865 713L1996 712[^"]*" fill="#fff8e6" opacity="\.76" \/>/.exec(src)||[''])[0];
 const moonThreads=(/<g fill="none" stroke-width="1\.05">\s*<path stroke="#8c849c" d="M217 463[^"]*" opacity="\.75" \/>\s*<\/g>/.exec(src)||[''])[0];
 const heroRings=(/<path d="M2214\.84 1485\.6A512 512[\s\S]*?<path d="M2502\.21 713\.31A334 334[^"]*"[^/]*\/>/.exec(src)||[''])[0];
 const glassRings=(/<circle cx="294" cy="924" r="166"[\s\S]*?<path d="M119\.25 1050\.96A216 216[^/]*\/>/.exec(src)||[''])[0];
 const moonRing=(/<circle cx="224" cy="244" r="143"[^/]*\/>/.exec(src)||[''])[0];
 const cupArc=(/<path d="M-0\.0 1300\.0A420 420[^/]*\/>/.exec(src)||[''])[0];
 const heroGlowRes=[
  /<ellipse cx="2282" cy="984\.8" rx="636"[^/]*\/>/,
  /<ellipse cx="1930" cy="1012" rx="221"[^/]*\/>/,
  /<ellipse cx="2010" cy="843" rx="248"[^/]*\/>/,
  /<ellipse cx="1973" cy="1138" rx="121"[^/]*\/>/,
  /<ellipse cx="2550" cy="795" rx="113"[^/]*\/>/,
  /<ellipse cx="1965" cy="1162" rx="57"[^/]*\/>/,
  /<ellipse cx="1927" cy="1202" rx="57"[^/]*\/>/,
  /<ellipse cx="1976" cy="1130" rx="57"[^/]*\/>/
 ];
 const heroGlows=heroGlowRes.map(r=>(r.exec(src)||[''])[0]);
 let skyPure=src;
 for(const chunk of [glassWrap,cupWrap,quillWrap,novaDefs,novaCircle,novaPath,moonThreads,heroRings,glassRings,moonRing,cupArc,...heroGlows]){
  if(chunk)skyPure=skyPure.replace(chunk,'');
 }
 const heroDefs=['orbitInk','amethyst','firmament','ivory','snow'].map(takeDef).join('');
 const moonSrc=read('月坠.svg');
 const moonSway=moonSrc
  .replace('viewBox="100 0 260 680"','viewBox="70 0 310 680"')
  .replace(/<\/svg>\s*$/,moonThreads+'</svg>');
 function withViewBoxSize(svg){
  return svg.replace(/<svg\b([^>]*)>/i,(full,attrs)=>{
   const vb=/\bviewBox\s*=\s*"([^"]+)"/i.exec(attrs);
   if(!vb)return full;
   const parts=vb[1].trim().split(/[\s,]+/).map(Number);
   if(parts.length!==4||!(parts[2]>0)||!(parts[3]>0))return full;
   let out=attrs;
   if(!/\bwidth\s*=/i.test(out))out+=' width="'+parts[2]+'"';
   if(!/\bheight\s*=/i.test(out))out+=' height="'+parts[3]+'"';
   return '<svg'+out+'>';
  });
 }
 const frameSrc=read('细边.svg').replace(/<path /g,'<path vector-effect="non-scaling-stroke" ');
 return {
  '@sky-pure.svg':withViewBoxSize(skyPure),
  '@glass.svg':withViewBoxSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="70 700 448 448" fill-rule="evenodd">'+(glassRings||'')+(glassWrap||'')+'</svg>'),
  '@cup.svg':withViewBoxSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 1220 460 500" fill-rule="evenodd">'+(cupArc||'')+(cupWrap||'')+'</svg>'),
  '@moon-ring.svg':withViewBoxSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="70 0 310 680" fill-rule="evenodd">'+(moonRing||'')+'</svg>'),
  '@moon-sway.svg':withViewBoxSize(moonSway),
  '@hero-halo.svg':withViewBoxSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="1580 340 952 1380" fill-rule="evenodd"><defs>'+heroDefs+'</defs>'+heroGlows.join('')+(heroRings||'')+(quillWrap||'')+novaDefs+novaCircle+novaPath+'</svg>'),
  '@frame.svg':frameSrc,
  '静夜.svg':withViewBoxSize(src),
  '执笔.svg':withViewBoxSize(read('执笔.svg')),
  '提灯.svg':withViewBoxSize(read('提灯.svg'))
 };
}
const virtualArt=buildVirtualArt();
const artMap={
 sky:'@sky-pure.svg',
 girl:'执笔.svg',
 heroHalo:'@hero-halo.svg',
 lamp:'提灯.svg',
 moonSway:'@moon-sway.svg',
 moonRing:'@moon-ring.svg',
 glass:'@glass.svg',
 cup:'@cup.svg'
};
const artDataUris={};
for(const [k,name] of Object.entries(artMap)){
 const art=virtualArt[name];
 if(!art||/<(?:script|foreignObject|image)\b/i.test(art))throw Error('Unexpected SVG: '+name);
 artDataUris[k]='data:image/svg+xml;base64,'+Buffer.from(art).toString('base64');
}
const rawCss=read('暮星.css').replace(/url\("([^"]+\.svg)"\)/g,(_,name)=>{
 const art=Object.prototype.hasOwnProperty.call(virtualArt,name)?virtualArt[name]:read(name);
 if(/<(?:script|foreignObject|image)\b/i.test(art))throw Error('Unexpected SVG');
 return 'url("data:image/svg+xml;base64,'+Buffer.from(art).toString('base64')+'")';
});
const SPLIT_MARK='/* === ASTRA_TOGGLE_CSS_SPLIT === */';
const splitIdx=rawCss.indexOf(SPLIT_MARK);
const themeCss=splitIdx>=0?rawCss.slice(0,splitIdx):rawCss;
const toggleCss=splitIdx>=0?rawCss.slice(splitIdx):'';
const scene=read('scene.js')+';\n'+read('energy.js');
function hasAppAlias(p){
 try{fs.lstatSync(p);return true}catch{
  try{fs.accessSync(p,fs.constants.F_OK);return true}catch{return false}
 }
}
function resolveLaunchExe(exe){
 const m=/\\OpenAI\.Codex_[\d.]+_x64__([a-z0-9]+)\\app\\ChatGPT\.exe$/i.exec(exe);
 const localApp=process.env.LOCALAPPDATA||'';
 if(m&&localApp){
  const pfn='OpenAI.Codex_'+m[1];
  const candidates=[
   path.join(localApp,'Microsoft','WindowsApps',pfn,'chatgpt-desktop.exe'),
   path.join(localApp,'Microsoft','WindowsApps','chatgpt-desktop.exe')
  ];
  for(const c of candidates){
   if(hasAppAlias(c))return {launchExe:c,viaAlias:true};
  }
 }
 return {launchExe:exe,viaAlias:false};
}
function launch(exe,args,allowed,log,check){
 const {launchExe,viaAlias}=resolveLaunchExe(exe);
 log(viaAlias?'启动方式：应用执行别名（保留程序包身份，兼容 Skydive）':'启动方式：直启主程序（未检测到应用执行别名，可能缺少程序包身份）');
 const app=spawn(launchExe,args,{cwd:path.dirname(exe),windowsHide:false,stdio:['ignore','ignore','ignore','pipe','pipe']});
 let cache=null,lastRead=0,reading=null;
 async function resetTimes(sid){
  const target=[...targets.values()].find(t=>t.sid===sid);
  if(!target||!target.call)return;
  try{
   const frame=(await target.call('Page.getFrameTree')).frameTree.frame;
   if(!allowed(frame.url))return;
   if(!reading&&Date.now()-lastRead>=30000){
    lastRead=Date.now();
    reading=(check?Promise.resolve(check.limits||null):require('./reset.cjs')(exe))
     .then(v=>cache=v).catch(()=>cache=null).finally(()=>reading=null);
   }
   if(reading)await reading;
   const current=(await target.call('Page.getFrameTree')).frameTree.frame;
   if(!allowed(current.url)||current.loaderId!==frame.loaderId)return;
   await target.call('Runtime.evaluate',{expression:'window[Symbol.for("astra.usage.times.v2")]?.('+JSON.stringify(cache)+')',returnByValue:true});
  }catch{log('重置时间暂不可用')}
 }
 async function sendArt(sid,payload){
  const target=[...targets.values()].find(t=>t.sid===sid);
  if(!target||!target.call)return;
  let req;
  try{req=JSON.parse(payload||'{}')}catch{req={}}
  const keys=Array.isArray(req.keys)&&req.keys.length?req.keys:Object.keys(artDataUris);
  const token=Number(req.token)||0;
  try{
   const frame=(await target.call('Page.getFrameTree')).frameTree.frame;
   if(!allowed(frame.url))return;
   for(const k of keys){
    const uri=artDataUris[k];
    if(!uri)continue;
    const cur=(await target.call('Page.getFrameTree')).frameTree.frame;
    if(!allowed(cur.url)||cur.loaderId!==frame.loaderId)return;
    await target.call('Runtime.evaluate',{
     expression:'window[Symbol.for("astra.art.bake.v1")]?.('+JSON.stringify(k)+','+JSON.stringify(uri)+','+token+')',
     awaitPromise:true,
     returnByValue:true
    });
   }
  }catch{log('位图素材按需下发中断')}
 }
 async function syncFallbackCss(sid,payload){
  const target=[...targets.values()].find(t=>t.sid===sid);
  if(!target||!target.call||!target.useCdpCss||!target.themeStyleSheetId)return;
  try{
   await target.call('CSS.setStyleSheetText',{styleSheetId:target.themeStyleSheetId,text:payload==='1'?themeCss:''});
  }catch{}
 }
 const input=app.stdio[3],output=app.stdio[4],pending=new Map(),targets=new Map();
 let buf='',seq=0,done=false;
 function finish(){if(done)return;done=true;log('已结束');process.exit(0)}
 app.on('error',()=>{log('无法启动应用');process.exit(1)});
 app.on('exit',finish);
 input.on('error',()=>log('应用未接受私有管道'));
 output.on('error',()=>log('管道已断开'));
 output.setEncoding('utf8');
 function send(method,params={},sessionId){return new Promise((resolve,reject)=>{
  const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error(method))},12000);
  pending.set(id,m=>{clearTimeout(t);m.error?reject(Error(method)):resolve(m.result)});
  input.write(JSON.stringify({id,method,params,sessionId})+'\0');
 })}
 output.on('data',chunk=>{
  buf+=chunk;let i;
  while((i=buf.indexOf('\0'))>=0){
   const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
   if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);continue}
   if(m.method==='Runtime.bindingCalled'&&m.params.name==='astraRequestResetV2'&&m.params.payload==='')resetTimes(m.sessionId);
   if(m.method==='Runtime.bindingCalled'&&m.params.name==='astraRequestArtV1')sendArt(m.sessionId,m.params.payload);
   if(m.method==='Runtime.bindingCalled'&&m.params.name==='astraToggleCssV1')syncFallbackCss(m.sessionId,m.params.payload);
   if(m.method==='Target.targetDestroyed')targets.delete(m.params.targetId);
   if(m.method==='Target.targetCreated'||m.method==='Target.targetInfoChanged')watch(m.params.targetInfo);
   if(m.method==='Page.loadEventFired')for(const t of targets.values())if(t.sid===m.sessionId)apply(t);
  }
 });
 async function watch(info){
  if(info.type!=='page'||!allowed(info.url)||targets.has(info.targetId))return;
  const t={};targets.set(info.targetId,t);
  try{
   t.sid=(await send('Target.attachToTarget',{targetId:info.targetId,flatten:true})).sessionId;
   t.call=(k,p)=>send(k,p,t.sid);
   try{
    await t.call('Runtime.enable');
    await t.call('Runtime.addBinding',{name:'astraRequestResetV2'});
    await t.call('Runtime.addBinding',{name:'astraRequestArtV1'});
    await t.call('Runtime.addBinding',{name:'astraToggleCssV1'});
   }catch{log('绑定能力未完全连接')}
   await t.call('Page.enable');
   await apply(t);
  }catch(e){log('未加载 '+e.message)}
 }
 async function apply(t){
  clearTimeout(t.timer);
  t.timer=setTimeout(async()=>{
   let delivered=false;
   try{
    const {frameTree:{frame}}=await t.call('Page.getFrameTree');
    if(!allowed(frame.url)||t.loaded===frame.loaderId)return;
    t.loaded=frame.loaderId;
    t.useCdpCss=false;
    t.themeStyleSheetId=null;
    t.toggleStyleSheetId=null;
    let styleMode='dom';
    try{
     const injectRes=await t.call('Runtime.evaluate',{
      expression:`(()=>{
       const payload={themeCss:${JSON.stringify(themeCss)},toggleCss:${JSON.stringify(toggleCss)},mode:'dom'};
       window[Symbol.for('astra.css.payload.v1')]=payload;
       const head=document.head||document.documentElement;
       if(!head)return false;
       let tg=document.getElementById('astra-toggle-style');
       if(!tg){tg=document.createElement('style');tg.id='astra-toggle-style';head.append(tg)}
       tg.textContent=payload.toggleCss;
       let th=document.getElementById('astra-theme-style');
       let enabled=true;
       try{const v=localStorage.getItem('astra_theme_enabled_v1');if(v==='0')enabled=false}catch{}
       if(enabled){
        if(!th){th=document.createElement('style');th.id='astra-theme-style';head.append(th)}
        th.textContent=payload.themeCss;
       }else if(th){
        th.remove();
       }
       const ok=!!(tg.sheet&&tg.sheet.cssRules&&tg.sheet.cssRules.length>0);
       if(!ok){tg.remove();if(th)th.remove();payload.mode='cdp';return false}
       return true;
      })()`,
      returnByValue:true
     });
     if(!injectRes.result?.value)styleMode='cdp';
    }catch{styleMode='cdp'}
    if(styleMode==='cdp'){
     t.useCdpCss=true;
     await t.call('DOM.enable');await t.call('CSS.enable');
     const c1=await t.call('CSS.createStyleSheet',{frameId:frame.id});
     t.toggleStyleSheetId=c1.styleSheetId;
     await t.call('CSS.setStyleSheetText',{styleSheetId:t.toggleStyleSheetId,text:toggleCss});
     const c2=await t.call('CSS.createStyleSheet',{frameId:frame.id});
     t.themeStyleSheetId=c2.styleSheetId;
     let enabled=true;
     try{
      const en=await t.call('Runtime.evaluate',{expression:`(()=>{try{return localStorage.getItem('astra_theme_enabled_v1')!=='0'}catch{return true}})()`,returnByValue:true});
      enabled=!!en.result?.value;
     }catch{}
     await t.call('CSS.setStyleSheetText',{styleSheetId:t.themeStyleSheetId,text:enabled?themeCss:''});
     await t.call('Runtime.evaluate',{expression:`(()=>{const p=window[Symbol.for('astra.css.payload.v1')];if(p)p.mode='cdp'})()`,returnByValue:true});
    }
    log('暮星 v9.7.1 · 全场景黑曜毛玻璃零残留版（CSS '+Math.round(themeCss.length/1024)+'KB+'+Math.round(toggleCss.length/1024)+'KB / '+styleMode.toUpperCase()+' / 按需GPU位图GC释放 / 零滚动重排）已送达');
    delivered=true;
    try{
     const result=await t.call('Runtime.evaluate',{expression:scene,returnByValue:true});
     if(result.exceptionDetails)log('动效图层异常，保留静态背景');
    }catch{log('动效初始化超时，保留静态背景')}
    const probe=`(()=>{
      const fmtRect=e=>{
       if(!e)return '-';
       const r=e.getBoundingClientRect();
       return Math.round(r.x)+','+Math.round(r.y)+','+Math.round(r.width)+'x'+Math.round(r.height);
      };
      const tBtn=document.getElementById('astra-theme-toggle');
      const btnState=tBtn?'就绪('+fmtRect(tBtn)+',state='+(tBtn.dataset.state||'-')+(tBtn.hasAttribute('data-compact')?',compact':'')+(tBtn.hasAttribute('data-hidden')?',hidden':'')+')':'未挂载';
      if(document.documentElement.getAttribute('data-astra-off')==='1')return '已处于原版模式 / 切换按钮 '+btnState;
      const el=Array.from(document.querySelectorAll('[data-app-shell-main-pane] .thread-scroll-container[data-mcp-app-scroll-host="true"],[data-app-shell-main-pane] [role="main"][class*="[container-name:home-main-content]"],[data-app-shell-main-pane] main.thread-pane:has(.messaging-root:not(.dot-call-transcript-panel):not([data-floating]) .messages-scroll[data-role="messages-scroll"])')).find(e=>e.offsetWidth&&e.offsetHeight&&!e.closest('[data-app-shell-focus-area="right-panel"],[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]:not([data-aria-hidden="true"])'));
      if(!el){
        const subWall=document.querySelector('[data-astra-sub-host="1"] > .astra-sub-wall');
        if(subWall)return '二级页纯星夜已匹配 / 切换按钮 '+btnState;
        return '等待聊天区';
      }
      const style=getComputedStyle(el),mode=style.getPropertyValue('--astra-fallback').trim();
      const holder=el.closest('.astra-holder');
      const wall=holder?.querySelector(':scope > .astra-wall[data-ready]');
      if(mode==='no'&&wall){
        const footer=el.querySelector('[data-thread-scroll-footer]')?.parentElement;
        const head=document.querySelector('.astra-title');
        const win=head?.querySelector(':scope > .astra-window');
        const clear=(e,p)=>{const v=getComputedStyle(e,p);return v.display==='none'||v.content==='none'||(v.backgroundImage==='none'&&v.backgroundColor==='rgba(0, 0, 0, 0)')};
        const clipSky=win?.querySelector(':scope > .astra-sky'),sky=wall.querySelector(':scope > .astra-sky');
        const clipDec=win?.querySelector(':scope > .astra-decor'),dec=wall.querySelector(':scope > .astra-decor');
        const maxD=(a,b)=>a&&b?Math.max(...['top','left','width','height'].map(k=>Math.abs(a.getBoundingClientRect()[k]-b.getBoundingClientRect()[k]))):null;
        const dSky=maxD(clipSky,sky),dDec=maxD(clipDec,dec);
        const delta=dSky==null&&dDec==null?null:Math.max(dSky??0,dDec??0);
        const stars=wall.querySelectorAll('.astra-star');
        const active=Array.from(stars).filter(e=>e.getAnimations().some(a=>a.playState==='running')).length;
        const dustCanvas=sky?.querySelector(':scope > canvas.astra-sky-dust');
        const dustState=dustCanvas?dustCanvas.width+'x'+dustCanvas.height:'无';
        const bmpState=document.documentElement.dataset.astraBmpState||'pending';
        const bmpSky=document.documentElement.getAttribute('data-astra-bmp-sky')==='1';
        const wallCount=document.querySelectorAll('.astra-wall').length;
        const mainWallCount=document.querySelectorAll('[data-app-shell-main-pane] .astra-wall').length;
        const rpWallCount=document.querySelectorAll('[data-app-shell-focus-area="right-panel"] .astra-wall').length;
        const getRegion=e=>{
         if(!e)return '未找到';
         const cs=getComputedStyle(e);
         return cs.webkitAppRegion||cs.getPropertyValue('-webkit-app-region').trim()||cs.getPropertyValue('app-region').trim()||'none';
        };
        const headTag=head?head.tagName+(head.hasAttribute('data-app-shell-main-titlebar')?'[main-tb]':head.hasAttribute('data-app-shell-header-toolbar')?'[toolbar]':''):'-';
        const headPos=head?getComputedStyle(head).position:'-';
        const headRegion=getRegion(head);
        const winRegion=getRegion(win);
        const winInert=win?String(win.inert||win.hasAttribute('inert')):'-';
        const winContain=win?(getComputedStyle(win).contain||'none'):'-';
        const appMenuBar=!!document.querySelector('[data-app-shell-application-menu-bar="true"]');
        let topDrag=null;
        try{topDrag=document.querySelector('.\\\\[-webkit-app-region\\\\:drag\\\\]');}catch{}
        const body=holder.querySelector('[data-composer-surface-variant]:not([data-composer-surface-variant="inline"]) [data-composer-body]');
        const frost=body?getComputedStyle(body,'::before').backdropFilter:'未找到';
        const fallback=document.documentElement.getAttribute('data-glass-fallback')==='1'?'无霜回退':'硬件真模糊';
        const moving=document.documentElement.getAttribute('data-astra-moving')==='1'?'1':'0';
        const paneAnim=document.documentElement.getAttribute('data-astra-pane-anim')==='1'?'1':'0';
        const blockers=[];
        if(getComputedStyle(holder).isolation==='isolate')blockers.push('HOLDER:iso');
        for(let n=body;n&&n!==holder;n=n.parentElement){
         const cs=getComputedStyle(n);
         if(cs.backdropFilter&&cs.backdropFilter!=='none')blockers.push(n.tagName+':bf');
         if(cs.filter&&cs.filter!=='none')blockers.push(n.tagName+':flt');
         if(cs.isolation==='isolate')blockers.push(n.tagName+':iso');
         if(Number(cs.opacity)<0.999)blockers.push(n.tagName+':op='+cs.opacity);
         if(/(?:opacity|filter|backdrop-filter|clip-path|mask)/.test(cs.willChange||''))blockers.push(n.tagName+':wc='+cs.willChange);
         if(cs.maskImage&&cs.maskImage!=='none')blockers.push(n.tagName+':mask');
         if(cs.clipPath&&cs.clipPath!=='none')blockers.push(n.tagName+':clip');
         if(/(?:paint|strict|content)/.test(cs.contain||''))blockers.push(n.tagName+':contain='+cs.contain);
        }
        const rpAside=Array.from(document.querySelectorAll('aside[data-app-shell-focus-area="right-panel"]')).find(a=>!a.hasAttribute('inert')&&a.getAttribute('aria-hidden')!=='true'&&a.offsetWidth>=20&&!a.closest('[data-app-shell-active-page="false"]'));
        const rpOpen=!!rpAside;
        const rp=document.querySelector('[data-astra-rp-clip="1"] > [data-astra-rp-glass="1"]');
        const rpWall=document.querySelector('[data-astra-rp-clip="1"] > .astra-pane-wall');
        const rpHead=document.querySelector('[data-astra-rp-head="1"] > .astra-rp-head-wall');
        const rpStars=rpWall?rpWall.querySelectorAll('.astra-star').length:0;
        const rpFrost=rp?getComputedStyle(rp,'::before').backdropFilter+(rpHead?'+顶条✓':''):(rpOpen?'未挂载':'未开启');
        const lpAside=Array.from(document.querySelectorAll('aside.app-shell-left-panel')).find(a=>!a.hasAttribute('inert')&&a.getAttribute('aria-hidden')!=='true'&&a.offsetWidth>=20&&!a.closest('[data-app-shell-active-page="false"]'));
        const lpOpen=!!(lpAside&&!lpAside.hasAttribute('inert')&&lpAside.getAttribute('aria-hidden')!=='true'&&lpAside.offsetWidth>=20);
        const lpWall=document.querySelector('[data-astra-lp-clip="1"] > .astra-left-wall');
        const lpStars=lpWall?lpWall.querySelectorAll('.astra-star').length:0;
        const lpState=lpWall?'透星暗纱('+lpStars+'星)':(lpOpen?'未挂载':'已收起');
        return '动态图层已匹配 '+active+'/'+stars.length+' 亮星(静星画布 '+dustState+') / 位图 '+bmpState+(bmpSky?'(天穹位图✓)':'(天穹矢量兜底)')+' / 主舞台墙 '+mainWallCount+'(总'+wallCount+',右误挂'+rpWallCount+') / 标题裁切 '+(delta==null?'未找到':delta.toFixed(2)+'px')+' / 顶栏拖动 tag='+headTag+',headRect='+fmtRect(head)+',winRect='+fmtRect(win)+',pos='+headPos+',title='+headRegion+',win='+winRegion+',inert='+winInert+',contain='+winContain+',menuBar='+appMenuBar+',topDrag='+fmtRect(topDrag)+' / 外层底栏 '+(!footer?'未找到':clear(footer,'::before')&&clear(footer,'::after')?'透明':'有遮挡')+' / 输入框霜 '+fallback+'('+frost+',moving='+moving+',paneAnim='+paneAnim+') / 阻断层 '+(blockers.length?blockers.join(','):'无')+' / 右侧分屏 '+rpFrost+(rpWall?'('+rpStars+'星)':'')+' / 左侧边栏 '+lpState+' / 切换按钮 '+btnState;
      }
      if(mode==='yes'&&style.backgroundImage.includes('data:image/svg+xml'))return '静态背景已匹配 / 切换按钮 '+btnState;
      return '尚未匹配暗色样式';
    })()`;
    let last='',timeouts=0;
    for(let i=0;i<90 && t.loaded===frame.loaderId;i++){
     await sleep(i<6?800:2000);
     let state;
     try{
      const r=await t.call('Runtime.evaluate',{expression:probe,returnByValue:true});
      state=r.result?.value;
      timeouts=0;
     }catch{
      timeouts++;
      if(timeouts>=3){log('样式检查超时（若刚升级 Codex 可能正在首次解包，主题已送达，停止轮询）');break}
      continue;
     }
     if(state && state!==last){log(state);last=state}
     if(state?.startsWith('动态图层已匹配')||state?.startsWith('已处于原版模式')||(state?.startsWith('静态背景已匹配')&&i>=24)){if(check)await check(t.call);break}
    }
   }catch(e){if(!delivered)t.loaded=null;log('样式检查未完成 '+e.message)}
  },400);
 }
 send('Target.setDiscoverTargets',{discover:true,filter:[{type:'page'}]}).then(()=>log('私有管道就绪')).catch(()=>log('应用未响应私有管道，已保留原版界面'));
 return app;
}
module.exports=launch;
if(require.main===module){
 const exe=process.argv[2];
 if(!/^[A-Z]:\\(?:Program Files\\)?WindowsApps\\OpenAI\.Codex_[\d.]+_x64__2p2nqsd0c76g0\\app\\ChatGPT\.exe$/i.test(exe))throw Error('Unexpected path');
 if(process.argv[3]==='--check'){console.log('Astra OK',process.version,'themeCss='+themeCss.length,'toggleCss='+toggleCss.length,'artCount='+Object.keys(artDataUris).length);process.exit(0)}
 const file=path.join(__dirname,'状态.log');
 fs.writeFileSync(file,'');
 launch(exe,['--remote-debugging-pipe'],url=>url.startsWith('app://-/'),msg=>fs.appendFileSync(file,new Date().toLocaleString()+' '+msg+'\n'));
}

