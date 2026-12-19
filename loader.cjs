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
 const glassRings=(/<circle cx="294" cy="924" r="166"[\s\S]*?<path d="M119\.25 1050\.96A216 216[^"]*"[^/]*\/>/.exec(src)||[''])[0];
 const moonRing=(/<circle cx="224" cy="244" r="143"[^/]*\/>/.exec(src)||[''])[0];
 const cupArc=(/<path d="M-0\.0 1300\.0A420 420[^"]*"[^/]*\/>/.exec(src)||[''])[0];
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
const css=read('暮星.css').replace(/url\("([^"]+\.svg)"\)/g,(_,name)=>{
 const art=Object.prototype.hasOwnProperty.call(virtualArt,name)?virtualArt[name]:read(name);
 if(/<(?:script|foreignObject|image)\b/i.test(art))throw Error('Unexpected SVG');
 return 'url("data:image/svg+xml;base64,'+Buffer.from(art).toString('base64')+'")';
});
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
   try{await t.call('Runtime.enable');await t.call('Runtime.addBinding',{name:'astraRequestResetV2'})}catch{log('重置时间功能未连接')}
   await t.call('Page.enable');await t.call('DOM.enable');await t.call('CSS.enable');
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
    if(!t.styleSheetId){
     const created=await t.call('CSS.createStyleSheet',{frameId:frame.id});
     t.styleSheetId=created.styleSheetId;
    }
    try{
     await t.call('CSS.setStyleSheetText',{styleSheetId:t.styleSheetId,text:css});
    }catch{
     const created=await t.call('CSS.createStyleSheet',{frameId:frame.id});
     t.styleSheetId=created.styleSheetId;
     await t.call('CSS.setStyleSheetText',{styleSheetId:t.styleSheetId,text:css});
    }
    log('暮星主题已送达（分层视口锁定 + GPU 位图缓存 + 兼容 Skydive）');
    delivered=true;
    try{
     const result=await t.call('Runtime.evaluate',{expression:scene,returnByValue:true});
     if(result.exceptionDetails)log('动效图层异常，保留静态背景');
    }catch{log('动效初始化超时，保留静态背景')}
    const probe=`(()=>{
      const el=Array.from(document.querySelectorAll('[data-app-shell-main-pane] .thread-scroll-container[data-mcp-app-scroll-host="true"],[data-app-shell-main-pane] [role="main"][class*="[container-name:home-main-content]"],[data-app-shell-main-pane] main.thread-pane:has(.messaging-root:not(.dot-call-transcript-panel):not([data-floating]) .messages-scroll[data-role="messages-scroll"])')).find(e=>e.offsetWidth&&e.offsetHeight&&!e.closest('[data-app-shell-focus-area="right-panel"],[data-app-shell-active-page="false"],[hidden],[inert],[aria-hidden="true"]'));
      if(!el)return '等待聊天区';
      const style=getComputedStyle(el),mode=style.getPropertyValue('--astra-fallback').trim();
      const holder=el.closest('.astra-holder');
      const wall=holder?.querySelector(':scope > .astra-wall[data-ready]');
      if(mode==='no'&&wall){
        const head=document.querySelector('.astra-title');
        const win=head?.querySelector(':scope > .astra-window');
        const clipSky=win?.querySelector(':scope > .astra-sky'),sky=wall.querySelector(':scope > .astra-sky');
        const clipDec=win?.querySelector(':scope > .astra-decor'),dec=wall.querySelector(':scope > .astra-decor');
        const maxD=(a,b)=>a&&b?Math.max(...['top','left','width','height'].map(k=>Math.abs(a.getBoundingClientRect()[k]-b.getBoundingClientRect()[k]))):null;
        const dSky=maxD(clipSky,sky),dDec=maxD(clipDec,dec);
        const delta=dSky==null&&dDec==null?null:Math.max(dSky??0,dDec??0);
        const stars=wall.querySelectorAll('.astra-star');
        const active=Array.from(stars).filter(e=>e.getAnimations().some(a=>a.playState==='running')).length;
        const bmpState=document.documentElement.dataset.astraBmpState||'pending';
        const bmpSky=document.documentElement.getAttribute('data-astra-bmp-sky')==='1';
        return '动态图层已匹配 '+active+'/'+stars.length+' 亮星 / 位图 '+bmpState+(bmpSky?'(天穹位图✓)':'(天穹矢量兜底)')+' / 标题裁切 '+(delta==null?'未找到':delta.toFixed(2)+'px');
      }
      if(mode==='yes'&&style.backgroundImage.includes('data:image/svg+xml'))return '静态背景已匹配';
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
      if(timeouts>=3){log('样式检查超时（主题已送达，停止轮询）');break}
      continue;
     }
     if(state && state!==last){log(state);last=state}
     if(state?.startsWith('动态图层已匹配')||(state==='静态背景已匹配'&&i>=24)){if(check)await check(t.call);break}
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
 if(process.argv[3]==='--check'){console.log('Astra OK',process.version,css.length);process.exit(0)}
 const file=path.join(__dirname,'状态.log');
 fs.writeFileSync(file,'');
 launch(exe,['--remote-debugging-pipe'],url=>url.startsWith('app://-/'),msg=>fs.appendFileSync(file,new Date().toLocaleString()+' '+msg+'\n'));
}
