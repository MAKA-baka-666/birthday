'use strict';
/* World units: feet at y=0 on the path, positive y above it. Each checkpoint
   is a prefix of the route. Earned items are derived from it, never spent twice. */
class Journey {
  static initial() { return { chapter:0, count:0, x:143, y:0, ending:false }; }

  static restore(raw) {
    let s;
    try { s = JSON.parse(raw); } catch (_) { return Journey.initial(); }
    if (!s || !Number.isInteger(s.chapter) || s.chapter < 0 || s.chapter > 3 ||
        !Number.isInteger(s.count) || s.count < 0 || s.count > Journey.goals[s.chapter] ||
        !Number.isFinite(s.x) || !Number.isFinite(s.y)) return Journey.initial();
    const restored = {chapter:s.chapter, count:s.count, x:Math.min(1500,Math.max(46,s.x)),
      y:Math.max(0,s.y), ending:s.chapter===3 && s.ending===true};
    if (s.chapter===2 && Array.isArray(s.hides) && s.hides.length===3 &&
        [0,1,2].every(i=>s.hides.includes(i))) restored.hides=s.hides;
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
      const old=[[546,70,167],[821,115,174],[1110,82,179]];
      const i=old.findIndex(([x,y,w])=>s.y===y && Math.abs(x-s.x)<=w/2+5);
      if(i>=0){
        const ledge=this.platforms[i];
        s.x=ledge.x+Math.round((s.x-old[i][0])*(ledge.w-10)/old[i][2]);
        s.y=ledge.h;
      }
    }
    this.x = s.ending ? 388 : Math.min(s.x, this.limit);
    this.y = this.platforms.some(p=>Math.abs(this.x-p.x)<=p.w/2+5 && s.y===p.h) ? s.y : 0;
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
    this.arena = false;
    this.wave = -1;
    this.misses = this.late = 0;
    this.wait = 1.2;
    this.arriving = false;
    this.confetti = [];
  }

  get stage() { return this.state.chapter; }
  get n() { return this.state.count; }
  get done() { return this.n === Journey.goals[this.stage]; }
  get items() { return this.stage + (this.stage < 3 && this.done ? 1 : 0); }
  get platforms() { return Journey.steps[this.stage]; }
  get next() { return this.platforms[this.n]; }
  get exit() { return [1420,1070,1420,0][this.stage]; }
  get limit() {
    if (this.stage===3) return 388;
    if (this.done) return this.exit;
    if (this.stage===2) return 125;
    return this.stage===1 ? 282 : this.next.x + 6;
  }
  get canGive() { return this.atBoy && !this.state.ending && this.items===3; }
  get canJump() { return !this.atBoy && !this.fade && !this.reward && !this.catScene; }
  get cue() { return this.arena && this.wave >= 0 && this.wave < 164; }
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
    if (this.grounded) {this.state.x = Math.round(this.x); this.state.y = this.y;}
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
      this.arena = false;
      this.wave = -1;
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
    if (this.wave < 0) {
      this.wait -= dt;
      if (this.wait <= 0) {
        this.late = 0;
        this.wave = 383;
        this.emit('thump');
        this.burst(662,9,'dust',12);
      }
      return;
    }
    this.wave = Math.max(0,this.wave - (this.misses>=1 ? 155 : (this.n ? 196 : 178))*dt);
    if (this.wave <= 22 && this.y>16) {
      this.wave = -1;
      this.wait = 1.55;
      this.misses = 0;
      this.collect();
    } else if (this.wave===0) {
      this.late+=dt;
      // After a missed jump the next ripple waits patiently at her feet.
      if (this.late>.53 && !this.misses) {
        this.misses++;
        this.wave = -1;
        this.wait = 1.8;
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
    if (this.arena || this.reward) direction=0;
    const speed=251;
    // A player who lets go at the first prompt can finish the jump with
    // one thumb. Manual input always takes over from the gentle drift.
    if(direction||this.grounded||this.aim!==this.next)this.aim=null;
    const target=this.aim?Math.max(-112,Math.min(112,(this.aim.x-this.x)*4)):direction*speed;
    const accel=(this.grounded ? 2450 : 1800)*dt;
    this.vx += Math.sign(target-this.vx)*Math.min(Math.abs(target-this.vx),accel);
    if (direction) this.face=direction;
    const oldX=this.x;
    this.x=Math.max(48,Math.min(this.limit,this.x+this.vx*dt));
    const dist=Math.abs(this.x-oldX);
    if (dist < .01) { this.still+=dt;this.vx=0; } else {
      this.still=0; this.moving+=dist;
    }

    if(this.buffer>0 && this.grace>0) {
      this.buffer=this.grace=0;
      this.grounded=false;
      // A tap at the foot of any ledge can always clear it. Limit the
      // rise from an elevated ledge so the pointed hat stays in view.
      const goal=this.next ? this.next.h+19 : 0;
      const rise=Math.min(262-this.y,Math.max(151,goal-this.y));
      this.vy=Math.sqrt(2520*rise);
      if(this.next && !direction && Math.abs(this.next.x-this.x)<92)this.aim=this.next;
      this.burst(this.x,this.y+10,'magic',7);
      this.emit('jump');
    }
    this.buffer=Math.max(0,this.buffer-dt);
    const oldY=this.y;
    this.vy-=1260*dt;
    this.y+=this.vy*dt;
    let floor=0;
    for (const p of this.platforms) {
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
      if (close<58 && this.y>=p.h-11 && this.y<p.h+81) {
        this.collect();
      }
    }
    if(this.stage===1 && !this.done) {
      if(!this.arena && this.x>=281) {
        this.x=282;this.vx=0;this.face=1;this.arena=true;
        this.save();
      }
      if(this.arena) this.updateBear(dt);
    }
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
    if (this.grounded && Math.abs(this.state.x-this.x)>105) this.save();
  }
}
Journey.goals=[3,2,3,0];
Journey.foundDuration=1.15;
// Shared by the painted bushes and the corresponding touch targets.
Journey.flowerCenters=[.35,.58,.81];
Journey.steps=[
  [{x:535,h:145,w:142},{x:758,h:192,w:140},{x:1145,h:151,w:148}],[],
  [], []
];
if (typeof module !== 'undefined') module.exports = Journey;
