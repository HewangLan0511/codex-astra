'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const css=read('暮星.css').replace(/url\("([^"]+\.svg)"\)/g,(_,name)=>{
 const art=read(name);
 if(/<(?:script|foreignObject|image)\b/i.test(art))throw Error('Unexpected SVG');
 return 'url("data:image/svg+xml;base64,'+Buffer.from(art).toString('base64')+'")';
});
const scene=read('scene.js')+';\n'+read('energy.js');
function launch(exe,args,allowed,log,check){
 const app=spawn(exe,args,{cwd:path.dirname(exe),windowsHide:false,stdio:['ignore','ignore','ignore','pipe','pipe']});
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
   try{
    const {frameTree:{frame}}=await t.call('Page.getFrameTree');
    if(!allowed(frame.url)||t.loaded===frame.loaderId)return;
    t.loaded=frame.loaderId;
    const {styleSheetId}=await t.call('CSS.createStyleSheet',{frameId:frame.id});
    await t.call('CSS.setStyleSheetText',{styleSheetId,text:css});
    log('暮星 v8 · 91 星回调版已送达');
    try{
     const result=await t.call('Runtime.evaluate',{expression:scene,returnByValue:true});
     if(result.exceptionDetails)log('动效图层异常，保留静态背景');
    }catch{log('动效初始化超时，保留静态背景')}
    const probe=`(()=>{
      const el=Array.from(document.querySelectorAll('.thread-scroll-container[data-mcp-app-scroll-host=true]')).find(e=>e.offsetWidth&&e.offsetHeight);
      if(!el)return '等待聊天区';
      const style=getComputedStyle(el),mode=style.getPropertyValue('--astra-fallback').trim();
      if(mode==='no'&&el.closest('.astra-holder')?.querySelector(':scope > .astra-wall[data-ready]')){
        const footer=el.querySelector('[data-thread-scroll-footer]')?.parentElement;
        const head=document.querySelector('.astra-title'),wall=el.closest('.astra-holder').querySelector(':scope > .astra-wall');
        const clear=(e,p)=>{const v=getComputedStyle(e,p);return v.display==='none'||v.content==='none'||(v.backgroundImage==='none'&&v.backgroundColor==='rgba(0, 0, 0, 0)')};
        const clip=head?.querySelector('.astra-window>.astra-scene'),sky=wall.firstElementChild;
        const delta=clip?Math.max(...['top','left','width','height'].map(k=>Math.abs(clip.getBoundingClientRect()[k]-sky.getBoundingClientRect()[k]))):null;
        const stars=wall.querySelectorAll('.astra-star');
        const active=Array.from(stars).filter(e=>e.getAnimations().some(a=>a.playState==='running')).length;
        return '动态图层已匹配 '+active+'/'+stars.length+' 星 / 标题裁切 '+(delta==null?'未找到':delta.toFixed(2)+'px')+' / 外层底栏 '+(!footer?'未找到':clear(footer,'::before')&&clear(footer,'::after')?'透明':'有遮挡');
      }
      if(mode==='yes'&&style.backgroundImage.includes('data:image/svg+xml'))return '静态背景已匹配';
      return '尚未匹配暗色样式';
    })()`;
    let last='';
    for(let i=0;i<90 && t.loaded===frame.loaderId;i++){
     await sleep(i<6?800:2000);
     const r=await t.call('Runtime.evaluate',{expression:probe,returnByValue:true});
     const state=r.result?.value;
     if(state && state!==last){log(state);last=state}
     if(state?.startsWith('动态图层已匹配')||(state==='静态背景已匹配'&&i>=24)){if(check)await check(t.call);break}
    }
   }catch(e){t.loaded=null;log('样式检查未完成 '+e.message)}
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

