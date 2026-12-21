'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const game=$('game'), menu=$('menu'), msg=$('advice'), view=$('world');
  const places=['阳光花园','森林木屋','星空山丘','星空山丘'];
  const prizes=['银色钥匙','金色钥匙','红玫瑰'];
  const prizeIcons=['silver','gold','rose'];
  const targets=['carrot','flag','paw','heart'];
  const flowers=Array.from(document.querySelectorAll('.flower'));
  const flowerNames=['左边的黄花','中间的粉花','右边的蓝花'];
  let selection=-1, huntKey='';
  const slots=Array.from(document.querySelectorAll('.slot'));
  const prefix='littleWitchBirthday.v1.';
  // The phone playtest is isolated from the birthday adventure, even if
  // another tab on this origin already has a completed save.
  const forestPreview=new URLSearchParams(location.search).get('preview')==='forest';
  const previewStart=()=>JSON.stringify({chapter:1,count:0,x:Journey.forest.start,y:0});
  const limits=Journey.goals;
  let lastDistance=-1;
  let trip,art,canStore=true,paused=false,rotated=false,vertical=false,ready=false;
  let prev=0,acc=0,slow=0,introSeconds=0,noteTimer,headKey='',handKey='',boxKey='',bagKey='',lastBag=-1;
  let input=new Map(), keyboard=new Set(), hoverText='';
  const show=(node,on)=>{if(node.hidden===on)node.hidden=!on;};
  function read(key) {
    if(forestPreview)return key==='journey'?previewStart():null;
    try{return window.localStorage.getItem(prefix+key);}
    catch(_){canStore=false;return null;}
  }
  function write(key,value) {
    if(forestPreview||!canStore)return;
    try{window.localStorage.setItem(prefix+key,value);}
    catch(_){canStore=false;note('暂时无法存档，请先别关闭游戏。',5400);}
  }
  function note(text,ms=2200){
    clearTimeout(noteTimer);$('note').textContent=text;
    show($('note'),true);noteTimer=setTimeout(()=>show($('note'),false),ms);
  }
  function release() {
    input.clear();keyboard.clear();
    if(trip)trip.buffer=0;
    for(const b of document.querySelectorAll('.held')) b.classList.remove('held');
  }
  let layout='';
  function resize() {
    const sw=window.innerWidth,sh=window.innerHeight;
    if(sw<=0||sh<=0)return;
    if(sw>=sh)rotated=false;
    const w=rotated?sh:sw,h=rotated?sw:sh;
    const key=[w,h,rotated,ready].join(':');
    if(layout===key)return;
    layout=key;
    vertical=w<h;
    show($('rotate'),vertical);
    game.classList.toggle('turned',rotated);
    game.style.width=w+'px';game.style.height=h+'px';
    const u=Math.min(w/976,h/540);gameScale=u;
    game.style.setProperty('--u',u+'px');
    // Safari can report a second viewport change as its toolbar slides away.
    // Keep a held button active unless the phone actually changes orientation.
    if(vertical)release();
    acc=0;prev=0;
    if(!art)return;
    Music.suspend(vertical||paused||document.hidden);
    if(vertical)return;
    art.size(w/u,h/u);
    hoverText='';boxKey='';headKey='';
    render();
  }
  function event(type,value) {
    switch(type) {
      case 'save': write('journey',value);break;
      case 'stage': Music.setStage(value);release();break;
      case 'meow':Music.effect(type);break;
      case 'prize':Music.effect(type,value);break;
      case 'meet':release();Music.effect(type);break;
      default: Music.effect(type,value);
    }
  }
  function setSound(on){
    Music.setEnabled(on);
    Paint.label($('sound').firstElementChild,on?'sound':'mute');
    $('sound').setAttribute('aria-label',on?'关闭声音':'开启声音');
  }
  function pause(on){
    paused=on;release();acc=0;prev=0;
    if(on) {
      trip.save();
      $('instructions').textContent=trip.state.ending?'生日快乐！可以随时回来看暗号。':trip.done && trip.stage!==3?'宝物到手，跟着路牌继续往右走。':[
        '先摘前两根胡萝卜。站上第二个平台，再点一次 ↑ 跳到第三个平台。',
        '按住 → 走到小熊旁的红旗。看到「现在跳！」就点 ↑。碰到波纹只会后退一小步。',
        '点一下露出尾巴的花丛。找到小猫 3 次，红玫瑰就会盛开。',
        '走到小男孩身边，把三件宝物交给他。'
      ][trip.stage];
      show($('keys'),!trip.catScene);show($('catKeys'),trip.catScene);
      if(forestPreview && trip.done)$('instructions').textContent='到达红旗啦！可以再走一次。';
      $('saved').textContent=forestPreview?'本关试玩不会改变冒险存档。':canStore?'进度已保存在这个浏览器里。':'当前浏览器无法存档，请先别关闭游戏。';
    }
    show(menu,on);show($('confirmPanel'),false);show($('pausePanel'),true);
    game.querySelector('#hud').inert=on;$('retryForest').inert=on;
    $('actions').inert=on;$('speech').inert=on;$('hideSeek').inert=on;
    Music.suspend(on||vertical||document.hidden);
    if(!on) Music.start();
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function restart() {
    trip=new Journey(forestPreview?previewStart():null,event);trip.save();
    introSeconds=lastDraw=0;
    headKey=boxKey=handKey=bagKey=hoverText=huntKey=''; lastBag=selection=-1;
    $('code').textContent='';show($('copyTip'),false);$('copy').textContent='复制暗号';
    Music.setStage(trip.stage);pause(false);
  }
  function copyCode() {
    if(!trip.state.ending||trip.sequence>0)return;
    const text=$('code').textContent;
    const failure=()=>{
      if(!trip.state.ending)return;
      try{
        const selection=window.getSelection(), r=document.createRange();
        r.selectNodeContents($('code'));selection.removeAllRanges();selection.addRange(r);
      }catch(_){}
      $('copyTip').textContent='长按上方字母复制，或直接输入 MAKA';
      show($('copyTip'),true);
    };
    try {
      if(!navigator.clipboard||!navigator.clipboard.writeText)return failure();
      navigator.clipboard.writeText(text).then(()=>{
        if(!trip.state.ending)return;
        $('copy').textContent='已复制';
        Music.effect('copy');show($('copyTip'),false);
      },failure);
    }catch(_){failure();}
  }

  function findCat(index) {
    if(!ready||paused||vertical||!trip.canSearch)return;
    Music.start();
    selection=-1;
    if(index===-1)trip.callCat();
    else trip.search(index);
    render();
  }
  function events() {
    window.addEventListener('resize',resize);
    window.addEventListener('orientationchange',()=>{release();setTimeout(resize,250);});
    const stop=()=>{release();if(ready)trip.save();acc=prev=0;};
    window.addEventListener('pagehide',stop);
    window.addEventListener('pageshow',()=>{Music.suspend(vertical||paused||document.hidden);resize();});
    window.addEventListener('blur',stop);
    document.addEventListener('visibilitychange',()=>{
      stop();Music.suspend(document.hidden||vertical||paused);
      if(!document.hidden)resize();
    });
    const press=(id,key)=>{
      if(!ready||paused||vertical||trip.atBoy||trip.catScene||(forestPreview&&trip.done))return;
      Music.start();
      input.set(key,id);
      if(id==='jump')trip.jump();
      $(id).classList.add('held');
    };
    const lift=key=>{
      const name=input.get(key);input.delete(key);
      if(name&&![...input.values()].includes(name))$(name).classList.remove('held');
    };
    for(const id of ['left','right','jump']){
      const el=$(id);
      if('PointerEvent' in window){
        el.addEventListener('pointerdown',e=>{
          if(e.pointerType==='mouse' && e.button!==0)return;
          e.preventDefault();
          try{el.setPointerCapture(e.pointerId);}catch(_){}
          press(id,e.pointerId);
        });
        el.addEventListener('lostpointercapture',e=>lift(e.pointerId));
      } else {
        el.addEventListener('touchstart',e=>{
          e.preventDefault();for(const t of Array.from(e.changedTouches))press(id,t.identifier);
        },{passive:false});
      }
      el.addEventListener('contextmenu',e=>e.preventDefault());
      el.addEventListener('click',e=>{
        if(e.detail===0 && !input.size) {
          press(id,'access');setTimeout(()=>lift('access'),id==='jump'?80:250);
        }
      });
    }
    for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>lift(e.pointerId));
    // Some iPhone browsers release audio only on the end of a user gesture.
    window.addEventListener('touchend',()=>Music.start(),{passive:true});
    for(const ev of ['touchend','touchcancel']) {
      if(!('PointerEvent' in window))window.addEventListener(ev,e=>{
        for(const t of Array.from(e.changedTouches))lift(t.identifier);
      });
    }
    flowers.forEach((node,i)=>{
      node.style.left=(Journey.flowerCenters[i]*100)+'%';
      node.onclick=()=>findCat(i);
    });
    $('callCat').onclick=()=>findCat(-1);
    const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
    window.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||!ready||vertical)return;
      if(e.code==='Escape' || e.code==='KeyP') {
        if(!e.repeat)pause(!paused);return;
      }
      if(paused)return;
      if(trip.catScene){
        const dir=keys[e.code];
        const confirm=e.code==='Space'||e.code==='Enter';
        if(dir==='left'||dir==='right'){
          e.preventDefault();
          if(e.repeat||!trip.canSearch)return;
          const current=flowers.indexOf(document.activeElement);
          selection=current<0?(dir==='left'?2:0):(current+(dir==='left'?2:1))%3;
          flowers[selection].focus();
          updateHunt(trip);
        }else if(confirm && (e.repeat || !trip.canSearch)){
          e.preventDefault();
        }else if(confirm && !(document.activeElement instanceof HTMLButtonElement)){
          e.preventDefault();
          if(selection<0){selection=0;flowers[0].focus();updateHunt(trip);}
          else findCat(selection);
        }
        return;
      }
      if(trip.canGive && (e.code==='Enter'||e.code==='Space')) {
        if(!e.repeat)trip.give();
        e.preventDefault();return;
      }
      if(keys[e.code]&&!trip.atBoy){
        e.preventDefault();
        if(!keyboard.has(e.code)&&!e.repeat){keyboard.add(e.code);press(keys[e.code],e.code);}
      }
    });
    window.addEventListener('keyup',e=>{keyboard.delete(e.code);lift(e.code);});
    game.addEventListener('click',e=>{
      if(e.target.closest('button') && e.detail) document.activeElement.blur();
    });
    $('turn').onclick=()=>{rotated=true;resize();Music.start();};
    window.addEventListener('soundunavailable',()=>{
      Paint.label($('sound').firstElementChild,'mute');
      $('sound').setAttribute('aria-label','当前浏览器无法播放声音');
    });
    $('sound').onclick=()=>{
      if(!Music.available()){note('这里无法播放声音，仍然可以继续冒险。');return;}
      setSound(!Music.on());write('sound',Music.on()?'on':'off');
    };
    $('pause').onclick=()=>pause(true);
    $('resume').onclick=()=>pause(false);
    $('restart').onclick=()=>{show($('pausePanel'),false);show($('confirmPanel'),true);};
    $('cancel').onclick=()=>{show($('confirmPanel'),false);show($('pausePanel'),true);};
    $('reset').onclick=restart;
    $('retryForest').onclick=restart;
    $('give').onclick=()=>{Music.start();trip.give();};
    $('copy').onclick=copyCode;
  }
  function hint(g) {
    const F=art.floor,L=art.left;
    if(g.fade||g.reward||g.atBoy||g.catScene)return null;
    if(g.stage===3)return [618,F-170,'等你好久啦，过来吧！'];
    if(g.done){
      if(forestPreview)return null;
      const x=g.stage===1 ? 598 : L+art.w*(g.stage===0 ? .235 : .33);
      return [x,art.h*(g.stage===0 ? .255 : .32),'拿到宝物啦！继续向右走 →'];
    }
    if(g.stage===1){
      if(!g.grounded)return null;
      if(g.cue)return [g.x+70,F-204,'现在跳！点 ↑'];
      if(g.time-g.hitAt<1)return [g.x+36,F-205,'没关系，继续往右走！'];
      if(g.still>.8 || g.elapsed<1.8)
        return [Journey.forest.finish,F-215,'按住 → 走到红旗旁'];
      return null;
    }
    if(g.x<323 && !g.n && g.grounded){
      // Give the first garden view a short quiet beat before the rabbit speaks.
      if(!g.stage && introSeconds<3.2)return null;
      const walk=g.still>5.9 && (g.still-5.9)%9<4.5;
      const greeting='生日快乐！'+(art.w*gameScale<740?'\n':'')+'帮我找 3 根胡萝卜吧！';
      return [321,F-183,walk?'按住 → 往前走':greeting];
    }
    if(g.nearJump){
      const p=g.jumpTarget;
      const prompt=g.onSecond?'点 ↑ 跳到第三个平台':g.n===2?'点 ↑ 跳回第二个平台':'点 ↑ 摘胡萝卜';
      return [p.x,F-Math.max(p.h+79,194),prompt];
    }
    if(g.still>2.9 && g.grounded && g.jumpTarget && g.x<g.jumpTarget.x-84)
      return [g.x+32,F-g.y-165,'按住 → 往前走'];
    return null;
  }
  function updateHunt(g){
    show($('hideSeek'),g.catScene);
    if(!g.catScene){huntKey='';selection=-1;return;}
    const key=[g.n,g.canSearch,g.hidingSpot,g.peeking,selection].join(':');
    if(key===huntKey)return;
    huntKey=key;
    let text=g.n?'小猫换地方啦！点点藏着它的花丛':'找找小尾巴，点一下那丛花';
    if(g.found)text=['','花苞长大啦！','快开花啦，再找一次！','喵～这朵红玫瑰送给你！'][g.n];
    else if(g.peeking)text='喵～点一下探出小脑袋的花丛';
    $('catMessage').textContent=text;
    flowers.forEach((node,i)=>{
      node.disabled=!g.canSearch;
      node.classList.toggle('chosen',i===selection);
      const cue=i===g.hidingSpot?(g.peeking?'，小猫探出头了':'，有尾巴在摇'):'';
      node.setAttribute('aria-label',flowerNames[i]+cue);
    });
    $('callCat').disabled=!g.canSearch;
  }
  function updateHud(g){
    const s=g.stage, answer=g.state.ending && !g.sequence;
    const key=s+':'+g.n;
    if(headKey!==key) {
      headKey=key;
      $('place').textContent=places[s];
      Paint.chapter(places[s],g.n,limits[s],s===1);
      $('progress').classList.toggle('trail',s===1);
      lastDistance=-1;
      show($('progress'),s<3);
      Paint.label($('goal'),targets[s]);
      Paint.label(document.querySelector('.stage-flower'),['daisy','daisy','star','star'][s]);
      if(s!==1){
        $('count').textContent=g.n+' / '+limits[s];
        $('chapter').setAttribute('aria-label',places[s]+(s<3?'，已完成 '+g.n+' 项，共 '+limits[s]+' 项':''));
      }
    }
    if(s===1 && lastDistance!==g.distancePercent){
      lastDistance=g.distancePercent;
      Paint.distance(lastDistance);
      $('count').textContent='路程 '+lastDistance+'%';
      $('chapter').setAttribute('aria-label',places[s]+'，已走完 '+lastDistance+'%');
    }
    const flights=g.sequence ? Math.min(3,Math.floor((3.6-g.sequence+.16)/1.2)) : 0;
    const visible=g.items-(g.reward>.13?1:0);
    const bagCount=visible+'-'+flights;
    if(bagCount!==bagKey){
      slots.forEach((el,i)=>{
        const full=i<visible&&i>=flights;
        el.classList.toggle('full',full);
        el.classList.toggle('new',lastBag!==-1 && full && i===visible-1);
        el.setAttribute('aria-label',prizes[i]+(full?'已获得':i<flights?'已交付':'未获得'));
      });
      lastBag=visible;bagKey=bagCount;
    }
    updateHunt(g);
    show($('bag'),!answer);
    show($('actions'),!g.atBoy&&!g.catScene&&!(s===2&&g.reward>0)&&!(forestPreview&&g.done));
    show($('retryForest'),forestPreview&&g.done&&!g.reward);
    show($('chapter'),!g.atBoy);
    $('jump').classList.toggle('ready',g.cue||g.nearJump);
    $('right').classList.toggle('ready',!g.atBoy&&!g.reward&&!g.cue&&g.still>2&&g.x<g.limit);
    const box=answer?'answer':g.canGive?'ask':'';
    if(box!==boxKey || (box && $('speech').hidden)){
      show($('speech'),!!box);show($('ask'),box==='ask');show($('answer'),answer);
      if(answer)$('code').textContent='MAKA';
      boxKey=box;
    }
    if(!box)show($('speech'),false);
    if(g.reward>0 && !g.catScene) {
      if(handKey!==key) {
        handKey=key;
        $('loot').classList.toggle('garden',s===0);
        $('lootText').textContent='获得'+prizes[s]+' · '+['愿你每天都有好心情','愿你岁岁平安','愿你眼里总有星光'][s];
        Paint.label($('lootIcon'),prizeIcons[s]);
      }
      show($('loot'),true);
    }else show($('loot'),false);
    const h=hint(g);
    show(msg,!!h);
    if(h){
      const [x,y,txt]=h;
      if(txt!==hoverText) {
        msg.textContent=hoverText=txt;
        msg.classList.toggle('cue',g.cue);
      }
      const anchor=art.screenX(x);
      const mid=Math.max(art.w*.21,Math.min(art.w*.79,anchor));
      msg.style.left=(mid/art.w*100).toFixed(2)+'%';
      msg.style.top=(y/art.h*100).toFixed(2)+'%';
      msg.style.setProperty('--tip','calc(50% + '+Math.round((anchor-mid)*gameScale)+'px)');
    }
    const shade=g.fade ? g.fade/.45 : (g.arriving&&g.elapsed<.38 ? 1-g.elapsed/.38 : 0);
    show($('veil'),shade>0);
    if(shade>0)$('veil').style.opacity=shade;
  }
  let gameScale=1,lastDraw=0;
  function render(){
    art.draw(trip);
    updateHud(trip);
  }
  function loop(stamp) {
    requestAnimationFrame(loop);
    if(document.hidden||paused||vertical||!ready)return;
    if(prev && stamp-prev<14)return;
    let delta=prev?(stamp-prev)/1000:0;
    prev=stamp;
    if(delta>.024 && delta<.15) slow++;else slow=Math.max(0,slow-.25);
    if(slow>22 && !art.lite)art.lite=true;
    // Foreground time drives the greeting. Physics alone is capped on a
    // delayed frame. Pause, orientation changes and page hiding reset prev.
    if(!trip.stage && introSeconds<3.2)introSeconds+=delta;
    acc+=Math.min(delta,.09);
    const values=Array.from(input.values());
    const dir=forestPreview&&trip.done?0:Number(values.includes('right'))-Number(values.includes('left'));
    const step=1/120;
    while(acc>=step) {trip.step(step,dir);acc-=step;}
    Music.tick();
    // Keep physics and input responsive. A quiet scene only needs to be
    // redrawn for small motions like blinking, drifting clouds and the mill.
    const resting=trip.grounded&&!dir&&!trip.vx&&!trip.onTrail&&!trip.fade&&!trip.found&&
      !trip.confetti.length&&!trip.reward&&!trip.sequence&&trip.elapsed>.55;
    if(resting && stamp-lastDraw<64)return;
    lastDraw=stamp;
    render();
  }
  async function init() {
    resize();
    Paint.welcome();
    art=new Paint.Renderer(view);
    trip=new Journey(read('journey'),event);
    if(forestPreview){
      document.title='森林木屋 · 单关试玩';
      $('restart').textContent='重新试玩';
      $('confirmPanel').querySelector('h2').textContent='再走一次森林小路？';
      $('confirmPanel').querySelector('p').textContent='只会重新开始试玩，完整游戏的进度会保留。';
    }
    if(trip.stage===1||trip.stage===2)trip.save();
    document.querySelectorAll('[data-icon]').forEach(el=>Paint.label(el,el.dataset.icon));
    if(read('sound')==='off')setSound(false);
    Music.setStage(trip.stage);
    events();ready=true;
    resize();show($('loading'),false);
    if(!canStore)note('浏览器无法存档，请先别关闭游戏。',5200);
    requestAnimationFrame(loop);
  }
  init().catch(err=>{
    console.error(err);
    const error=$('loading').firstElementChild;
    error.textContent='花园没能打开，请检查游戏文件是否完整。';
    const retry=document.createElement('button');retry.textContent='再试一次';
    retry.className='action';retry.onclick=()=>location.reload();error.appendChild(retry);
  });
})();
