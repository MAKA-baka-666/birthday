'use strict';
// A little waltz in 6/8. The stars echo the garden's first four notes.
const Music = (() => {
  const chords = [
    [48,55,64,67],[43,55,62,71],[45,52,60,69],[40,52,59,67],
    [41,53,60,69],[40,52,60,67],[38,53,57,65],[43,55,62,65],
    [48,55,64,67],[47,55,62,67],[45,52,60,67],[43,55,60,64],
    [41,53,60,69],[38,53,57,65],[43,55,62,71],[36,55,60,64]
  ];
  const song=[
    [76,0,79,81,79,0],[74,0,0,71,72,74],[76,0,72,69,0,72],[71,0,0,67,0,0],
    [69,72,77,81,0,79],[76,0,0,72,0,67],[69,0,72,74,0,77],[74,0,0,0,71,74],
    [76,0,79,81,84,0],[83,0,79,74,0,0],[81,0,76,72,0,76],[79,0,0,76,74,72],
    [77,0,76,72,0,69],[74,0,72,69,0,65],[67,0,71,74,0,79],[72,0,0,0,0,0]
  ];
  const roots=[2,0,5,2], rhythm=[.276,.293,.344,.372];
  let ctx,bus,echo,enabled=true,scene=0,next=0,beat=0,quiet=false;
  const freq=n=>440*Math.pow(2,(n-69)/12);
  // A few embedded browsers only offer HTMLAudio. Render the same score to
  // a short mono WAV there, without loading an audio library or remote file.
  let player,fx,trackURL,fxURL,unavailable=false;
  function silentMode() {
    unavailable=true;
    if(player)player.pause();
    if(fx)fx.pause();
    if(trackURL)URL.revokeObjectURL(trackURL);
    if(fxURL)URL.revokeObjectURL(fxURL);
    player=fx=trackURL=fxURL=null;
    if(ctx && ctx.close)ctx.close().catch(()=>{});
    ctx=null;
    window.dispatchEvent(new Event('soundunavailable'));
  }
  function wav(seconds,compose) {
    const hz=12000, size=Math.ceil(hz*seconds);
    const bytes=new ArrayBuffer(44+size*2);
    const hdr=new DataView(bytes),pcm=new Int16Array(bytes,44);
    const tag=(at,name)=>{for(let i=0;i<name.length;i++)hdr.setUint8(at+i,name.charCodeAt(i));};
    const word=(at,v)=>hdr.setUint16(at,v,true);
    const dword=(at,v)=>hdr.setUint32(at,v,true);
    tag(0,'RIFF');dword(4,bytes.byteLength-8);tag(8,'WAVE');tag(12,'fmt ');dword(16,16);
    word(20,1);word(22,1);dword(24,hz);dword(28,2*hz);word(32,2);word(34,16);
    tag(36,'data');dword(40,2*size);
    compose((n,start,length,amplitude)=>{
      const f=2*Math.PI*freq(n)/hz,offset=Math.floor(start*hz),samples=length*hz;
      const decay=Math.exp(-6/samples);
      let vol=amplitude*16000;
      for(let i=0;i<samples;i++){
        pcm[(offset+i)%size]+=Math.sin(f*i)*vol*Math.min(1,i/120);
        vol*=decay;
      }
    });
    return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
  }
  function play(media) {
    if(!media||!media.paused||quiet||!enabled)return;
    const result=media.play();
    if(result && result.catch)result.catch(()=>{});
  }
  function prepareTrack() {
    if(trackURL)URL.revokeObjectURL(trackURL);
    trackURL=wav(96*rhythm[scene],add=>{
      for(let k=0;k<96;k++)score(k,k*rhythm[scene],add);
    });
    player.src=trackURL;player.loop=true;
    play(player);
  }
  function start() {
    if(!enabled || quiet || unavailable) return;
    try {
      if(player){play(player);return;}
      if(!ctx) {
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC){
          player=new Audio();fx=new Audio();
          player.addEventListener('error',silentMode,{once:true});
          prepareTrack();return;
        }
        ctx=new AC();
        bus=ctx.createGain(); bus.gain.value=.44;bus.connect(ctx.destination);
        echo=ctx.createDelay();echo.delayTime.value=.26;
        const trail=ctx.createGain();trail.gain.value=.17;
        echo.connect(trail);trail.connect(bus);
        next=ctx.currentTime+.06;
      }
      if(ctx.state!=='running') {
        const action=ctx.resume();
        if(action && action.catch) action.catch(()=>{});
      }
    } catch (_) { silentMode(); }
  }
  function tone(n,when,len,v,shape='sine',delay=false) {
    const wave=ctx.createOscillator(),a=ctx.createGain();
    wave.type=shape;wave.frequency.value=freq(n);
    a.gain.setValueAtTime(0,when);
    a.gain.linearRampToValueAtTime(v,when+.012);
    a.gain.exponentialRampToValueAtTime(.00015,when+len);
    wave.connect(a);a.connect(bus);
    if(delay)a.connect(echo);
    wave.start(when);wave.stop(when+len+.01);
  }
  function score(k,time,add) {
    const bar=Math.floor(k/6)%16,i=k%6,root=roots[scene],notes=chords[bar];
    const p=song[bar][i],soft=scene>1;
    if(i===0)add(notes[0]+root,time,1.55,.105);
    if(i!==0 && i!==5)add(notes[[0,1,2,3,2,1][i]]+root,time,.94,.059,soft?'sine':'triangle');
    if(p) {
      const mel=p+root;
      add(mel,time,soft?1.9:1.25,.12,'sine',true);
      add(mel+12,time,.53,.024);
      if(scene===0||scene===3)add(mel+19,time,.32,.01);
    }
    if(scene===1 && i===3)add(notes[0]+19,time,.42,.05,'triangle');
  }
  function tick() {
    if(!ctx||ctx.state!=='running'||!enabled||quiet) return;
    const now=ctx.currentTime;
    if(next<now-.1) next=now+.035;
    while(next<=now+.18) {
      score(beat,next,tone);
      next+=rhythm[scene];beat=(beat+1)%96;
    }
  }
  function effect(name,n=0) {
    if((!ctx&&!fx)||!enabled||quiet)return;
    const t=ctx?ctx.currentTime+.006:0;
    if(name==='meow' && ctx) {
      const o=ctx.createOscillator(),a=ctx.createGain();
      o.type='triangle';
      o.frequency.setValueAtTime(490,t);
      o.frequency.exponentialRampToValueAtTime(770,t+.11);
      o.frequency.exponentialRampToValueAtTime(455,t+.395);
      a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.12,t+.048);
      a.gain.exponentialRampToValueAtTime(.0005,t+.45);
      o.connect(a);a.connect(bus);o.start(t);o.stop(t+.46);return;
    }
    if(name==='jump' && ctx) {
      const o=ctx.createOscillator(),a=ctx.createGain();
      o.frequency.setValueAtTime(335,t);o.frequency.exponentialRampToValueAtTime(803,t+.18);
      a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.135,t+.02);a.gain.exponentialRampToValueAtTime(.001,t+.195);
      o.connect(a);a.connect(bus);o.start(t);o.stop(t+.2);return;
    }
    const line={
      jump:[65,76], meow:[71,77,72], point:[76+2*n,83+2*n], prize:[72,76,79,84,88],meet:[74,79,83],
      fly:[72+n*3,79+n*3], ending:[67,72,76,79,81,84,88,91],
      walkOn:[76,84],thump:[36,43],miss:[65,62],copy:[79,86]
    }[name];
    if(!line)return;
    const sound=add=>line.forEach((pitch,i)=>add(pitch,t+i*(name==='ending'?.155:.094),name==='thump'?.48:.65,name==='thump'?.26:.16,'sine',true));
    if(ctx)sound(tone);
    else {
      if(fxURL)URL.revokeObjectURL(fxURL);
      fxURL=wav(.7+line.length*.16,sound);
      fx.src=fxURL;play(fx);
    }
  }
  function volume(){
    if(player) {
      if(quiet||!enabled){player.pause();fx.pause();}
      else play(player);
      return;
    }
    if(!ctx)return;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(enabled&&!quiet?.44:0,ctx.currentTime,.02);
  }
  return {start,tick,effect,
    setStage(n) {scene=n;beat=n===1?48:0;if(ctx)next=ctx.currentTime+.22;if(player)prepareTrack();},
    setEnabled(on) {enabled=on;volume();if(on)start();},
    suspend(on){quiet=on;volume();},
    on(){return enabled&&!unavailable;},
    available(){return !unavailable;}
  };
})();
