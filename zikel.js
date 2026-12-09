/* Grimoire Aion 2 · entraînement au Zikel (Ludra P2), arène 3D + mini-carte.
   Timings repris de l'entraîneur coréen de la chaîne YouTube 굳손 (relevés image par image, 60 i/s).
   Coordonnées : arène carrée de 0 à 1 (x vers 3 h, y vers 6 h), Ludra en haut (12 h). En 3D : 1 unité = 1 m. */
(function(){
'use strict';
const FPS=60,T=f=>(f+281)/FPS;
const TL={
  show:[66,300,539,777].map(T),hide:[101,338,575,813].map(T),spark:[129,362,599,838].map(T),
  strip:[132,367,602,843].map(T),outside:[224,455,693,933].map(T),fadeEnd:[270,506,742,983].map(T),
  previews:[194,430,664,905].map(T),starts:[292,528,763,1004].map(T)
};
const CIRC=[[162,270,294,296,394],[328,435,459,461,551],[551,659,681,683,781],[774,885,908,909,1007]].map(([s,h,w,b,f])=>({
  show:T(s),lock:T(s+.6*(h-1-s)),full:T(h-1),hide:T(h),warn:T(w),burst:T(b),fade:T(f)}));
const L_M=58,WALK=7,DASH_M=5,DASH_S=.2,CIRC_R=2.7/L_M;
const LASER_R=.76,CONTACT=(LASER_R+.29)/L_M,COUNT=10;
const GAP=(1-2*CONTACT)/(COUNT-1)-2*LASER_R/L_M,SPACING=.85*GAP+2*LASER_R/L_M,HALF=1.21*GAP/2;
const TRAVEL=148/FPS,IGNITE=5/FPS;
const END=Math.max(...TL.starts)+TRAVEL+2;
const LANES=[0,-45,90,45].map((deg,i)=>{const a=deg*Math.PI/180,nx=-Math.sin(a),ny=Math.cos(a),o=[-.06,-.015,0,-.025][i];
  return {a,nx,ny,x:.5+o*nx,y:.5+o*ny}});
const inLane=(i,p)=>{const l=LANES[i];return Math.abs((p.x-l.x)*l.nx+(p.y-l.y)*l.ny)<=HALF};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bound=v=>clamp(v,.012,.988);
const W=v=>(v-.5)*L_M;
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let threeP=null;
const loadThree=()=>threeP||(threeP=window.THREE?Promise.resolve(window.THREE):new Promise((ok,ko)=>{const s=document.createElement('script');s.src=THREE_URL;s.async=true;s.onload=()=>window.THREE?ok(window.THREE):ko();s.onerror=ko;document.head.appendChild(s)}));
const rndGen=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}};

function mount(root,opt){
  const EN=!!(opt&&opt.EN),L=(f,e)=>EN?e:f;
  const DIRS=[[L('Bas','Bottom'),'6 h','↑'],[L('Gauche','Left'),'9 h','→'],[L('Droite','Right'),'3 h','←'],[L('Haut, côté Ludra','Top, Ludra side'),'12 h','↓']];
  const touch=matchMedia('(pointer:coarse)').matches;
  root.innerHTML=`<div class="zk">
  <div class="zk-stage" id="zkStage"><p class="zk-msg" id="zkMsg" aria-live="polite"></p>
   <div class="zk-hp" id="zkHp" role="meter" aria-label="${L('Points de vie','Health')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span>${L('PV','HP')}</span><div class="zk-hpbar"><u id="zkHpG"></u><i id="zkHpF"></i></div><b id="zkHpT">100 %</b></div>
   <div class="zk-view" id="zkView">
    <canvas id="zk3" tabindex="0" aria-label="${L("Arène 3D. Ludra est au nord (12 h). Déplace-toi avec Z Q S D ou en cliquant au sol, fais glisser pour tourner la caméra.","3D arena. Ludra is north (12 o'clock). Move with W A S D or by clicking the ground, drag to turn the camera.")}" hidden></canvas>
    <canvas id="zkCv" tabindex="0" aria-label="${L("Arène vue du dessus. Ludra est en haut.","Arena seen from above. Ludra is at the top.")}"></canvas>
    <div class="zk-flash" id="zkFlash"></div>
    <button type="button" class="zk-cam" id="zkCam" hidden>${L('Recentrer la caméra','Reset camera')}</button>
    <div class="zk-over" id="zkOver"><b id="zkOverT"></b><span id="zkOverS"></span><button type="button" class="btn pri" id="zkOverB"></button></div>
   </div>
   <button type="button" class="zk-dash" id="zkDash">Dash (5 m)</button></div>
  <aside class="zk-side">
   <div><div class="zk-timer"><b id="zkTime">00.00</b> / ${END.toFixed(2)} s</div><div class="zk-track"><i id="zkBar"></i></div></div>
   <div class="zk-ctl"><button type="button" class="btn pri" id="zkPlay"></button><button type="button" class="btn" id="zkReset">${L('Recommencer','Restart')}</button></div>
   <div class="zk-row"><span>${L('Vue','View')}</span><div class="seg" id="zkViewSeg" role="group" aria-label="${L('Vue','View')}"><button type="button" data-v="3d">${L('Arène 3D','3D arena')}</button><button type="button" data-v="top">${L('Dessus','Top')}</button></div></div>
   <div class="zk-row"><span>${L('Niveau','Level')}</span><div class="seg" id="zkMode" role="group" aria-label="${L('Niveau','Level')}"><button type="button" data-v="normal">Normal</button><button type="button" data-v="hard">${L('Difficile','Hard')}</button></div></div>
   <div class="zk-row"><span>${L('Vitesse','Speed')}</span><div class="seg" id="zkSpeed" role="group" aria-label="${L('Vitesse','Speed')}">${[.5,.75,1].map(v=>`<button type="button" data-v="${v}">×${EN?v:String(v).replace('.',',')}</button>`).join('')}</div></div>
   <label class="tg" id="zkLookL"${touch?' hidden':''}><input type="checkbox" id="zkLook"> ${L('Caméra à la souris (comme Aion 2)','Mouse-look camera (like Aion 2)')}</label>
   <label class="tg"><input type="checkbox" id="zkLoop"> ${L('Relancer automatiquement','Repeat automatically')}</label>
   <label class="tg"><input type="checkbox" id="zkPath" checked> ${L('Montrer la trajectoire des lasers','Show laser paths')}</label>
   <div><h4>${L('Ordre des lasers','Laser order')}</h4><ol class="zk-steps" id="zkSteps">${DIRS.map((d,i)=>`<li><span>${i+1} · ${d[0]} <small>${d[1]}</small></span><b>${d[2]}</b></li>`).join('')}</ol></div>
   <div><h4>${L('Tes essais','Your runs')}</h4><p class="zk-stats" id="zkStats"></p></div>
   <details${touch?'':' open'}><summary>${L('Commandes','Controls')}</summary><ul class="zk-keys">
    <li><kbd>Z Q S D</kbd> / <kbd>W A S D</kbd> ${L('ou flèches : avancer, reculer, pas de côté (par rapport à la caméra)','or arrows: move (relative to the camera)')}</li>
    <li>${L('Clic ou toucher au sol : y aller','Click or tap the ground: walk there')}</li>
    <li>${L('Glisser : tourner la caméra · molette : zoom','Drag: turn the camera · wheel: zoom')}</li>
    <li><kbd>${L('Maj','Shift')}</kbd> : dash (5 m)</li>
    <li><kbd>${L('Espace','Space')}</kbd> ${L(': lancer / pause',': start / pause')} · <kbd>R</kbd> ${L(': recommencer',': restart')}</li></ul></details>
  </aside></div>`;
  const $=id=>root.querySelector('#'+id),cv=$('zkCv'),c3=$('zk3'),g=cv.getContext('2d');
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
  let mode=ls('grimoire-zk-mode')==='hard'?'hard':'normal',speed=+(ls('grimoire-zk-speed')||1);if(![.5,.75,1].includes(speed))speed=1;
  let want3=ls('grimoire-zk-view')!=='top',no3=false;
  $('zkLoop').checked=ls('grimoire-zk-loop')==='1';$('zkPath').checked=ls('grimoire-zk-path')!=='0';$('zkLook').checked=ls('grimoire-zk-look')==='1';
  let stats={};try{stats=JSON.parse(ls('grimoire-zk-stats')||'{}')||{}}catch(e){stats={}}
  let state='ready',t=0,last=0,player,goal=null,dash=null,face=Math.PI,walkPh=0,held=new Set(),hits=[],hitKeys=new Set(),circles=[],flash=0,again=0,active=false,raf=0,hp=100,ghost=100,dead=null;
  const DMG={s:50,o:50,c:35,r:100};
  let camYaw=0,camTilt=.62,camDist=22,E=null;
  const v3=()=>want3&&!!E;

  function reset(run){t=0;player={x:.5,y:.66};goal=null;dash=null;face=Math.PI;walkPh=0;held.clear();hits=[];hitKeys=new Set();circles=[];flash=0;hp=100;ghost=100;dead=null;camYaw=0;state=run?'run':'ready';last=performance.now();sync();frame()}
  function sync(){
    $('zkPlay').textContent=({ready:L('▶ Lancer','▶ Start'),run:L('Pause','Pause'),pause:L('▶ Reprendre','▶ Resume'),done:L('▶ Rejouer','▶ Play again')})[state];
    root.querySelectorAll('#zkMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===mode));
    root.querySelectorAll('#zkSpeed button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===speed));
    root.querySelectorAll('#zkViewSeg button').forEach(b=>{b.setAttribute('aria-pressed',(b.dataset.v==='3d')===want3);if(b.dataset.v==='3d'){b.disabled=no3;b.title=no3?L('La 3D ne peut pas s\'afficher sur cet appareil.','3D cannot be shown on this device.'):''}});
    const ov=$('zkOver');ov.hidden=state==='run';
    if(state==='ready'){$('zkOverT').textContent='Zikel · Ludra P2';$('zkOverS').textContent=L("4 étapes. Reste hors de la bande quand elle explose, entre dedans avant l'explosion extérieure, puis passe entre les lasers. Un seul laser te tue, chaque autre erreur coûte 50 % de tes PV (35 % pour le cercle).","4 steps. Stay out of the band when it blows, get inside before the outer blast, then slip between the lasers. A single laser kills you, every other mistake costs 50% of your HP (35% for the circle).");$('zkOverB').textContent=L('▶ Lancer','▶ Start')}
    else if(state==='pause'){$('zkOverT').textContent=L('Pause','Paused');$('zkOverS').textContent='';$('zkOverB').textContent=L('▶ Reprendre','▶ Resume')}
    else if(state==='done'&&dead){$('zkOverT').textContent=L('Tu es mort','You died');
      $('zkOverS').innerHTML=hits.map(h=>`<span class="zk-h">${h.label} <small>${h.t.toFixed(2)} s · ${h.d>=100?L('mortel','lethal'):'−'+h.d+' %'}</small></span>`).join('');$('zkOverB').textContent=L('▶ Réessayer','▶ Try again')}
    else if(state==='done'){$('zkOverT').textContent=hits.length?L(`${hits.length} touche${hits.length>1?'s':''}`,`${hits.length} hit${hits.length>1?'s':''}`):L('Sans dégât !','No damage!');
      $('zkOverS').innerHTML=hits.length?hits.map(h=>`<span class="zk-h">${h.label} <small>${h.t.toFixed(2)} s · −${h.d} %</small></span>`).join('')+`<span>${L(`Survécu avec ${hp} % de PV.`,`Survived with ${hp}% HP.`)}</span>`:L('Les 4 étapes passées proprement.','All 4 steps cleared.');$('zkOverB').textContent=L('▶ Rejouer','▶ Play again')}
    const st=stats[mode]||{n:0,ok:0,streak:0,best:0};
    $('zkStats').innerHTML=`${L('Essais :','Runs:')} <b>${st.n}</b> · ${L('sans dégât :','clean:')} <b>${st.ok}</b> · ${L('série :','streak:')} <b>${st.streak}</b> · ${L('record :','best:')} <b>${st.best}</b> <small>(${mode==='hard'?L('difficile','hard'):'normal'})</small>`;
    $('zkDash').hidden=state!=='run';$('zkCam').hidden=!v3()||state!=='run';$('zkLookL').hidden=touch||!v3()}
  function msg(){
    if(state==='ready')return L('Lance quand tu es prêt. Tu peux aussi appuyer sur Espace.','Start when ready. You can also press Space.');
    if(state==='done'&&dead)return L(`Mort : ${dead}.`,`Dead: ${dead}.`);
    if(state==='done')return hits.length?L('Regarde ce qui t\'a touché, puis rejoue.','Check what hit you, then try again.'):L('Parfait. Essaie en Difficile ou à vitesse ×1.','Perfect. Try Hard mode or ×1 speed.');
    const k=TL.show.reduce((a,s,i)=>t>=s-1.2?i:a,0);
    if(t<TL.show[0]-1.2)return L('Ludra s\'envole loin de l\'arène…','Ludra flies away from the arena…');
    if(mode==='hard'){const c=CIRC.find(c=>t>=c.lock&&t<c.burst);if(c)return L('Le cercle sous toi est figé : sors-en (Maj pour dasher).','The circle under you is locked: get out (Shift to dash).')}
    if(t<TL.show[k])return L(`Étape ${k+1} : regarde où la bande va apparaître.`,`Step ${k+1}: watch where the band appears.`);
    if(t<TL.strip[k])return L('Retiens la bande et reste dehors : elle va exploser.','Remember the band and stay out: it is about to blow.');
    if(t<TL.outside[k])return L('Elle a explosé : entre dans la bande, tu as le temps.','It blew: walk into the band, you have time.');
    if(t<TL.starts[k]+TRAVEL)return L(`Lasers depuis ${['le bas (6 h)','la gauche (9 h)','la droite (3 h)','le haut (12 h)'][k]} : place-toi entre deux rayons.`,`Lasers from the ${['bottom (6)','left (9)','right (3)','top (12)'][k]}: stand between two beams.`);
    return L('Prépare l\'étape suivante.','Get ready for the next step.')}

  /* ---------- simulation ---------- */
  const KEYS={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
  function hit(key,label){if(hitKeys.has(key)||hp<=0)return;hitKeys.add(key);const d=DMG[key[0]];hits.push({label,t,d});flash=1;hp=Math.max(0,hp-d);if(!hp)dead=label}
  function intent(){let x=0,y=0;for(const k of held){const v=KEYS[k];x+=v[0];y+=v[1]}
    if((x||y)&&v3()){const c=Math.cos(camYaw),s=Math.sin(camYaw);return [x*c+y*s,-x*s+y*c]}
    if(!x&&!y&&goal)return [goal.x-player.x,goal.y-player.y];return [x,y]}
  function startDash(){if(state!=='run'||dash)return;const [x,y]=intent(),n=Math.hypot(x,y);const dx=n>1e-5?x/n:Math.sin(face),dy=n>1e-5?y/n:Math.cos(face);goal=null;dash={dx,dy,left:DASH_M/L_M}}
  function move(dt){
    const [x,y]=dash?[dash.dx,dash.dy]:intent(),n=Math.hypot(x,y);if(!n)return;
    let s=dt*WALK/L_M;
    if(dash){s=Math.min(dash.left,dt*DASH_M/(DASH_S*L_M));dash.left-=s;if(dash.left<1e-9)dash=null}
    else if(goal){s=Math.min(s,n);if(n<.002)goal=null}
    if(s>1e-7){face=Math.atan2(x,y);walkPh+=s*L_M*1.7}
    player.x=bound(player.x+x/n*s);player.y=bound(player.y+y/n*s)}
  function ray(i,j,time){const age=time-TL.starts[i],d=mode==='hard'?IGNITE:0;if(age<d-1e-8||age>TRAVEL+1e-8)return null;
    const p=clamp((age-d)/(TRAVEL-d),0,1),a=.5+(j-(COUNT-1)/2)*SPACING;return [{x:a,y:1-p},{x:p,y:a},{x:1-p,y:a},{x:a,y:p}][i]}
  function step(dt){
    const prev=t,fx=player.x,fy=player.y;t=Math.min(END,t+dt);move(t-prev);
    if(mode==='hard')CIRC.forEach((c,i)=>{
      if(prev<c.lock&&t>=c.lock){const f=(c.lock-prev)/Math.max(1e-6,t-prev);circles[i]={x:fx+(player.x-fx)*f,y:fy+(player.y-fy)*f}}
      const o=circles[i];if(o&&prev<c.burst&&t>=c.burst&&Math.hypot(player.x-o.x,player.y-o.y)<=CIRC_R)hit('c'+i,L(`Cercle sous les pieds (étape ${i+1})`,`Circle under your feet (step ${i+1})`))});
    for(let i=0;i<4;i++){const ins=inLane(i,player);
      if(prev<TL.strip[i]&&t>=TL.strip[i]&&ins)hit('s'+i,L(`Dans la bande quand elle explose (étape ${i+1})`,`Inside the band when it blew (step ${i+1})`));
      if(prev<TL.outside[i]&&t>=TL.outside[i]&&!ins)hit('o'+i,L(`Hors de la bande à l'explosion extérieure (étape ${i+1})`,`Outside the band at the outer blast (step ${i+1})`));
      for(let j=0;j<COUNT;j++){const r=ray(i,j,t);if(r&&Math.hypot(player.x-r.x,player.y-r.y)<CONTACT)hit('r'+i,L(`Lasers ${['du bas','de gauche','de droite','du haut'][i]} (étape ${i+1})`,`Lasers from the ${['bottom','left','right','top'][i]} (step ${i+1})`))}}
    if(hp<=0||t>=END){state='done';held.clear();goal=null;const st=stats[mode]||{n:0,ok:0,streak:0,best:0};st.n++;if(!hits.length){st.ok++;st.streak++;st.best=Math.max(st.best,st.streak)}else st.streak=0;stats[mode]=st;ls('grimoire-zk-stats',JSON.stringify(stats));
      again=$('zkLoop').checked?performance.now()+1600:0;unlock();sync()}}
  function loop(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(function f(now){
    if(!active)return;
    const real=Math.min(.05,(now-last)/1000),dt=real*speed;last=now;
    if(state==='run')step(dt);
    flash=Math.max(0,flash-real*2.2);
    if(state==='done'&&again&&now>=again){again=0;reset(true)}
    frame(now);raf=requestAnimationFrame(f)})}
  function frame(now){
    draw();if(v3())render3((now||performance.now())/1000);
    $('zkTime').textContent=t.toFixed(2).padStart(5,'0');$('zkBar').style.width=(t/END*100)+'%';$('zkMsg').textContent=msg();
    $('zkFlash').style.opacity=flash.toFixed(3);
    ghost=ghost>hp?Math.max(hp,ghost-.9):hp;$('zkHpF').style.width=hp+'%';$('zkHpG').style.width=ghost+'%';$('zkHpT').textContent=hp+' %';$('zkHp').setAttribute('aria-valuenow',hp);$('zkHp').className='zk-hp'+(hp<=0?' ko':hp<=50?' low':'');
    const k=state==='ready'?-1:TL.show.reduce((a,s,i)=>t>=s-1.2?i:a,0);root.querySelectorAll('#zkSteps li').forEach((li,i)=>{li.classList.toggle('on',i===k&&state!=='done');li.classList.toggle('ok',state!=='ready'&&(i<k||state==='done'))})}

  /* ---------- mise en page ---------- */
  let S=600,P=40,A=520,dpr=1;
  function resize(){const st=$('zkStage'),pad=st.clientWidth<600?8:16,w=Math.max(240,st.clientWidth-pad),hd=(document.querySelector('.top')||{}).offsetHeight||0,avail=Math.max(280,innerHeight-hd-110);
    dpr=Math.min(2,devicePixelRatio||1);const vw=$('zkView');const is3=v3();
    c3.hidden=!is3;cv.classList.toggle('mini',is3);
    if(is3){const h=Math.round(Math.min(avail,w*(w<600?1.1:.62)));vw.style.width=w+'px';vw.style.height=h+'px';E.r.setPixelRatio(dpr);E.r.setSize(w,h,false);c3.style.width=w+'px';c3.style.height=h+'px';E.cam.aspect=w/h;E.cam.updateProjectionMatrix();S=Math.round(clamp(w*.24,104,190))}
    else{S=Math.floor(Math.min(w,avail));vw.style.width=vw.style.height=S+'px'}
    cv.style.width=cv.style.height=S+'px';cv.width=cv.height=Math.round(S*dpr);P=is3?Math.round(S*.05):Math.round(S*.075);A=S-2*P;frame()}

  /* ---------- vue du dessus / mini-carte ---------- */
  const X=v=>P+v*A,Yp=v=>P+v*A;
  function band(i,w,fill,stroke){const l=LANES[i];g.save();g.translate(X(l.x),Yp(l.y));g.rotate(l.a);g.fillStyle=fill;g.fillRect(-A*1.5,-w*A,A*3,2*w*A);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;for(const s of [-1,1]){g.beginPath();g.moveTo(-A*1.5,s*w*A);g.lineTo(A*1.5,s*w*A);g.stroke()}}g.restore()}
  function lightning(i,alpha,seed){const l=LANES[i];g.save();g.translate(X(l.x),Yp(l.y));g.rotate(l.a);g.globalAlpha=alpha;g.lineJoin='round';
    for(const [w,c] of [[5,'#b54cff'],[1.6,'#fff2ff']]){const rnd=rndGen(seed);g.beginPath();g.moveTo(-A*1.5,0);for(let x=-A*1.5;x<A*1.5;x+=A/40)g.lineTo(x,(rnd()-.5)*HALF*A*1.3);g.lineWidth=v3()?w*.5:w;g.strokeStyle=c;g.shadowColor='#c060ff';g.shadowBlur=w>2?14:0;g.stroke()}
    g.restore()}
  function draw(){
    const mini=v3();
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,S,S);
    if(!mini){g.font=`600 ${Math.max(11,S*.022)}px system-ui,sans-serif`;g.fillStyle='#a79fb3';g.textAlign='center';g.textBaseline='middle';
      g.fillText(t>2.6?'Ludra · 12 h':'12 h',S/2,P*.5);g.fillText('6 h',S/2,S-P*.5);g.fillText('9 h',P*.5,S/2);g.fillText('3 h',S-P*.5,S/2)}
    g.save();g.beginPath();g.rect(P,P,A,A);g.clip();
    const bg=g.createRadialGradient(S/2,S/2,A*.05,S/2,S/2,A*.75);bg.addColorStop(0,mini?'rgba(42,34,52,.92)':'#2a2234');bg.addColorStop(1,mini?'rgba(23,19,29,.92)':'#17131d');g.fillStyle=bg;g.fillRect(P,P,A,A);
    g.strokeStyle='rgba(185,150,210,.08)';g.lineWidth=1;for(let k=1;k<8;k++){g.beginPath();g.moveTo(X(k/8),P);g.lineTo(X(k/8),P+A);g.moveTo(P,Yp(k/8));g.lineTo(P+A,Yp(k/8));g.stroke()}
    for(let i=0;i<4;i++){
      if(t>=TL.show[i]&&t<TL.hide[i]){const u=clamp((t-TL.show[i])/(TL.hide[i]-TL.show[i]),0,1),sp=HALF*(.18+.82*(1-Math.pow(1-u,2)));band(i,sp,'rgba(255,139,56,.28)','#ffb26a');band(i,HALF,'rgba(0,0,0,0)','rgba(234,118,44,.55)')}
      if(t>=TL.spark[i]&&t<TL.fadeEnd[i]){const age=t-TL.strip[i],rise=t<TL.strip[i]?.4:1,fade=1-clamp((age-.25)/(TL.fadeEnd[i]-TL.strip[i]),0,1);
        band(i,HALF,`rgba(70,14,110,${.7*rise*fade+ .15})`,`rgba(200,170,220,${.6*fade+.2})`);lightning(i,rise*fade,313+Math.floor(Math.max(0,age)*20)*1877)}
      if(t>=TL.outside[i]&&t<TL.fadeEnd[i]+.3){const age=t-TL.outside[i],a=Math.exp(-age*4.2);const l=LANES[i];g.save();g.translate(X(l.x),Yp(l.y));g.rotate(l.a);g.beginPath();g.rect(-A*2,-A*2,A*4,A*2-HALF*A);g.rect(-A*2,HALF*A,A*4,A*2-HALF*A);g.clip();g.rotate(-l.a);g.translate(-X(l.x),-Yp(l.y));g.fillStyle=`rgba(225,245,255,${.85*a})`;g.fillRect(P,P,A,A);g.fillStyle=`rgba(110,170,255,${.35*a})`;g.fillRect(P,P,A,A);g.restore()}
      if(t>=TL.previews[i]&&t<TL.starts[i]+TRAVEL+.1){
        for(let j=0;j<COUNT;j++){const a=.5+(j-(COUNT-1)/2)*SPACING,ends=[[a,1,a,0],[0,a,1,a],[1,a,0,a],[a,0,a,1]][i];
          if($('zkPath').checked&&t<TL.starts[i]){g.save();g.setLineDash([4,6]);g.strokeStyle='rgba(222,170,255,.28)';g.lineWidth=1;g.beginPath();g.moveTo(X(ends[0]),Yp(ends[1]));g.lineTo(X(ends[2]),Yp(ends[3]));g.stroke();g.restore()}
          const r=ray(i,j,t);
          if(!r&&t<TL.starts[i]){g.fillStyle='#e4b8ff';g.beginPath();g.arc(X(ends[0]),Yp(ends[1]),Math.max(2,A*.007),0,7);g.fill()}
          if(r){const rr=CONTACT*A,gl=g.createRadialGradient(X(r.x),Yp(r.y),0,X(r.x),Yp(r.y),rr*2.4);gl.addColorStop(0,'#fff4ff');gl.addColorStop(.35,'#e6a2ff');gl.addColorStop(1,'rgba(187,83,255,0)');g.fillStyle=gl;g.beginPath();g.arc(X(r.x),Yp(r.y),rr*2.4,0,7);g.fill();
            const d=[[0,1],[-1,0],[1,0],[0,-1]][i];g.strokeStyle='rgba(237,186,255,.7)';g.lineWidth=rr*.9;g.beginPath();g.moveTo(X(r.x),Yp(r.y));g.lineTo(X(r.x+d[0]*.07),Yp(r.y+d[1]*.07));g.stroke()}}}}
    if(mode==='hard')CIRC.forEach((c,i)=>{
      if(t>=c.show&&t<c.hide){const o=t<c.lock?player:circles[i];if(!o)return;const u=clamp((t-c.show)/(c.full-c.show),0,1),r=CIRC_R*A;
        g.fillStyle='rgba(197,123,51,.18)';g.beginPath();g.arc(X(o.x),Yp(o.y),r,0,7);g.fill();g.strokeStyle=t>=c.lock?'#ff7a4a':'#ffb267';g.lineWidth=2;g.stroke();
        g.fillStyle='rgba(255,171,73,.35)';g.beginPath();g.arc(X(o.x),Yp(o.y),r*u,0,7);g.fill()}
      const o=circles[i];if(o&&t>=c.warn&&t<c.fade){const age=t-c.burst,r=CIRC_R*A;if(age<0){g.strokeStyle='#ff7a4a';g.lineWidth=2;g.beginPath();g.arc(X(o.x),Yp(o.y),r,0,7);g.stroke()}
        else{const a=clamp(1-age/(c.fade-c.burst),0,1);g.fillStyle=`rgba(163,75,220,${.45*a})`;g.beginPath();g.arc(X(o.x),Yp(o.y),r,0,7);g.fill();g.strokeStyle=`rgba(246,172,255,${a})`;g.lineWidth=3;g.stroke()}}});
    g.restore();
    g.strokeStyle='#8f7aa3';g.lineWidth=mini?1.5:2;g.strokeRect(P,P,A,A);
    if(mini){g.fillStyle='#f4d5ab';g.font=`700 ${Math.max(9,S*.06)}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='top';g.fillText('12 h',S/2,P+3)}
    else{/* Ludra */
      const el=t-.2,ph=(o,d)=>{const u=clamp((el-o)/d,0,1);return u*u*(3-2*u)},ret=ph(.36,1.85),bz=-3-(L_M/2+1)*ret,by=Yp(.5+bz/L_M);
      if(ret<.98){g.save();g.translate(S/2,by);const sc=A/560;g.scale(sc,sc);g.globalAlpha=.9*(1-ret);g.fillStyle='#a282ba';g.beginPath();
      [[-68,-15],[-39,-10],[-22,0],[-7,2],[-5,-10],[0,-3],[6,-11],[8,2],[22,0],[39,-10],[68,-15],[49,1],[53,-7],[29,9],[18,8],[0,20],[-18,8],[-29,9],[-53,-7],[-49,1]].forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.restore();
        g.fillStyle=`rgba(244,213,171,${1-ret})`;g.font=`700 ${Math.max(12,S*.026)}px system-ui,sans-serif`;g.fillText('Ludra',S/2,by-A*.05)}}
    /* joueur (+ champ de vision de la caméra sur la mini-carte) */
    if(mini){const fx=-Math.sin(camYaw),fy=-Math.cos(camYaw),sx=-fy,sy=fx,R=A*.22;g.fillStyle='rgba(157,252,229,.12)';g.beginPath();g.moveTo(X(player.x),Yp(player.y));
      g.lineTo(X(player.x)+(fx+sx*.62)*R,Yp(player.y)+(fy+sy*.62)*R);g.lineTo(X(player.x)+(fx-sx*.62)*R,Yp(player.y)+(fy-sy*.62)*R);g.closePath();g.fill()}
    g.save();g.translate(X(player.x),Yp(player.y));g.rotate(Math.PI-face);const pr=mini?Math.max(5,A*.04):Math.max(7,A*.02);g.shadowColor=flash>.1?'#ff514d':'#63ffe6';g.shadowBlur=10;g.fillStyle=flash>.1?'#ff6b5e':'#9dfce5';
    g.beginPath();g.moveTo(0,-pr);g.lineTo(pr*.72,pr*.62);g.lineTo(0,pr*.3);g.lineTo(-pr*.72,pr*.62);g.closePath();g.fill();g.restore();
    if(goal&&state==='run'&&!mini){g.strokeStyle='rgba(157,252,229,.5)';g.lineWidth=1.5;g.beginPath();g.arc(X(goal.x),Yp(goal.y),pr*.6,0,7);g.stroke()}
  }

  /* ---------- arène 3D ---------- */
  function build3(T3){
    let r;try{r=new T3.WebGLRenderer({canvas:c3,antialias:true})}catch(e){return null}
    r.localClippingEnabled=true;r.setClearColor(0x0c0a11);
    const sc=new T3.Scene();sc.fog=new T3.Fog(0x0c0a11,60,160);
    const cam=new T3.PerspectiveCamera(57,1,.1,400);
    sc.add(new T3.HemisphereLight(0xd8ccf0,0x1b1424,.95));const dl=new T3.DirectionalLight(0xffe2bf,.7);dl.position.set(-25,45,30);sc.add(dl);
    const H=L_M/2,V=(x,y,z)=>new T3.Vector3(x,y,z);
    const clip=[new T3.Plane(V(1,0,0),H),new T3.Plane(V(-1,0,0),H),new T3.Plane(V(0,0,1),H),new T3.Plane(V(0,0,-1),H)];
    const basic=(color,op,add)=>new T3.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,side:T3.DoubleSide,clippingPlanes:clip,blending:add?T3.AdditiveBlending:T3.NormalBlending});
    const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new T3.CanvasTexture(c)};
    const flat=(parent,w,d,mat,y)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);return m};
    /* sol */
    const ground=new T3.Mesh(new T3.PlaneGeometry(500,500),new T3.MeshStandardMaterial({color:0x110e16,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.2;sc.add(ground);
    const base=new T3.Mesh(new T3.BoxGeometry(L_M+1,1.2,L_M+1),new T3.MeshStandardMaterial({color:0x2b2333,roughness:.95}));base.position.y=-.61;sc.add(base);
    const ftx=tex(1024,1024,(c,w)=>{c.fillStyle='#1d1825';c.fillRect(0,0,w,w);const gr=c.createRadialGradient(w/2,w/2,w*.04,w/2,w/2,w*.72);gr.addColorStop(0,'rgba(78,62,98,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,w,w);
      const rnd=rndGen(7);for(let k=0;k<3000;k++){c.fillStyle=`rgba(255,255,255,${rnd()*.03})`;c.fillRect(rnd()*w,rnd()*w,3,3)}
      for(let k=0;k<=16;k++){c.strokeStyle=k%2?'rgba(190,160,220,.06)':'rgba(190,160,220,.14)';c.lineWidth=k%2?1.5:3;const p=k*w/16;c.beginPath();c.moveTo(p,0);c.lineTo(p,w);c.moveTo(0,p);c.lineTo(w,p);c.stroke()}
      c.strokeStyle='rgba(212,168,90,.24)';c.lineWidth=4;[.13,.25,.265].forEach(q=>{c.beginPath();c.arc(w/2,w/2,w*q,0,7);c.stroke()});
      for(let k=0;k<12;k++){const a=k*Math.PI/6;c.beginPath();c.moveTo(w/2+Math.cos(a)*w*.13,w/2+Math.sin(a)*w*.13);c.lineTo(w/2+Math.cos(a)*w*.25,w/2+Math.sin(a)*w*.25);c.stroke()}});
    ftx.anisotropy=r.capabilities.getMaxAnisotropy();
    const floor=new T3.Mesh(new T3.PlaneGeometry(L_M,L_M),new T3.MeshStandardMaterial({map:ftx,roughness:.9,metalness:.05}));floor.rotation.x=-Math.PI/2;sc.add(floor);
    const rimM=new T3.MeshBasicMaterial({color:0x8f7aa3});[[0,-H,L_M+.2,.16],[0,H,L_M+.2,.16],[-H,0,.16,L_M+.2],[H,0,.16,L_M+.2]].forEach(([x,z,w,d])=>{const m=new T3.Mesh(new T3.BoxGeometry(w,.1,d),rimM);m.position.set(x,.05,z);sc.add(m)});
    const pil=new T3.MeshStandardMaterial({color:0x3a2f45,roughness:.8,emissive:0x120a1c});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const m=new T3.Mesh(new T3.CylinderGeometry(.9,1.1,7,8),pil);m.position.set(a*(H+2.5),2.3,b*(H+2.5));sc.add(m);
      const f=new T3.Sprite(new T3.SpriteMaterial({map:glowTex(),color:0xd4a85a,transparent:true,depthWrite:false,blending:T3.AdditiveBlending}));f.scale.set(3,3,1);f.position.set(a*(H+2.5),6.2,b*(H+2.5));sc.add(f)});
    function glowTex(){return glowTex.t||(glowTex.t=tex(128,128,(c,w)=>{const gr=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,250,255,1)');gr.addColorStop(.22,'rgba(240,180,255,.95)');gr.addColorStop(.55,'rgba(176,80,255,.35)');gr.addColorStop(1,'rgba(120,40,220,0)');c.fillStyle=gr;c.fillRect(0,0,w,w)}))}
    const label=(txt,x,z,col)=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:tex(512,128,(c,w,h)=>{c.font='600 64px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,w/2,h/2)}),transparent:true,depthWrite:false}));s.scale.set(13,3.25,1);s.position.set(x,2.4,z);sc.add(s)};
    label('12 h · Ludra',0,-H-4,'#f4d5ab');label('6 h',0,H+4,'#c9c0d4');label('9 h',-H-4,0,'#c9c0d4');label('3 h',H+4,0,'#c9c0d4');
    /* bandes */
    const LEN=L_M*1.6,hw=HALF*L_M;
    const ribbon=n=>{const gg=new T3.BufferGeometry();gg.setAttribute('position',new T3.BufferAttribute(new Float32Array((n+1)*6),3));const idx=[];for(let k=0;k<n;k++){const a=2*k;idx.push(a,a+1,a+2,a+1,a+3,a+2)}gg.setIndex(idx);return gg};
    const lanes=LANES.map(l=>{const grp=new T3.Group();grp.position.set(W(l.x),0,W(l.y));grp.rotation.y=-l.a;sc.add(grp);
      const o={grp,key:-1};
      o.amber=flat(grp,LEN,1,basic(0xff8b38,.3),.03);o.aE=[flat(grp,LEN,.16,basic(0xffb26a,.95),.035),flat(grp,LEN,.16,basic(0xffb26a,.95),.035)];
      o.dim=[-1,1].map(s=>{const m=flat(grp,LEN,.1,basic(0xea762c,.55),.033);m.position.z=s*hw;return m});
      o.purple=flat(grp,LEN,2*hw,basic(0x46106e,.6),.05);o.pE=[-1,1].map(s=>{const m=flat(grp,LEN,.14,basic(0xc8aadc,.7),.055);m.position.z=s*hw;return m});
      o.bolt=[[0xb54cff,.36,false],[0xfff2ff,.1,false],[0xb54cff,.36,true],[0xfff2ff,.1,true]].map(([c,w,vert])=>{const m=new T3.Mesh(ribbon(60),basic(c,1,true));m.frustumCulled=false;m.userData={w,vert};grp.add(m);return m});
      o.out=[-1,1].map(s=>{const m=flat(grp,LEN,L_M*1.3,basic(0xe1f5ff,.8),.09);m.position.z=s*(hw+L_M*.65);return m});
      o.wall=[-1,1].map(s=>{const m=new T3.Mesh(new T3.BoxGeometry(LEN,5,L_M*1.3),basic(0x8fbfff,.3,true));m.position.set(0,2.5,s*(hw+L_M*.65));grp.add(m);return m});
      return o});
    const setBolt=(o,seed)=>{for(const m of o.bolt){const p=m.geometry.attributes.position.array,n=p.length/6-1,rnd=rndGen(seed),{w,vert}=m.userData;
      for(let k=0;k<=n;k++){const x=-LEN/2+k*LEN/n,z=(rnd()-.5)*hw*1.3,y=.25+rnd()*.7,q=k*6;if(vert)p.set([x,y-w*1.6,z,x,y+w*1.6,z],q);else p.set([x,.12,z-w,x,.12,z+w],q)}
      m.geometry.attributes.position.needsUpdate=true}};
    /* lasers */
    const trailM=basic(0xd58cff,.55,true),glowM=basic(0xd58cff,.3,true),orbM=new T3.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:T3.AdditiveBlending}),markM=new T3.SpriteMaterial({map:glowTex(),color:0xe4b8ff,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,opacity:.8});
    const pathM=new T3.LineDashedMaterial({color:0xdeaaff,dashSize:1,gapSize:1.3,transparent:true,opacity:.4,depthWrite:false});
    const BACK=[[0,1],[-1,0],[1,0],[0,-1]];
    const rays=[0,1,2,3].map(i=>[...Array(COUNT)].map((_,j)=>{const a=.5+(j-(COUNT-1)/2)*SPACING,ends=[[a,1,a,0],[0,a,1,a],[1,a,0,a],[a,0,a,1]][i];
      const orb=new T3.Sprite(orbM);orb.scale.set(3.4,3.4,1);sc.add(orb);
      const trail=new T3.Mesh(new T3.CylinderGeometry(.42,.06,6,10,1,true),trailM);trail.quaternion.setFromUnitVectors(V(0,1,0),V(-BACK[i][0],0,-BACK[i][1]));sc.add(trail);
      const glow=new T3.Mesh(new T3.CircleGeometry(CONTACT*L_M,24),glowM);glow.rotation.x=-Math.PI/2;sc.add(glow);
      const mark=new T3.Sprite(markM);mark.scale.set(1.6,1.6,1);mark.position.set(W(ends[0]),1.1,W(ends[1]));sc.add(mark);
      const path=new T3.Line(new T3.BufferGeometry().setFromPoints([V(W(ends[0]),.07,W(ends[1])),V(W(ends[2]),.07,W(ends[3]))]),pathM);path.computeLineDistances();sc.add(path);
      return {orb,trail,glow,mark,path}}));
    /* cercles (difficile) */
    const circ=CIRC.map(()=>{const grp=new T3.Group();sc.add(grp);const R=CIRC_R*L_M,o={grp};
      o.base=flat(grp,1,1,basic(0xc57b33,.2),.06);o.base.geometry=new T3.CircleGeometry(R,40);
      o.ring=new T3.Mesh(new T3.RingGeometry(R-.16,R,56),basic(0xffb267,.95));o.ring.rotation.x=-Math.PI/2;o.ring.position.y=.065;grp.add(o.ring);
      o.fill=new T3.Mesh(new T3.CircleGeometry(R,40),basic(0xffab49,.35));o.fill.rotation.x=-Math.PI/2;o.fill.position.y=.07;grp.add(o.fill);
      o.burst=new T3.Mesh(new T3.CylinderGeometry(R,R,3,40,1,true),basic(0xb46bff,.4,true));o.burst.position.y=1.5;grp.add(o.burst);
      return o});
    /* joueur */
    const pl=new T3.Group();sc.add(pl);
    const pm=new T3.MeshStandardMaterial({color:0x9dfce5,emissive:0x1d6b5e,roughness:.5});
    const body=new T3.Mesh(new T3.CylinderGeometry(.28,.36,1,16),pm);body.position.y=1.05;pl.add(body);
    const head=new T3.Mesh(new T3.SphereGeometry(.25,16,12),pm);head.position.y=1.78;pl.add(head);
    const nose=new T3.Mesh(new T3.ConeGeometry(.13,.45,12),new T3.MeshBasicMaterial({color:0xffffff}));nose.rotation.x=Math.PI/2;nose.position.set(0,1.2,.42);pl.add(nose);
    const legs=[-1,1].map(s=>{const lg=new T3.Group();lg.position.set(s*.14,.6,0);const m=new T3.Mesh(new T3.CylinderGeometry(.09,.08,.6,8),pm);m.position.y=-.3;lg.add(m);pl.add(lg);return lg});
    const pRing=new T3.Mesh(new T3.RingGeometry(.48,.6,40),new T3.MeshBasicMaterial({color:0x63ffe6,transparent:true,opacity:.75,depthWrite:false}));pRing.rotation.x=-Math.PI/2;pRing.position.y=.04;pl.add(pRing);
    const goalM=new T3.Mesh(new T3.RingGeometry(.3,.42,32),new T3.MeshBasicMaterial({color:0x9dfce5,transparent:true,opacity:.6,depthWrite:false}));goalM.rotation.x=-Math.PI/2;goalM.position.y=.04;sc.add(goalM);
    /* Ludra */
    const lu=new T3.Group();sc.add(lu);
    const lm=new T3.MeshStandardMaterial({color:0x5b3d78,emissive:0x230b3b,roughness:.6,metalness:.25}),wm=new T3.MeshStandardMaterial({color:0x7a55a0,emissive:0x2a0f48,roughness:.75,side:T3.DoubleSide});
    const part=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T3.Mesh(geo,mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);lu.add(m);return m};
    part(new T3.SphereGeometry(1,24,16),lm,0,0,0,1.9,1.5,4.2);
    const neck=part(new T3.CylinderGeometry(.6,1,3.6,12),lm,0,1.1,3.9);neck.rotation.x=1.1;
    part(new T3.SphereGeometry(1,18,12),lm,0,2.3,5.6,.85,.7,1.5);
    [-1,1].forEach(s=>{const h=part(new T3.ConeGeometry(.18,1.3,8),new T3.MeshStandardMaterial({color:0xd9c9b0,roughness:.5}),s*.45,3.05,5.0);h.rotation.x=-.7;
      part(new T3.SphereGeometry(.13,8,6),new T3.MeshBasicMaterial({color:0xffcf6e}),s*.42,2.5,6.75)});
    const tail=part(new T3.ConeGeometry(.9,8,10),lm,0,-.1,-7.5);tail.rotation.x=-Math.PI/2;
    const wingShape=new T3.Shape();[[0,0],[3,1.6],[9,3.2],[15,1.2],[12.5,-1],[10.5,-.4],[8.5,-2.6],[6.5,-1.2],[4.2,-3],[2.2,-1.6]].forEach(([x,y],k)=>k?wingShape.lineTo(x,y):wingShape.moveTo(x,y));
    const wings=[-1,1].map(s=>{const wg=new T3.Group();wg.position.set(s*1.4,.9,.8);const m=new T3.Mesh(new T3.ShapeGeometry(wingShape),wm);m.rotation.x=-Math.PI/2;m.scale.x=s;wg.add(m);lu.add(wg);return wg});
    lu.scale.setScalar(.9);
    return {r,sc,cam,lanes,setBolt,rays,circ,pl,pm,legs,goalM,lu,wings,ray:new T3.Raycaster(),plane:new T3.Plane(V(0,1,0),0),T3};
  }
  function render3(time){
    const {lanes,rays,circ,pl,pm,legs,goalM,lu,wings,cam}=E;
    lanes.forEach((o,i)=>{
      const on=t>=TL.show[i]&&t<TL.hide[i];o.amber.visible=on;o.aE.forEach(m=>m.visible=on);o.dim.forEach(m=>m.visible=on);
      if(on){const u=clamp((t-TL.show[i])/(TL.hide[i]-TL.show[i]),0,1),sp=HALF*(.18+.82*(1-Math.pow(1-u,2)))*L_M;o.amber.scale.y=2*sp;o.aE[0].position.z=-sp;o.aE[1].position.z=sp}
      const sOn=t>=TL.spark[i]&&t<TL.fadeEnd[i];o.purple.visible=sOn;o.pE.forEach(m=>m.visible=sOn);o.bolt.forEach(m=>m.visible=sOn);
      if(sOn){const age=t-TL.strip[i],rise=t<TL.strip[i]?.4:1,fade=1-clamp((age-.25)/(TL.fadeEnd[i]-TL.strip[i]),0,1);
        o.purple.material.opacity=.6*rise*fade+.12;o.pE.forEach(m=>m.material.opacity=.6*fade+.2);o.bolt.forEach(m=>m.material.opacity=rise*fade);
        const key=Math.floor(Math.max(0,age)*20);if(key!==o.key){o.key=key;E.setBolt(o,313+key*1877+i*91)}}
      const oOn=t>=TL.outside[i]&&t<TL.fadeEnd[i]+.3;o.out.forEach(m=>m.visible=oOn);o.wall.forEach(m=>m.visible=oOn);
      if(oOn){const a=Math.exp(-(t-TL.outside[i])*4.2);o.out.forEach(m=>m.material.opacity=.75*a);o.wall.forEach(m=>{m.material.opacity=.35*a;m.scale.y=.4+.6*a;m.position.y=2.5*(.4+.6*a)})}});
    rays.forEach((rs,i)=>{const pre=t>=TL.previews[i]&&t<TL.starts[i],B=[[0,1],[-1,0],[1,0],[0,-1]][i];
      rs.forEach((o,j)=>{const r=ray(i,j,t);o.orb.visible=o.trail.visible=o.glow.visible=!!r;o.mark.visible=pre;o.path.visible=pre&&$('zkPath').checked;
        if(r){const x=W(r.x),z=W(r.y);o.orb.position.set(x,1.1,z);o.glow.position.set(x,.08,z);o.trail.position.set(x+B[0]*3.2,1.1,z+B[1]*3.2)}})});
    circ.forEach((o,i)=>{const c=CIRC[i],cc=circles[i];let vis=false;
      if(mode==='hard'&&t>=c.show&&t<c.hide){const p=t<c.lock?player:cc;if(p){vis=true;const u=clamp((t-c.show)/(c.full-c.show),0,1);o.grp.position.set(W(p.x),0,W(p.y));o.base.visible=o.ring.visible=o.fill.visible=true;o.burst.visible=false;o.fill.scale.setScalar(Math.max(.001,u));o.ring.material.color.setHex(t>=c.lock?0xff7a4a:0xffb267)}}
      else if(mode==='hard'&&cc&&t>=c.warn&&t<c.fade){vis=true;o.grp.position.set(W(cc.x),0,W(cc.y));const age=t-c.burst;o.fill.visible=false;
        if(age<0){o.base.visible=false;o.ring.visible=true;o.burst.visible=false;o.ring.material.color.setHex(0xff7a4a)}
        else{const a=clamp(1-age/(c.fade-c.burst),0,1);o.base.visible=true;o.base.material.opacity=.4*a;o.ring.visible=true;o.ring.material.color.setHex(0xf6acff);o.ring.material.opacity=a;o.burst.visible=true;o.burst.material.opacity=.45*a}}
      else{o.ring.material.opacity=.95;o.base.material.opacity=.2}
      o.grp.visible=vis});
    const px=W(player.x),pz=W(player.y);pl.position.set(px,dead?.25:0,pz);pl.rotation.set(0,face,dead?1.5:0);
    const moving=state==='run'&&(held.size||goal||dash),sw=moving?Math.sin(walkPh)*.55:0;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;
    const red=flash>.1;pm.color.setHex(red?0xff6b5e:0x9dfce5);pm.emissive.setHex(red?0x6b1d1d:0x1d6b5e);
    goalM.visible=!!goal&&state==='run';if(goal)goalM.position.set(W(goal.x),.04,W(goal.y));
    const el=t-.2,ph=(o,d)=>{const u=clamp((el-o)/d,0,1);return u*u*(3-2*u)},ret=ph(.36,1.85);
    lu.position.set(0,5+13*ret+Math.sin(time*1.3)*.35,-4-(L_M/2+12)*ret);lu.rotation.x=-.12*ret;
    const fl=Math.sin(time*(3+2*ret));wings[0].rotation.z=-(.15+.32*fl);wings[1].rotation.z=.15+.32*fl;
    const back=camDist*Math.cos(camTilt);cam.position.set(px+Math.sin(camYaw)*back,1.1+camDist*Math.sin(camTilt),pz+Math.cos(camYaw)*back);cam.lookAt(px-Math.sin(camYaw)*2,1.08,pz-Math.cos(camYaw)*2);
    E.r.render(E.sc,cam)}
  function pick(e){if(state!=='run'||!E)return;const r=c3.getBoundingClientRect();E.ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},E.cam);
    const p=E.ray.ray.intersectPlane(E.plane,new E.T3.Vector3());if(p&&Math.abs(p.x)<=L_M/2&&Math.abs(p.z)<=L_M/2){goal={x:bound(.5+p.x/L_M),y:bound(.5+p.z/L_M)};held.clear()}}
  const turn=(dx,dy)=>{camYaw-=dx*.0075;camTilt=clamp(camTilt+dy*.005,.1,1.4)};
  const locked=()=>document.pointerLockElement===c3;
  function unlock(){try{if(locked())document.exitPointerLock()}catch(e){}}
  let drag=null;
  c3.addEventListener('pointerdown',e=>{if($('zkLook').checked&&e.pointerType==='mouse'&&state==='run'){if(!locked()){try{const q=c3.requestPointerLock();q&&q.catch&&q.catch(()=>{})}catch(x){}}return}
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};try{c3.setPointerCapture(e.pointerId)}catch(x){}});
  c3.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.travel+=Math.abs(dx)+Math.abs(dy);if(drag.travel>4)turn(dx,dy)});
  c3.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.travel<=6&&e.button===0)pick(e);drag=null});
  c3.addEventListener('pointercancel',()=>drag=null);
  c3.addEventListener('wheel',e=>{e.preventDefault();camDist=clamp(camDist+Math.sign(e.deltaY)*1.3,8,32)},{passive:false});
  c3.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('mousemove',e=>{if(active&&locked())turn(e.movementX,e.movementY)});

  /* ---------- commandes ---------- */
  function toggle(){if(state==='run'){state='pause';held.clear();unlock()}else if(state==='pause'){state='run';last=performance.now()}else{reset(true);see();return}sync();frame()}
  function see(){(v3()?c3:cv).focus({preventScroll:true});const r=$('zkStage').getBoundingClientRect(),hd=(document.querySelector('.top')||{}).offsetHeight||0;if(r.top<hd||r.bottom>innerHeight)scrollBy({top:r.top-hd-8,behavior:'smooth'})}
  function setView(want){want3=want;ls('grimoire-zk-view',want?'3d':'top');if(want&&!E&&!no3)start3();resize();sync()}
  function start3(){$('zkMsg').textContent=L('Chargement de l\'arène 3D…','Loading the 3D arena…');
    loadThree().then(T3=>{if(E)return;E=build3(T3);if(!E){no3=true;want3=false}resize();sync()}).catch(()=>{no3=true;resize();sync()})}
  $('zkPlay').onclick=toggle;$('zkOverB').onclick=()=>{toggle();see()};$('zkReset').onclick=()=>{reset(true);see()};
  $('zkCam').onclick=()=>{camYaw=0;camTilt=.62;camDist=22;(v3()?c3:cv).focus({preventScroll:true})};
  $('zkViewSeg').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setView(b.dataset.v==='3d')};
  $('zkMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.v;ls('grimoire-zk-mode',mode);reset(false)};
  $('zkSpeed').onclick=e=>{const b=e.target.closest('button');if(!b)return;speed=+b.dataset.v;ls('grimoire-zk-speed',speed);sync()};
  $('zkLoop').onchange=e=>ls('grimoire-zk-loop',e.target.checked?'1':'0');$('zkPath').onchange=e=>{ls('grimoire-zk-path',e.target.checked?'1':'0');frame()};
  $('zkLook').onchange=e=>{ls('grimoire-zk-look',e.target.checked?'1':'0');if(!e.target.checked)unlock()};
  $('zkDash').onpointerdown=e=>{e.preventDefault();startDash()};
  const typing=e=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.target.isContentEditable||document.querySelector('dialog[open]');
  addEventListener('keydown',e=>{if(!active||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Shift'){if(!e.repeat)startDash();return}
    if(KEYS[e.code]){if(state==='run'){e.preventDefault();held.add(e.code);goal=null}return}
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='SUMMARY'){e.preventDefault();if(!e.repeat)toggle()}
    else if(e.code==='KeyR'&&!e.repeat){reset(true)}});
  addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>{held.clear();if(state==='run'){state='pause';sync()}});
  const aim=e=>{const r=cv.getBoundingClientRect();goal={x:bound((e.clientX-r.left-P)/A),y:bound((e.clientY-r.top-P)/A)};held.clear()};
  cv.addEventListener('pointerdown',e=>{if(state!=='run'||v3())return;cv.setPointerCapture(e.pointerId);aim(e)});
  cv.addEventListener('pointermove',e=>{if(!v3()&&cv.hasPointerCapture(e.pointerId))aim(e)});
  if('ResizeObserver' in window)new ResizeObserver(()=>active&&resize()).observe($('zkStage'));addEventListener('resize',()=>active&&resize());
  reset(false);
  return window.ZikelDrill.last={info(){return {t,state,player:{...player},camYaw,hits:hits.length}},seek(v,pos){t=v;if(pos)player={x:pos[0],y:pos[1]};frame()},show(on){active=on;if(on){if(want3&&!E&&!no3)start3();resize();sync();loop()}else{cancelAnimationFrame(raf);held.clear();unlock();if(state==='run'){state='pause';sync()}}}};
}
window.ZikelDrill={mount};
})();
