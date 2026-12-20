(()=>{
 const key=Symbol.for('astra.usage.hover.v2');
 if(window[key])return;
 const q='[aria-description],button[aria-label],[role=button][aria-label]';
 const tipSelector='[role=tooltip],[data-radix-popper-content-wrapper],[data-slot=tooltip-content],[data-radix-tooltip-content],span.flex.flex-col.text-center.tabular-nums';
 const hour=/5\s*(?:小[时時]|h(?:ours?)?\b)/i,week=/每[周週]|本[周週]|周限|週限|week/i;
 function limits(value){
  const s=value.replace(/[\u200e\u200f]/g,'').replace(/％/g,'%');
  if(s.length>260||!week.test(s)||!/剩[餘余]|可用|remain|left/i.test(s))return null;
  const vals=Array.from(s.matchAll(/(\d{1,3}(?:[.,]\d+)?)\s*%/g),m=>Number(m[1].replace(',','.')));
  if(!vals.length||vals.some(v=>v>100)||vals.length!==(hour.test(s)?2:1))return null;
  return vals.length===2?[vals[0],vals[1]]:[null,vals[0]];
 }
 const box=document.createElement('div');
 box.className='astra-meter';box.setAttribute('aria-hidden','true');box.hidden=true;
 function make(el,cls,text){
  const d=document.createElement('div');d.className='astra-'+cls;
  if(text)d.textContent=text;el.append(d);return d;
 }
 const rows=['5小时','每周'].map((name,i)=>{
  const row=make(box,'quota');make(row,'period',name);
  const bar=make(make(row,'track'),'fill '+(i?'weekly':'hourly'));
  const num=make(row,'percent');
  const time=make(row,'reset'),label=make(time,'when'),count=make(time,'count');
  return {row,bar,num,label,count};
 });
 make(box,'meter-note','剩余额度 · 点击图标查看详情');
 let anchor=null,timer,hiddenTip,updated='';
 const resetKey=Symbol.for('astra.usage.times.v2');
 const pad=n=>String(n).padStart(2,'0');
 let lastRequest=0,received=0,items=null,latest=null,waiting=false;
 function request(){
  if(Date.now()-lastRequest<30000)return;
  lastRequest=Date.now();
  waiting=true;
  if(typeof window.astraRequestResetV2==='function')window.astraRequestResetV2('');
  else waiting=false;
 }
 window[resetKey]=v=>{
  waiting=false;items=v;received=Date.now();updated='';
  if(anchor&&latest)draw(latest);
 };
 function showTime(i,n,label,count){
  const data=items?.[i],now=Date.now();
  const ms=(data?.at||0)-now;
  if(!data||ms<=0||Math.abs(data.left-n)>2||now-received>120000){
   label.textContent=waiting&&now-lastRequest<18000?'正在查询重置时间…':ms<=0&&data?'重置中，等待更新':'重置时间暂不可用';
   count.textContent='';
   return;
  }
  const d=new Date(data.at),minutes=Math.ceil(ms/60000);
  const days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60),mins=minutes%60;
  label.textContent=pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+' 重置';
  count.textContent='还剩 '+(days?days+'天':'')+(hours?hours+'时':'')+(days&&hours?'':mins+'分');
 }
 function close(){
  clearTimeout(timer);box.hidden=true;anchor=null;latest=null;updated='';
  hiddenTip?.classList.remove('astra-native-tip');hiddenTip=null;
 }
 function draw(values){
  if(!anchor||!anchor.isConnected||anchor.closest('[aria-expanded=true],[data-state=open][aria-haspopup]')){close();return}
  latest=values;
  if(Date.now()-received>60000||!items||items.some((v,i)=>v&&(v.at<=Date.now()||values[i]!=null&&Math.abs(v.left-values[i])>2)))request();
  if(!box.isConnected)document.body.append(box);
  const r=anchor.getBoundingClientRect(),stamp=[values,Math.floor(Date.now()/1000),waiting,r.left,r.top,innerWidth,innerHeight].join('/');
  if(updated===stamp)return;
  updated=stamp;
  rows.forEach(({row,bar,num,label,count},i)=>{
   const n=values[i];row.hidden=n==null;
   if(n!=null){bar.style.width=n+'%';num.textContent=n+'%';showTime(i,n,label,count)}
  });
  box.hidden=false;
  box.style.left=Math.max(8,Math.min(innerWidth-box.offsetWidth-8,r.right-box.offsetWidth))+'px';
  box.style.top=Math.max(8,r.top-box.offsetHeight-9)+'px';
 }
 function fromButton(el){
  return limits([el.getAttribute('aria-label')||'',el.getAttribute('aria-description')||''].join(' '));
 }
 function refresh(){
  if(document.documentElement.getAttribute('data-astra-off')==='1'||!anchor?.isConnected||document.hidden){close();return}
  for(const el of document.querySelectorAll(tipSelector)){
   if(el.closest('.thread-scroll-container,[data-turn-key],[role=menu],[role=dialog]'))continue;
   const area=el.getBoundingClientRect(),ar=anchor.getBoundingClientRect();
   if(!area.width||!area.height||area.height>155||Math.abs(area.bottom-ar.top)>105||Math.abs(area.left+area.width/2-ar.left-ar.width/2)>240)continue;
   const values=limits(el.innerText||el.textContent||'');
   if(!values)continue;
   const tip=el.closest('[data-radix-popper-content-wrapper],[role=tooltip],[data-slot=tooltip-content]')||el.parentElement;
   if(tip&&tip!==document.body&&tip.getBoundingClientRect().height<155&&!tip.contains(anchor)){
    if(hiddenTip!==tip)hiddenTip?.classList.remove('astra-native-tip');
    hiddenTip=tip;tip.classList.add('astra-native-tip');
   }
   draw(values);return;
  }
  hiddenTip?.classList.remove('astra-native-tip');hiddenTip=null;
  const values=fromButton(anchor);if(values)draw(values);
 }
 function enter(e){
  if(document.documentElement.getAttribute('data-astra-off')==='1'){if(anchor)close();return}
  const el=e.target.closest?.(q)||e.target.closest?.('button,[role=button]');
  if(!el||el===anchor||el.closest('.thread-scroll-container,[data-turn-key],.astra-meter'))return;
  const label=el.getAttribute('aria-label')||'';
  const r=el.getBoundingClientRect();
  const footer=r.left<Math.min(500,innerWidth*.55)&&r.bottom>innerHeight-105&&r.width<100&&r.height<=75;
  if(!footer&&!fromButton(el)&&!/^(?:用量|用戶用量|用法|额度|額度|使用情况|使用情況|使用量|使用限额|用量限制|Usage|Usage limits|Rate limits)$/i.test(label.trim()))return;
  close();anchor=el;
  function poll(){refresh();if(anchor)timer=setTimeout(poll,box.hidden?120:350)}
  timer=setTimeout(poll,100);
 }
 function leave(e){if(anchor&&anchor.contains(e.target)&&!anchor.contains(e.relatedTarget))close()}
 document.addEventListener('pointerover',enter,true);document.addEventListener('pointerout',leave,true);
 document.addEventListener('focusin',enter,true);document.addEventListener('focusout',leave,true);
 document.addEventListener('pointerdown',close,true);document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter')close()},true);
 window.addEventListener('blur',close);document.addEventListener('visibilitychange',close);
 window[key]=true;
})()
