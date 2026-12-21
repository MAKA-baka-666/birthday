'use strict';
/* World units: feet at y=0 on the path, positive y above it. Each checkpoint
   is a prefix of the route. Earned items are derived from it, never spent twice. */
class Journey {
  static initial() { return { chapter:0, count:0, x:143, y:0, ending:false }; }

  static restore(raw) {
    let s;
    try { s = JSON.parse(raw); } catch (_) { return Journey.initial(); }
    if (!s || !Number.isInteger(s.chapter) || s.chapter < 0 || s.chapter > 3 ||
        !Number.isInteger(s.count) || s.count < 0 ||
        !Number.isFinite(s.x) || !Number.isFinite(s.y)) return Journey.initial();
    // Previous forest saves counted successful jumps. One jump now resumes
    // halfway along the path, and a previously earned key stays earned.
    if(s.chapter===1 && !Number.isFinite(s.trail) && s.count<=2){
      const {start,finish}=Journey.forest;
      if(s.count===1)s.x=(start+finish)/2;
      if(s.count===2)s.x=Math.max(s.x,finish);
      s.count=Number(s.count===2);
    }
    if(s.count>Journey.goals[s.chapter])return Journey.initial();
    const restored = {chapter:s.chapter, count:s.count, x:Math.min(1500,Math.max(46,s.x)),
      y:Math.max(0,s.y), ending:s.chapter===3 && s.ending===true};
    if (s.chapter===2 && Array.isArray(s.hides) && s.hides.length===3 &&
        [0,1,2].every(i=>s.hides.includes(i))) restored.hides=s.hides;
    if(s.chapter===1 && Number.isFinite(s.trail))restored.trail=s.trail;
    return restored;
  }

  constructor(raw, emit) {
    this.emit = emit;
    this.state = Journey.restore(raw);
    this.time = 0;
    this.enter();
  }

  enter() {
    const s = this.state;
    if(s.chapter===1){
      const {start,finish,exit}=Journey.forest;
      s.x=Math.max(start,Math.min(s.x,this.done?exit:finish));
      s.y=0;
      s.trail=this.done?finish:Math.min(finish,Math.max(s.trail||start,s.x));
    }
    // Only the garden has ledges. Migrate both earlier versions of the hill
    // by carrying their star count into the new hide-and-seek round.
    if(s.chapter===2){
      if(!s.hides){
        const order=[0,1,2];
        for(let i=order.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [order[i],order[j]]=[order[j],order[i]];
        }
        s.hides=order;
      }
      if(!this.done)s.x=125;
      s.y=0;
    }
    if(s.chapter===0 && s.y){
      const old=[[546,70,167],[821,115,174],[1110,82,179],[1145,151,148]];
      const i=old.findIndex(([x,y,w])=>s.y===y && Math.abs(x-s.x)<=w/2+5);
      if(i>=0){
        const ledge=this.platforms[Math.min(i,2)];
        s.x=ledge.x+Math.round((s.x-old[i][0])*(ledge.w-10)/old[i][2]);
        s.y=ledge.h;
      }
    }
    this.crossing=false;
    this.x = s.ending ? 388 : Math.min(s.x, this.limit);
    this.y = this.platforms.some((p,i)=>(i!==2||this.done) && Math.abs(this.x-p.x)<=p.w/2+5 && s.y===p.h) ? s.y : 0;
    this.vx = this.vy = this.buffer = this.moving = 0;
    this.aim = null;
    this.face = 1;
    this.grounded = true;
    this.grace = .1;
    this.elapsed = this.still = this.fade = this.reward = this.sequence = 0;
    this.wonAt = -10;
    this.found = 0;
    this.peek = false;
    this.rustle = -1;
    this.rustledAt = -10;
    this.rewardX = this.rewardY = 0;
    this.atBoy = !!s.ending;
    this.waves=[];
    this.recoil=0;
    this.hitAt=-10;
    this.wait = Journey.forest.firstWait;
    this.arriving = false;
    this.confetti = [];
  }

  get stage() { return this.state.chapter; }
  get n() { return this.state.count; }
  get done() { return this.n === Journey.goals[this.stage]; }
  get items() { return this.stage + (this.stage < 3 && this.done ? 1 : 0); }
  get platforms() { return Journey.steps[this.stage]; }
  get next() { return this.platforms[this.n]; }
  get exit() { return [1420,Journey.forest.exit,1420,0][this.stage]; }
  get onSecond() {
    return this.stage===0 && this.n===2 && this.grounded && this.y===this.platforms[1].h;
  }
  // A previous save or a step backwards can leave two carrots in the bag
  // while the witch is below the launch ledge. Help her climb back up.
  get jumpTarget() {
    if(this.stage===0 && this.n===2 && !this.onSecond && !this.crossing)return this.platforms[1];
    return this.next;
  }
  get nearJump() {
    const p=this.jumpTarget;
    return !!(p && this.grounded && (this.onSecond || (Math.abs(this.x-p.x)<85 && this.y<p.h)));
  }
  get limit() {
    if (this.stage===3) return 388;
    if (this.done) return this.exit;
    if (this.stage===2) return 125;
    if (this.stage===1) return Journey.forest.finish;
    // Holding right stops a little before the edge, leaving time to tap.
    if (this.n===2 && !this.crossing) return this.platforms[1].x+40;
    return this.next.x+6;
  }
  get canGive() { return this.atBoy && !this.state.ending && this.items===3; }
  get canJump() { return !this.atBoy && !this.fade && !this.reward && !this.catScene && !this.recoil; }
  get onTrail() { return this.stage===1 && !this.done; }
  get distancePercent() {
    const {start,finish}=Journey.forest;
    return this.done?100:Math.min(99,Math.floor(100*(this.x-start)/(finish-start)));
  }
  get nearWave() {
    // At the safe starting edge, keep pointing to the flag until she moves.
    if(!this.onTrail || !this.grounded || this.recoil || this.x<=Journey.forest.start+2)return null;
    for(const wave of this.waves){
      if(!wave.passed && wave.x-this.x<=Journey.forest.warning)return wave;
    }
    return null;
  }
  get cue() { return !!this.nearWave; }
  get catScene() { return this.stage===2 && (!this.done || this.found>0); }
  get canSearch() { return this.catScene && !this.found && !this.fade && (!this.arriving || this.elapsed>=.38); }
  get hidingSpot() {
    if(this.stage!==2)return -1;
    return this.state.hides[this.found || this.done ? this.n-1 : this.n];
  }
  get peeking() { return this.canSearch && (this.peek || this.still>=5); }

  callCat() {
    if(!this.canSearch)return;
    this.peek=true;
    this.emit('meow');
  }

  search(index) {
    if(!this.canSearch || !Number.isInteger(index) || index<0 || index>2)return false;
    if(index!==this.hidingSpot){
      this.rustle=index;
      this.rustledAt=this.time;
      this.callCat();
      return false;
    }
    this.rustle=-1;
    this.peek=false;
    this.found=Journey.foundDuration;
    this.still=0;
    this.collect();
    return true;
  }

  burst(x,y,type='gold',amount=10) {
    for (let i=0;i<amount;i++) {
      const a=Math.random()*6.283, speed=40+Math.random()*120;
      this.confetti.push({x,y,vx:Math.cos(a)*speed,vy:50+Math.sin(a)*speed,
        start:this.time,life:.45+Math.random()*.32,type,size:4+Math.random()*9});
    }
  }

  save() {
    // The forest is level ground. A reload in mid-jump can resume directly
    // below the player instead of returning to the last takeoff point.
    if (this.grounded || this.stage===1) {
      this.state.x=Math.round(this.x);
      this.state.y=this.stage===1 ? 0 : this.y;
    }
    this.emit('save', JSON.stringify(this.state));
  }

  jump() {
    if (this.canJump) {
      this.buffer = .18;
    }
  }

  collect() {
    if (this.done) return;
    const point = this.next;
    this.state.count++;
    if(this.stage!==2)this.burst(this.x,point ? point.h+36 : 55,this.stage===0?'leaf':'gold',20);
    this.wonAt = this.time;
    if (this.done) {
      this.waves.length=0;
      this.reward = 1.95;
      this.rewardX = this.x;
      this.rewardY = Math.max(this.y,0)+88;
      this.vx = 0;
      // Let the last cat finish its leap before the rose flies to the bag.
      if(this.stage===2)this.emit('point',this.n);
      else this.emit('prize',this.stage);
    } else this.emit('point',this.n);
    this.save();
  }

  give() {
    if (!this.canGive) return;
    this.sequence = 3.6;
    this.state.ending = true;
    this.save(); // Commit before animation so returning from WeChat restores the message.
    this.emit('fly',0);
  }

  updateBear(dt) {
    const f=Journey.forest;
    this.state.trail=Math.max(this.state.trail,Math.round(this.x));
    if(this.x>=f.finish){
      // The flag is safe even when the last step was a jump.
      this.waves.length=0;
      if(this.grounded)this.collect();
      return;
    }
    // Waves have world positions. Walking, backing up and jumping never
    // change their speed or the bear's rhythm.
    this.wait-=dt;
    if(this.wait<=0){
      this.wait+=f.interval;
      this.waves.push({x:f.bear-30,passed:false});
      this.emit('thump');
      this.burst(f.bear-30,9,'dust',8);
    }
    for(let i=this.waves.length-1;i>=0;i--){
      const wave=this.waves[i];
      wave.x-=f.speed*dt;
      if(wave.x<0){this.waves.splice(i,1);continue;}
      const gap=wave.x-this.x;
      if(wave.passed || gap>f.contact)continue;
      // Let the player jump until the back of the crest reaches her feet.
      if(this.y>22){
        wave.passed=true;
        this.burst(this.x,16,'gold',5);
        this.emit('point',0);
      }else if(gap < -f.tail){
        this.waves.splice(i,1);
        if(this.x<=f.start+2 || this.recoil)continue;
        this.hitAt=this.time;
        this.recoil=f.recovery;
        this.buffer=0;
        this.burst(this.x,18,'dust',10);
        this.emit('miss');
      }
    }
  }

  step(dt, direction) {
    this.time+=dt;
    this.elapsed+=dt;
    if(this.confetti.length) this.confetti=this.confetti.filter(p=>this.time-p.start<p.life);
    if (this.state.ending) {
      if (this.sequence>0) {
        const prev=this.sequence;
        this.sequence=Math.max(0,prev-dt);
        for(let i=1;i<=3;i++){
          const t=(3-i)*1.2;
          if(prev>t+.23 && this.sequence<=t+.23) this.burst(618,68,'gold',17);
          if(prev>t && this.sequence<=t) this.emit(i===3?'ending':'fly',i);
        }
      }
      return;
    }
    if(this.fade) {
      this.fade+=dt;
      if(this.fade>=.45) {
        this.state = {chapter:this.stage+1,count:0,x:125,y:0,ending:false};
        this.enter();
        this.arriving = true;
        this.save();
        this.emit('stage',this.stage);
      }
      return;
    }
    if (this.atBoy) return;
    if (this.catScene) {
      // A single tap advances a round. A second tap during the reveal cannot
      // find another cat. Save the find before the animation plays.
      if(this.found>0){
        this.found=Math.max(0,this.found-dt);
        if(!this.found && this.done)this.emit('prize',2);
      }else this.still+=dt;
      return;
    }

    this.reward = Math.max(0,this.reward-dt);
    if (this.reward || this.recoil) direction=0;
    const f=Journey.forest;
    const speed=this.onTrail?f.walk:251;
    // A player who lets go at the first prompt can finish the jump with
    // one thumb. Manual input always takes over from the gentle drift.
    if(direction||this.grounded||this.aim!==this.jumpTarget)this.aim=null;
    const target=this.crossing?this.vx:this.aim?Math.max(-112,Math.min(112,(this.aim.x-this.x)*4)):direction*speed;
    const accel=(this.grounded ? 2450 : 1800)*dt;
    this.vx += Math.sign(target-this.vx)*Math.min(Math.abs(target-this.vx),accel);
    if (direction && !this.crossing) this.face=direction;
    const oldX=this.x;
    if(this.recoil){
      // A gentle slide, never further than one setback from the best spot.
      // Repeated hits while standing still can't erase all the progress.
      const min=Math.min(this.x,this.state.trail-f.push);
      this.vx=-2*f.push*this.recoil/(f.recovery*f.recovery);
      this.x=Math.max(f.start,min,this.x+this.vx*dt);
      this.recoil=Math.max(0,this.recoil-dt);
      if(!this.recoil)this.vx=0;
    }else{
      this.x=Math.max(this.stage===1?f.start:48,Math.min(this.limit,this.x+this.vx*dt));
    }
    const dist=Math.abs(this.x-oldX);
    if (dist < .01) { this.still+=dt;this.vx=0; } else {
      this.still=0; this.moving+=dist;
    }

    if(this.buffer>0 && this.grace>0) {
      this.buffer=this.grace=0;
      const ledge=this.jumpTarget;
      this.crossing=this.onSecond && direction>=0;
      this.grounded=false;
      // The first two ledges are reachable from the path. Only a launch
      // from the second one gets the horizontal impulse across the gap.
      const goal=ledge ? ledge.h+19 : 0;
      const rise=Math.min(262-this.y,Math.max(151,goal-this.y));
      const gravity=this.crossing||this.onTrail?Journey.glideGravity:Journey.gravity;
      this.vy=Math.sqrt(2*gravity*rise);
      if(this.crossing){
        const flight=(this.vy+Math.sqrt(2*gravity*(this.y+rise-ledge.h)))/gravity;
        this.vx=(ledge.x-this.x)/flight;
        this.face=1;
      }else if(ledge && !direction && Math.abs(ledge.x-this.x)<92)this.aim=ledge;
      this.burst(this.x,this.y+10,'magic',7);
      this.emit('jump');
    }
    this.buffer=Math.max(0,this.buffer-dt);
    const oldY=this.y;
    this.vy-=(this.crossing||this.onTrail?Journey.glideGravity:Journey.gravity)*dt;
    this.y+=this.vy*dt;
    let floor=0;
    for (const p of this.platforms) {
      if(p===this.platforms[2] && !this.crossing && !this.done)continue;
      if(Math.abs(this.x-p.x)<p.w/2+5 && oldY>=p.h && this.y<=p.h) floor=p.h;
    }
    if(this.y<=floor && this.vy<=0) {
      if(!this.grounded && this.vy< -260) this.burst(this.x,floor+5,'dust',6);
      this.y=floor; this.vy=0; this.grounded=true;
      this.grace=.105;
    } else {
      this.grounded=false;
      this.grace=Math.max(0,this.grace-dt);
    }

    if (this.next) {
      const p=this.next;
      const close=Math.abs(this.x-p.x);
      if (this.grounded && this.y===p.h && close<58 && (this.n!==2 || this.crossing)) this.collect();
    }
    if(this.grounded)this.crossing=false;
    if(this.onTrail)this.updateBear(dt);
    if(this.stage===3 && this.x>=387 && this.grounded) {
      this.x=388;this.vx=0;this.face=1;
      this.atBoy=true;this.save();this.emit('meet');
    }
    if (this.done && this.stage<3 && this.x>=this.exit && this.grounded) {
      this.fade=dt;
      this.emit('walkOn');
    }
    if (this.grounded && this.still>=.14 && this.still<.14+dt &&
        (this.state.x!==Math.round(this.x)||this.state.y!==this.y)) this.save();
    if ((this.grounded || this.onTrail) && Math.abs(this.state.x-this.x)>105) this.save();
  }
}
Journey.goals=[3,1,3,0];
Journey.gravity=1260;
Journey.glideGravity=860;
Journey.forest={
  start:125,finish:845,bear:1070,exit:888,walk:84,
  firstWait:.9,interval:3.4,speed:148,warning:178,contact:26,tail:48,
  push:76,recovery:.38
};
Journey.foundDuration=1.15;
// Shared by the painted bushes and the corresponding touch targets.
Journey.flowerCenters=[.35,.58,.81];
Journey.steps=[
  [{x:535,h:145,w:142},{x:758,h:192,w:140},{x:1000,h:242,w:148}],[],
  [], []
];
if (typeof module !== 'undefined') module.exports = Journey;
