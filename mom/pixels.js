'use strict';
// All figures, props and backgrounds use the same integer-pixel drawing tools.
// A scan line is snapped once. Browser path antialiasing never blurs a sprite.
const Pixels = (() => {
  const round=Math.round;
  const outline='#57313e', plum='#442a43', cream='#fff0cc', coral='#fb7764';
  function surface(w,h){
    const cv=document.createElement('canvas');
    cv.width=w;cv.height=h;
    return cv;
  }
  function pens(c) {
    function rect(color,x,y,w=1,h=1) {
      c.fillStyle=color;
      c.fillRect(round(x),round(y),round(w),round(h));
    }
    function oval(color,x,y,rx,ry){
      for(let i=-ry;i<=ry;i++){
        const d=Math.floor(Math.sqrt(1-(i/(ry+.25))**2)*(rx+.4));
        rect(color,x-d,y+i,d*2+1,1);
      }
    }
    function poly(color,...points) {
      let low=Infinity,high=-Infinity;
      for(let i=1;i<points.length;i+=2){
        low=Math.min(points[i],low); high=Math.max(points[i],high);
      }
      for(let y=Math.floor(low);y<high;y++){
        const cuts=[];
        for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
          const a=points[i+1],b=points[j+1],t=y+.5;
          if((a<=t&&t<b)||(b<=t&&t<a)) cuts.push(round(points[i]+(t-a)*(points[j]-points[i])/(b-a)));
        }
        cuts.sort((p,q)=>p-q);
        for(let i=0;i<cuts.length;i+=2) rect(color,cuts[i],y,cuts[i+1]-cuts[i],1);
      }
    }
    function line(color,x1,y1,x2,y2,width=1){
      const n=Math.max(1,Math.abs(round(x2-x1)),Math.abs(round(y2-y1)));
      for(let i=0;i<=n;i++)rect(color,x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,width,width);
    }
    return {rect,oval,poly,line};
  }
  function sprite(w,h,paint) {
    const cv=surface(w,h), c=cv.getContext('2d');
    paint(pens(c),c);return cv;
  }
  function star({rect:r},x,y) {
    r('#ffe476',x-1,y-3,2,5);r('#ffd454',x-3,y-1,7,2);
    r('#ffdf5e',x-2,y,5,2);r('#ffcb51',x-2,y+2,2,1);r('#febe4a',x+1,y+2,2,1);
    r('#ffe378',x-2,y+3);r('#ffba43',x+2,y+3);
    r('#fff396',x-2,y-1,3);
  }

  function witch(pose,blink) {
    return sprite(48,44,(p,c)=>{
      const {rect:r,poly:q,oval:o,line:l}=p;
      const coat='#775080', hat='#785085', bright='#965f95', dark='#59365e',
        hair='#92443c', shine='#ce6844', peach='#ffd5a4', blush='#f49075';
      // Six silhouettes share the same eyes and hat anchor. Each stride
      // has independent hands, hair tips, cape, knees and shoe placements.
      const running=pose>=1&&pose<=4, jumping=pose>=5;
      const stride=[0,4,1,-4,-1,3,-3][pose],bounce=[0,0,-1,0,-1,1,0][pose];
      const tail=running?4:jumping?2:0;
      function boot(x,y,front,tilt) {
        const toe=tilt?-1:1;
        const sx=front?26:21;
        l(plum,sx,35,x,y,4);l('#e7aa85',sx+1,36,x+1,y,2);
        r(plum,x-1,y,5,4);r(plum,x-1+toe,y+1,5,3);
        r(front?'#a2533a':'#763d39',x,y,3,3);r('#a2533a',x+toe,y+2,3);
        r(front?'#db8751':'#a95c47',x,y,2,1);
      }
      if(stride < -1) {
        boot(30,40,false,false);
        boot(16,37,true,true);
      } else {
        boot(20-stride,40-(stride>0?2:0)-(jumping?2:0),false,stride>1);
        boot(26+stride,40-(stride<0?3:0)-(pose===5?2:0),true,false);
      }
      c.save();c.translate(0,bounce);
      // Far shoulder and the auburn curls behind the cape.
      q(plum,12,15,27,12,27,26,19,33,10-tail,33,12-tail,31,8-tail,31,11-tail,27,12,22,10,21);
      q(hair,13,18,26,15,23,27,17,32,12-tail,32,14-tail,30,10-tail,30,13-tail,26);
      q(shine,14,23,18,22,15-tail,28,11-tail,29,14-tail,26);
      q('#b8573f',14,22,19,20,18,24,14,25);
      const sleeve=jumping?4:0,arm=running?round(stride*.6):0;
      l(plum,28,29,30-arm,32-sleeve,4);l('#a77aad',29,30,31-arm,32-sleeve,2);
      r(plum,31-arm,32-sleeve,3,3);r(peach,31-arm,33-sleeve,2,1);
      // Short flaring dress and a small satchel on a diagonal strap.
      q(plum,20,27,30,28,32,36,34,39,16,39,18,34);
      q(coat,21,28,29,29,31,36,32,38,18,38);
      q('#a873a2',27,30,29,32,30,37,27,37);
      q(dark,20,32,27,34,26,38,19,38);
      const hem=running?32:jumping?30:37;
      q(plum,20,26,28,29,24,35,16,38,11-tail,hem+1,15,31);
      q('#ac83b6',20,28,26,29,22,34,16,37,13-tail,hem,16,32);
      q('#d29cc6',20,28,25,29,18,33,15-tail,hem-1);
      l('#6a3833',28,29,19,35,2);l('#ca7645',28,29,19,35);
      r(plum,16,33,8,5);r(plum,17,32,6,7);r('#a05537',17,33,6,5);r('#da8649',17,33,6,2);r('#ffe18a',19,35,2,1);
      const hx=19+arm,hy=32-(jumping?1:0);
      l(plum,21,29,hx,hy,4);l('#c694c4',21,30,hx+1,hy,2);
      r(plum,hx,hy,4,4);r(peach,hx+1,hy+1,2,2);
      r('#ffe08a',27,29,2,2);
      // Face, short fringe, pixel blush, two dot eyes.
      q(plum,16,17,32,13,35,18,34,22,33,26,30,28,30,29,21,29,17,27,14,23);
      q('#ed9f76',18,18,32,16,33,22,32,26,29,28,22,28,18,26);
      q(peach,19,22,31,17,33,19,32,26,30,27,21,27,19,25);
      q(hair,13,17,33,13,35,18,33,22,32,17,29,21,29,18,24,22,23,20,20,23,19,27,15,24);
      q(shine,16,20,26,16,23,20,20,21,18,24,16,24);
      r('#efaa66',20,19,3,1);r('#efaa66',26,17,2,1);
      r(blush,20,24,3,2);r(blush,31,24,2,1);
      if(blink){r(outline,23,24,2,1);r(outline,30,24,2,1);}
      else {r(plum,23,22,1,3);r(plum,30,22,1,3);}
      r('#b75b4e',27,26,2,1);
      // Soft, bent crown and low swept brim, like the approved garden sketch.
      const tip=15+(running?-2:0)+(pose===6?1:0);
      q(plum,3,tip,13,6,17,3,24,3,34,12,43,13,43,16,36,20,34,20,35,16,26,16,15,21,10,26,8,26,7,22,13,16,12,12,5,tip+2);
      q(hat,5,tip,15,6,18,4,23,4,33,13,14,18,13,10,7,tip+1);
      q(bright,9,12,17,5,22,5,27,10,18,8,15,12,13,9);
      q(dark,13,10,18,16,27,13,32,10,35,14,13,20);
      q(plum,10,21,15,16,28,12,41,14,34,16,17,20);
      q('#92609c',8,23,14,17,26,13,33,12,42,14,40,16,34,14,25,16,15,20,9,25);
      q('#bd82b1',10,22,18,16,30,13,35,13,21,16);
      q('#513052',33,15,41,15,36,18,35,19);
      star(p,17,13);
      c.restore();
    });
  }

  function flower(p,x,y) {
    const {rect:r,oval:o}=p;
    o('#52603e',x+2,y+3,3,2);
    r('#81a34c',x+1,y+3,3,1);
    r('#3f5735',x-4,y-2,9,5);r('#3f5735',x-2,y-4,5,9);
    r('#6f8d3f',x-3,y-1,7,3);r('#79983f',x-1,y-3,3,7);
    r('#ffe162',x-3,y-1,7,3);r('#ffc442',x-1,y-3,3,7);
    r('#f78f2d',x-1,y-1,3,3);r('#fff5a4',x,y);
  }

  function rabbit(blink,listen) {
    return sprite(31,38,p=>{
      const {poly:q,oval:o,rect:r}=p;
      const edge='#683b3e', fur='#fff4db', soft='#f4c5a0', shadow='#d48668';
      // Tail, hindquarters and little feet.
      o(edge,26,32,4,4);o(fur,26,32,3,3);
      o(edge,18,29,9,8);o(soft,18,29,8,7);o(fur,17,28,8,6);
      o(edge,19,34,6,3);o(soft,19,34,5,2);o(fur,19,33,4,2);
      r(fur,18,30,5,3);r(soft,23,31,1,3);
      q(edge,7,22,17,23,16,29,14,36,13,38,6,38,6,35,8,33);
      q(soft,8,23,16,24,14,31,13,37,7,37,8,35,9,32);
      q(fur,10,25,16,25,13,35,11,37,10,32);
      r(shadow,10,31,1,6);r(fur,8,35,2,1);
      q(edge,6,21,20,21,18,27,13,31,7,28);
      q('#d45243',7,23,19,22,17,27,13,30,8,28);
      q(coral,7,23,19,22,16,26,11,28,8,27);
      // Ear tilt on the listening frame, with fixed roots at the crown.
      const u=listen?2:0;
      q(edge,8,14,6-u,5,7-u,1,10-u,0,13-u,3,15,12,14,15);
      q(fur,9,13,7-u,5,8-u,2,10-u,1,12-u,4,14,12);
      q('#f5a29a',10,12,8-u,4,10-u,3,13,11);
      q(edge,13,11,18+u,2,21+u,1,23+u,2,23+u,6,18,17,13,16);
      q(fur,14,12,19+u,3,21+u,2,22+u,3,22+u,6,18,15);
      q('#f6a09a',16,11,20+u,4,21+u,4,20+u,8,17,13);
      q(edge,1,18,7,11,16,10,22,13,23,20,20,24,14,26,6,25,2,23,1,22);
      q(soft,2,18,8,12,16,11,21,13,22,20,19,23,14,25,6,24,2,22);
      q(fur,2,18,8,11,16,10,20,14,20,20,16,23,7,24,2,22);
      r(edge,2,19,2,1);r(edge,8,20);
      if(blink){r(edge,5,19,2);r(edge,13,19,2);}
      else{r(edge,5,17,1,2);r(edge,13,17,1,2);}
      r('#ffab90',13,20,4,2);r('#ffab90',14,19,2,1);
      flower(p,20,13);
    });
  }
  function bear(blink,raise){
    return sprite(46,43,p=>{
      const {oval:o,rect:r,poly:q}=p;
      const edge='#623635',fur='#c67043',light='#e99854',dark='#9c5034',snout='#ffda8b';
      for(const x of [9,35]){
        o(edge,x,8,7,7);o(light,x,8,6,6);o(dark,x,8,4,4);
      }
      o(edge,24,31,17,11);o(fur,24,31,16,10);o(light,23,30,15,8);o(snout,22,34,8,6);
      for(const x of [12,33]){
        const y=x===12 && raise?32:37;
        o(edge,x,y,6,5);o(dark,x,y,5,4);o(fur,x,y-1,5,3);o('#f6af60',x-1,y,3,2);
      }
      q(edge,8,21,38,20,42,31,34,28,24,31,10,27);
      q('#f3a734',9,22,37,21,40,29,33,27,23,30,11,26);
      r('#ffd76a',13,26,17,2);
      o(edge,21,15,18,13);o(fur,21,15,17,12);o(light,20,14,16,11);
      r('#ffb862',13,5,12,1);r('#ffb862',11,6,5,1);
      o(snout,15,20,8,5);o(snout,21,20,5,4);
      o(edge,16,18,2,1);r(edge,16,19,1,2);r(edge,14,21,2);r(edge,17,21,2);
      for(const x of [10,24]){r(edge,x,blink?16:14,blink?3:2,blink?1:3);r('#e67553',x+1,18,4,2);}
      // Honey pot.
      o(edge,7,36,7,6);o('#95583f',7,36,6,5);o('#ce7641',6,36,5,4);
      r(edge,1,30,12,3);r('#fcbc39',2,31,10,2);r('#fcbc39',4,32,3,4);r('#ffe477',3,31,7);
      o(edge,33,32,5,4);o(fur,33,32,4,3);
    });
  }
  function cat(blink,wag) {
    return sprite(39,40,p=>{
      const {rect:r,oval:o,poly:q,line:l}=p;
      const edge='#2e2047',fur='#686093',shade='#434075',pale='#ffe2bd';
      const a=wag?3:0;
      o(edge,32,29+a,6,7);o(fur,32,29+a,5,6);o(shade,32,29+a,3,4);o('#373461',33,28+a,2,2);
      l(edge,25,35,30,33,5);l(fur,26,35,30,34,3);
      o(edge,19,30,11,9);o(fur,19,30,10,8);o(shade,21,31,8,7);
      o(edge,21,37,6,2);o(fur,21,37,5,1);
      r(edge,9,30,10,10);r(fur,10,30,8,9);r(shade,14,32,1,6);
      r(cream,10,37,4,2);r(cream,15,37,3,2);
      q(pale,9,24,22,23,14,34);
      q(edge,2,16,3,3,12,10,19,10,27,2,27,17,30,20,26,20,27,22,16,26,6,25,1,21,3,20,0,19);
      q(fur,3,16,4,5,12,11,19,11,26,4,26,17,28,19,24,19,26,21,15,25,6,24,2,21,5,20,2,19);
      q('#efa09c',5,8,10,12,5,14);q('#efa09c',21,12,25,7,25,14);
      o(pale,12,21,6,3);r(edge,11,20,2,1);r(edge,12,21);
      for(const x of [6,18]) {
        if(blink)r(edge,x,18,3,1);
        else {r('#382944',x,16,2,3);r('#ffe49a',x,17,1,2);}
        r('#c5819b',x+1,20,3);
      }
      o('#ffdc79',13,14,2,2);o(fur,14,13,2,2);
      r('#b05b58',9,25,12,2);star(p,14,28);
    });
  }
  function boy(blink,breeze) {
    return sprite(38,43,p=>{
      const {poly:q,rect:r,oval:o}=p;
      const ink='#28203f',navy='#414379',lit='#56559a',gold='#eabc6d';
      r(ink,8,34,6,9);r(ink,16,34,6,9);r(ink,7,40,6,3);r(ink,15,40,6,3);
      for(const x of [8,16]){
        r('#77505b',x,38,5,4);r('#a6654d',x,38,5,1);r('#85545c',x-1,41,4);
      }
      const h=breeze?32:36;
      q(ink,9,21,24,20,31,30,37,h,28,39,19,37,8,37,3,36);
      q(navy,10,22,23,21,30,31,35,h,28,38,18,36,7,36,5,35);
      q('#30305e',20,25,26,34,35,h,28,38,19,36);
      q(gold,11,24,17,24,22,36,8,36);q('#754653',12,25,16,25,20,35,9,35);
      r(gold,14,27,1,7);r('#442d45',9,31,10,2);r(gold,13,31,3,2);
      o(ink,15,15,14,12);
      q(ink,1,14,5,8,16,1,22,1,33,10,29,21,21,26,7,25);
      q(navy,2,14,6,8,16,2,21,2,32,10,28,20,21,25,7,24);
      q(lit,4,13,7,8,16,2,21,2,28,8,19,5,15,6);
      q(gold,2,15,12,8,18,10,26,20,21,25,7,24);
      q(ink,3,15,12,9,18,11,25,20,20,24,7,23);
      q('#efad83',6,14,18,13,20,18,17,23,10,23,6,21);
      q('#ffd4a3',6,18,16,17,17,21,15,23,9,22,6,20);
      q('#583445',5,15,12,10,17,12,21,17,18,20,16,16,12,19,12,15,7,18,8,15);
      r(ink,7,blink?20:18,1,blink?1:2);r(ink,14,blink?20:18,1,blink?1:2);r('#f49078',15,21,2,1);
      q(lit,5,24,18,24,26,33,15,29,5,33);
      o(ink,14,25,2,2);o(gold,14,25,1,1);
      r(gold,23,9,1,5);r(gold,21,11,5);r(cream,23,11);
    });
  }
  const tails=new Map();
  function catTail(sway) {
    if(tails.has(sway))return tails.get(sway);
    const frame=sprite(40,35,p=>{
      const {oval:o}=p;
      // Curl the tip over, with a pale end that stands out against the sky.
      for(const edge of [true,false]){
        for(let i=0;i<=32;i++){
          const t=i/32;
          const x=18+Math.round(9*Math.sin(Math.PI*t*1.48)+sway*t);
          const y=34-Math.round(27*Math.sin(Math.PI*t*.69));
          const stripe=i>=25?'#ffdc93':i>=21?'#544c85':i>=15?'#9487c9':i>=11?'#534a85':'#7a6da9';
          const radius=(i<6?3:4)+Number(edge);
          o(edge?'#251c3e':stripe,x,y,radius,radius);
        }
      }
      p.rect('#fff4bb',7+sway,9,3,2);
    });
    tails.set(sway,frame);
    return frame;
  }
  const cache=new Map();
  function get(name,pose=0,blink=false) {
    const key=name+":"+pose+":"+Number(blink);
    if(!cache.has(key)) cache.set(key,name==='witch'?witch(pose,blink):[rabbit,bear,cat,boy][name](blink,pose));
    return cache.get(key);
  }
  return {surface,pens,sprite,star,get,catTail};
})();
