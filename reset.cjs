'use strict';
const {spawn}=require('node:child_process');
const path=require('node:path');
const readline=require('node:readline');
function readLimits(app){
 return new Promise(resolve=>{
  const child=spawn(path.join(path.dirname(app),'resources','codex.exe'),['app-server','--listen','stdio://'],{cwd:__dirname,windowsHide:true,stdio:['pipe','pipe','ignore']});
  let closed=false;
  function finish(data){
   if(closed)return;
   closed=true;clearTimeout(timer);resolve(data);
   child.stdin.end();
   const end=setTimeout(()=>{if(child.exitCode===null)child.kill()},2000);end.unref();
   child.once('exit',()=>clearTimeout(end));
  }
  const timer=setTimeout(()=>finish(null),15000);
  child.once('error',()=>finish(null));child.once('exit',()=>finish(null));
  child.stdin.on('error',()=>finish(null));
  const send=m=>child.stdin.write(JSON.stringify(m)+'\n');
  readline.createInterface({input:child.stdout}).on('line',line=>{
   if(closed)return;
   let m;try{m=JSON.parse(line)}catch{return}
   if(m.id===1){
    if(m.error)return finish(null);
    send({method:'initialized',params:{}});
    send({id:2,method:'account/rateLimits/read',params:{}});
   }
   if(m.id!==2)return;
   const a=m.result?.rateLimitsByLimitId?.codex??m.result?.rateLimits;
   const pair=[a?.primary,a?.secondary];
   const limits=[300,10080].map(min=>{
    const item=pair.find(v=>v?.windowDurationMins===min);
    if(!Number.isFinite(item?.resetsAt)||!Number.isFinite(item.usedPercent))return null;
    const at=item.resetsAt*1000;
    if(at<=Date.now()||at>Date.now()+min*60000+300000)return null;
    return {at,left:Math.max(0,100-Math.round(item.usedPercent))};
   });
   finish(limits.some(Boolean)?limits:null);
  });
  send({id:1,method:'initialize',params:{clientInfo:{name:'astra_meter',title:'Astra Meter',version:'1.0.0'}}});
 });
}
module.exports=readLimits;
if(require.main===module)readLimits(process.argv[2]).then(v=>console.log(JSON.stringify(v?.map(t=>t&&[t.left,new Date(t.at).toLocaleString('zh-CN')])??null)));

