(()=>{
 const key=Symbol.for('astra.muse.v6');
 if(window[key])return;
 const selector='.thread-scroll-container[data-mcp-app-scroll-host=true]';
 const mounted=new Map();
 function cleanup(host){
   const row=mounted.get(host);if(!row)return;
   row.window?.remove();
   row.title?.classList.remove('astra-has-window','astra-relative');
   row.wall.remove();host.classList.remove('astra-active');
   row.root.classList.remove('astra-holder','astra-static-position');
   row.path.forEach(p=>p.classList.remove('astra-through'));
   row.titlePath.forEach(p=>p.classList.remove('astra-title-path'));row.ob.disconnect();mounted.delete(host);
 }
 function place(host){
  const row=mounted.get(host);if(!row)return;
  const {wall,root}=row,a=host.getBoundingClientRect(),b=root.getBoundingClientRect();
  if(!host.isConnected||!wall.isConnected||!root.contains(host)||!b.width||!b.height){cleanup(host);return}
  root.classList.add('astra-holder');
  if(getComputedStyle(root).position==='static')root.classList.add('astra-static-position');
  row.path.forEach(p=>p.classList.add('astra-through'));
  row.titlePath.forEach(p=>p.classList.add('astra-title-path'));
  if(row.title&&row.window)row.title.classList.add('astra-has-window');
  const rx=root.offsetWidth/b.width,ry=root.offsetHeight/b.height;
  const top=row.title?.isConnected&&row.title.offsetHeight?Math.min(a.top,row.title.getBoundingClientRect().top):a.top;
  const box=[(a.left-b.left)*rx-root.clientLeft,(top-b.top)*ry-root.clientTop,a.width*rx,(a.bottom-top)*ry].map(v=>Math.round(v)+'px');
  const stamp=box.join(',');
  if(row.stamp!==stamp){
    row.stamp=stamp;
    [wall.style.left,wall.style.top,wall.style.width,wall.style.height]=box;
  }
  if(row.window){
   const pane=row.window;
   if(!pane.isConnected)row.title.append(pane);
   const src=wall.firstElementChild.getBoundingClientRect(),dest=pane.getBoundingClientRect();
   if(dest.width&&dest.height&&src.width&&src.height){
    const sx=pane.offsetWidth/dest.width,sy=pane.offsetHeight/dest.height;
    const values=[(src.left-dest.left)*sx,(src.top-dest.top)*sy,src.width*sx,src.height*sy].map(v=>v.toFixed(3)+'px');
    if(values.join()!==row.crop){
     row.crop=values.join();
     const style=pane.firstElementChild.style;
     [style.left,style.top,style.width,style.height]=values;
    }
   }
  }
  const ok=!!(wall.offsetWidth&&wall.offsetHeight&&wall.firstChild.offsetWidth&&wall.firstChild.offsetHeight);
  wall.toggleAttribute('data-ready',ok);host.classList.toggle('astra-active',ok);
 }
 function attach(){
  if(document.hidden)return;
  for(const h of mounted.keys())place(h);
  const titles=new Set();
  for(const host of document.querySelectorAll(selector)){
   if(!host.offsetWidth||!host.offsetHeight)continue;
   const a=host.getBoundingClientRect();
   let title=null,best=Infinity;
   for(const el of document.querySelectorAll('[data-pane-header-placement],[data-app-shell-header-toolbar],[data-pip-obstacle="app-shell-header"]')){
    const rect=el.getBoundingClientRect();
    if(rect.width<a.width*.69||rect.left<a.left-32||rect.right>a.right+35||rect.top>a.top+95||rect.bottom<a.top-12||rect.height<8||rect.height>140)continue;
    const distance=Math.abs(rect.left-a.left)+Math.abs(rect.right-a.right)+Math.abs(rect.top-a.top);
    if(distance<best){title=el;best=distance}
   }
   if(title)titles.add(title);
   if(mounted.has(host)){
    if(mounted.get(host).title===title)continue;
    cleanup(host);
   }
   const path=[],titlePath=[];let root=host.parentElement;
   while(root&&root!==document.body&&(!root.offsetHeight||!root.offsetWidth||getComputedStyle(root).display==='contents')){
    path.push(root);root=root.parentElement;
   }
   if(!root||root===document.body)continue;
   if(title&&!root.contains(title)){
    let shared=root;
    while(shared&&shared!==document.body&&(!shared.contains(title)||!shared.offsetHeight||!shared.offsetWidth))shared=shared.parentElement;
    if(shared&&shared!==document.body&&shared.getBoundingClientRect().width<a.width+100){
     while(root!==shared){path.push(root);root=root.parentElement}
    }
   }
   if(root.querySelector(':scope > .astra-wall'))continue;
   if(title&&root.contains(title)&&!host.contains(title)){
    for(let el=title.parentElement;el&&el!==root;el=el.parentElement)titlePath.push(el)
   }
   path.forEach(p=>p.classList.add('astra-through'));
   titlePath.forEach(p=>p.classList.add('astra-title-path'));
   root.classList.add('astra-holder');
   if(getComputedStyle(root).position==='static')root.classList.add('astra-static-position');
   const layer=(parent,style)=>{
    const el=document.createElement('div');el.className='astra-'+style;parent.append(el);return el;
   };
   const wall=document.createElement('div');
   wall.className='astra-wall';wall.inert=true;wall.setAttribute('aria-hidden','true');
   
   const field=layer(wall,'scene');
   const points=[[702,262],[403,496],[295,637],[542,281],[667,66],[1190,286],[659,815],[1719,815],[1190,1344],[1519,1545],[1834,328],[1998,713],[1874,771],[396,1450],[710,1619],[265,1117],[909,160],[1683,142],[1585,219],[2430,270],[1190,49],[845,606]];
   const stream=[[181,1145],[265,1182],[345,1234],[421,1270],[492,1319],[563,1375],[650,1451],[730,1523],[1742,403],[1805,361],[1870,312],[1939,281],[2005,266],[2100,245],[2229,231],[2310,199],[2405,157]];
   points.concat(stream).forEach(([x,y],i)=>{
    const dot=layer(field,'star'),little=i>=points.length;
    dot.style.left=(x/25.32)+'%';dot.style.top=(y/17.2)+'%';
    if(little)dot.classList.add('astra-trace');dot.style.width=(little?1.34:1.82+(i%5)*.15)+'%';
    dot.style.animationDuration=little?'5s':'16s';
    dot.style.animationDelay=-(little?5-(i-points.length)*.25:(i*.618034%1)*16)+'s';
   });
   layer(field,'moon');layer(field,'lamp');layer(field,'meteor');layer(field,'meteor second');
   for(let i=0;i<3;i++){
    layer(field,'dust').style.animationDelay=-i*.73+'s';
    const ember=layer(field,'steam');ember.style.left=(9+i*1.25)+'%';ember.style.animationDelay=-i*2.33+'s';
   }
   const ice=[[460,1175],[463,1190],[578,965],[399,733],[942,296],[730,387],[1150,229],[1480,523],[1639,1035],[2125,352],[2381,465],[2075,536],[1870,312],[1830,380],[1750,435],[1655,722],[1754,942],[1810,933],[1932,993],[1591,238],[2152,1260],[1513,1305],[582,1369],[315,1125],[192,1024],[1025,439],[252,711],[1401,1542]];
   ice.push([370,244],[707,185],[449,569],[506,125],[1350,108],[1450,246],[1560,348],[1997,336],[2242,264],[2350,152],[2450,315],[2021,592],[1880,834],[1782,1250],[1630,1361],[1311,1490],[865,1580],[502,1352],[337,1190],[140,1040],[728,878],[940,578],[1292,567],[1574,911]);
   ice.forEach(([x,y],i)=>{
     const star=layer(field,'star astra-ice');
     Object.assign(star.style,{left:x/25.32+'%',top:y/17.2+'%',width:(1.05+(i%6)*.18)+'%',animationDuration:(4.2+(i%7)*.55)+'s',animationDelay:-((i*1.327)%4.1)+'s'});
   });
   for(const k of ['orbit','orbit inner']){
    const ring=layer(field,k);
    for(let j=0;j<4;j++){const p=document.createElement('i');p.style.setProperty('--angle',(j*90+(k==='orbit'?0:32))+'deg');ring.append(p)}
   }
   layer(field,'arc');layer(field,'girl');layer(field,'frame');
   let pane=null;
   if(title){
    title.classList.add('astra-title','astra-has-window');
    if(getComputedStyle(title).position==='static')title.classList.add('astra-relative');
    pane=document.createElement('div');pane.className='astra-window';pane.inert=true;pane.setAttribute('aria-hidden','true');
    const crop=layer(pane,'scene');
    for(const child of field.children){
     if(child.matches('.astra-moon,.astra-lamp,.astra-frame,.astra-meteor')||
       (child.matches('.astra-star')&&parseFloat(child.style.top)<20))crop.append(child.cloneNode(true));
    }
    title.append(pane);
   }
   root.append(wall);
   const ob=new ResizeObserver(()=>place(host));
   mounted.set(host,{root,path,ob,wall,title,titlePath,window:pane});if(title)ob.observe(title);ob.observe(host);ob.observe(root);place(host);
  }
  for(const el of document.querySelectorAll('.astra-title'))if(!titles.has(el))el.classList.remove('astra-title');
  for(const el of titles)if(!el.parentElement.closest('.astra-title'))el.classList.add('astra-title');
 }
 attach();window[key]=setInterval(attach,1800);
 document.addEventListener('visibilitychange',attach);
})()
