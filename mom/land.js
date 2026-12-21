'use strict';
const Landscape = (() => {
  const {pens,sprite}=Pixels;
  function random(seed){
    return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296);};
  }
  const leafSets=[
    ['#385443','#557645','#719249','#9ab648','#b4cf51','#c9dd64'],
    ['#693e3e','#904738','#bd603a','#dc843f','#eea949','#ffcd64'],
    ['#272449','#353964','#36547a','#407581','#4d948a','#71ae91']
  ];
  const soilSets=[
    ['#724444','#985744','#b77053','#c98058','#dd9f6f','#edb780'],
    ['#68383c','#884337','#a9573c','#bd683f','#d68755','#f1a762'],
    ['#281f40','#39294a','#483657','#564061','#715486','#826f9a']
  ];
  function sky(p,W,h,s) {
    const top=[[138,177,242],[245,165,132],[40,40,86]][s];
    const end=[[166,206,246],[255,222,164],[147,116,172]][s];
    for(let y=0;y<h;y++) {
      const mix=Math.min(1,y/(h*.83));
      const value=top.map((ch,i)=>Math.round(ch+(end[i]-ch)*mix));
      p.rect('rgb('+value.join(',')+')',0,y,W,1);
    }
  }
  function cloud(p,x,y,w,h,color,mirror) {
    // Shallow stair steps and two offset lobes, like a small tile cloud.
    const r=p.rect;
    const draw=(a,b,width,height)=>{
      const left=mirror?80-a-width:a;
      const x1=Math.round(x+left*w/80),x2=Math.round(x+(left+width)*w/80);
      r(color,x1,y-Math.round(b*h/21),x2-x1,Math.ceil(height*h/21));
    };
    for(const span of [[0,3,80,2],[4,5,72,2],[7,7,59,3],[12,10,50,4],
      [16,12,41,5],[25,13,27,3],[26,16,25,3],[29,18,21,2],
      [31,20,17,2],[35,22,10,2],[52,13,8,4],[58,11,5,2],
      [4,2,31,2],[12,1,17,2],[46,2,30,2],[59,1,14,2]])draw(...span);
  }
  function hill(p,W,Y,ref,color) {
    // Sparse, stepped contour. The x values below are proportions of the view.
    for(let i=1;i<ref.length;i++){
      const a=ref[i-1],b=ref[i],l=Math.round(a[0]*W),r=Math.round(b[0]*W);
      for(let x=l;x<r;x+=2) {
        const z=(x-l)/(r-l), y=Y+Math.floor(a[1]*(1-z)+b[1]*z);
        p.rect(color,x,y,Math.min(2,r-x),Y-y+1);
      }
    }
  }
  function pine(p,x,y,s,col){
    p.rect(col,x-1,y-10,2,10);
    for(let n=0;n<3;n++) {
      const a=Math.floor(s*(.16+.045*n)),b=y-s+Math.floor(n*s*.24);
      p.poly(col,x,b,x+a,b+s*.42,x-a,b+s*.42);
    }
  }
  function mill(p,x,y){
    const {rect:r,poly:q}=p;
    q('#c9a7a0',x-7,y,x-5,y-13,x+5,y-13,x+7,y);
    q('#ffedd2',x-6,y,x-4,y-13,x+3,y-13,x+3,y);
    r('#e6c8ae',x+3,y-11,2,11);r('#b38483',x-1,y-7,3,4);
    q('#a46e71',x-8,y-11,x-3,y-16,x+3,y-16,x+8,y-11);
    q('#da8c6b',x-6,y-12,x-2,y-16,x+1,y-16,x+5,y-12);
  }
  function sails(p,x,y,angle) {
    const {rect:r,line:l}=p;
    for(let i=0;i<4;i++){
      const a=angle+i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a);
      const bx=x+dx*4,by=y+dy*4,ex=x+dx*12,ey=y+dy*12;
      l('#9f7370',x-1,y-1,ex-1,ey-1,2);
      l('#b38276',bx-2,by-2,ex-2,ey-2,4);
      l('#e7bc95',bx-1,by-1,ex-1,ey-1,2);
      l('#f5d0a9',bx-1,by-1,ex-1,ey-1,1);
    }
    r('#976569',x-2,y-2,4,4);r('#ecc490',x-1,y-1,2,2);
  }
  function cottage(p,x,y) {
    const {rect:r,poly:q}=p;
    r('#815155',x-13,y-28,5,15);
    r('#bf795f',x-12,y-27,2,9);
    r('#914f41',x-19,y-18,39,18);r('#ebac67',x-17,y-17,28,17);r('#c3774f',x+11,y-17,7,17);
    r('#9d5844',x-16,y-15,2,15);r('#9d5844',x+9,y-15,2,15);
    q('#874a45',x-23,y-14,x-4,y-31,x+10,y-31,x+25,y-14);
    q('#ba543f',x-21,y-16,x-4,y-30,x+8,y-30,x+22,y-16);
    q('#e6754c',x-21,y-16,x-4,y-30,x+1,y-30,x-13,y-16);
    q('#874a45',x-20,y-15,x-4,y-29,x+11,y-15);
    q('#f3bd73',x-16,y-15,x-4,y-26,x+7,y-15);
    r('#854641',x-6,y-20,4,4);r('#ffdf84',x-5,y-19,2,2);
    r('#915244',x-7,y-11,7,11);r('#b36344',x-6,y-10,5,10);
    r('#ffdc84',x-3,y-5);
    r('#8e5445',x+2,y-11,6,7);r('#ffe98f',x+3,y-10,4,5);
    r('#b96245',x+5,y-10,1,5);r('#b96245',x+3,y-8,4);
  }
  function lake(p,w,F) {
    const {rect:r,oval:o}=p;
    const x=Math.floor(w*.8),y=F-98;
    o('#ffebad',x,y,11,11);o('#ffe699',x,y,10,10);o('#fff6c6',x-2,y-2,8,8);
    o('#efc687',x+4,y+3,2,1);o('#f7da8e',x-4,y-4,1,2);
    const pick=random(332);
    for(let i=0;i<66;i++){
      const a=pick(w),b=pick(F-51);
      if(Math.hypot(x-a,y-b)>14)r(i%3?'#dcc9e0':'#fff3b5',a,b);
    }
    hill(p,w,F,[[0,-38],[.13,-58],[.25,-44],[.33,-48],[.42,-36],[.54,-52],[.65,-40],[.7,-43],[.78,-36],[.95,-53],[1,-45]],'#66609a');
    hill(p,w,F,[[0,-37],[.15,-42],[.25,-35],[.36,-38],[.53,-31],[.63,-38],[.74,-35],[.89,-42],[1,-44]],'#484e88');
    for(let a=0;a<w;a+=4+pick(6))pine(p,a,F-26,7+pick(9),'#454778');
    for(let i=0;i<12;i++){
      const a=pick(w);r('#ffd69c',a,F-29+pick(2),1+pick(2),1);
    }
    r('#796fab',0,F-26,w,26);r('#a490c4',0,F-26,w,1);
    for(let i=0;i<55;i++)r(i%2?'#9987bb':'#625e9e',pick(w),F-24+pick(21),2+pick(14));
    for(let i=0;i<19;i++)r(i%3?'#ebbbac':'#ffe7ae',x-11+pick(14),F-25+pick(17),2+pick(8));
    hill(p,w,F,[[0,-35],[.14,-17],[.3,-7],[.4,-4],[.64,-6],[.78,-10],[.91,-19],[1,-30]],'#353962');
    for(const i of [0,1,2,3,4]){
      pine(p,i*11,F-14,54-i*8,'#333961');
      pine(p,w-(i+1)*10,F-12,57-i*8,'#2b305c');
    }
  }
  function millX(w) {
    // Leave a gap between the nearest ledge and the distant sails, including
    // wide iPhone browser windows with the address bar visible.
    const hero=.215*w;
    return Math.round(Math.min(w-12,hero+255,Math.max(w*.89,hero+218)));
  }
  function cottageX(w){return Math.floor(w*.535);}
  function horizon(w,F,s) {
    return sprite(w,F+2,p=>{
      sky(p,w,F+2,s);
      if(s===0) {
        hill(p,w,F,[[0,-26],[.10,-40],[.14,-43],[.21,-34],[.27,-31],[.34,-21],[.44,-32],[.46,-32],[.53,-25],[.57,-23],[.61,-28],[.69,-22],[.77,-35],[.8,-33],[.88,-39],[.94,-35],[1,-40]],'#83b7c3');
        mill(p,millX(w),F-30);
        hill(p,w,F,[[0,-14],[.09,-23],[.18,-24],[.29,-14],[.41,-19],[.48,-14],[.54,-17],[.64,-14],[.76,-21],[.87,-31],[.94,-31],[1,-25]],'#a6cc9d');
        const mx=millX(w);
        p.poly('#a6cc9d',mx-48,F-9,mx-9,F-31,mx+9,F-31,mx+50,F-9);
        const rnd=random(7834);
        for(let i=0;i<16;i++)p.rect('#98c49a',rnd(w),F-6-rnd(9),3+rnd(8));
      }else if(s===1){
        const x=Math.floor(.35*w);
        p.oval('#fff3b9',x,F-72,15,15);
        p.oval('#fff7cf',x,F-72,12,12);
        hill(p,w,F,[[0,-61],[.33,-42],[.62,-63],[.76,-49],[1,-63]],'#d89476');
        const rnd=random(741);
        for(let i=0;i<w;i+=8+rnd(6))pine(p,i,F-28,12+rnd(17),'#c07a61');
        hill(p,w,F,[[0,-42],[.29,-32],[.45,-23],[.68,-33],[.95,-31],[1,-43]],'#ad6b56');
        hill(p,w,F,[[0,-21],[.24,-14],[.43,-18],[.66,-17],[.86,-24],[1,-16]],'#d59c57');
        cottage(p,cottageX(w),F-20);
        hill(p,w,F,[[0,-15],[.22,-10],[.39,-8],[.63,-15],[.75,-11],[.87,-21],[1,-19]],'#e9b75e');
      } else lake(p,w,F);
    });
  }
  function tree(s,F) {
    const color=leafSets[s];
    return sprite(154,F+1,(p,c)=>{
      const {rect:r,poly:q,oval:o}=p;
      const bark=[['#704340','#965643','#be754b','#d69058'],['#613945','#89433b','#b9603b','#d18a43'],['#201d3d','#302648','#43335a','#5c4473']][s];
      // A low curved trunk with branches that reach into the sky.
      c.translate(0,F-128);
      q(bark[0],0,-95,32,-95,27,20,17,50,41,42,64,23,88,16,72,33,49,52,17,64,9,78,11,112,24,124,32,128,0,128);
      q(bark[1],0,-95,29,-95,25,21,13,56,41,45,65,25,78,22,48,50,16,61,6,80,9,116,20,123,22,128,0,128);
      q(bark[2],0,46,10,29,4,64,2,102,8,116,12,126,0,128);
      q(bark[2],10,60,36,48,43,48,15,59,6,73);
      q(bark[3],0,86,4,77,3,106,7,119,1,109);
      q(bark[0],27,54,45,47,60,29,51,47,43,52);
      q(bark[0],25,51,33,25,40,20,36,46,53,24,60,16,50,39,36,51);
      q(bark[1],28,49,35,33,36,40,33,48,46,39);
      q(bark[0],38,45,50,49,66,49,67,51,46,52);
      q(bark[1],41,44,51,47,62,49,47,49);
      r(bark[1],2,69,2,8);r(bark[0],9,94,2,5);
      r(bark[3],4,96,2,9);r(bark[2],6,102,2,7);
      const choose=random(714);
      // Small groups of two- or three-tone leaves break up the large canopy.
      function sprig(x,y,hue,size){
        const dark=color[hue],mid=color[hue+1],light=color[hue+2];
        const d=size;
        r(dark,x-d,y-2,d*2,5);
        r(dark,x-d+2,y-d+2,d*2-4,d*2-3);
        r(dark,x-2,y+d-2,5,3);
        r(mid,x-d+1,y-2,d*2-2,4);
        r(mid,x-d+2,y-d+1,d*2-5,d+3);
        r(mid,x-2,y+1,4,d-2);
        r(light,x-d+2,y-d+2,d,3);
        r(light,x-d+1,y-2,3,2);
        if(d>5)r(mid,x+1,y-3,3,2);
      }
      const clump=(x,y,z,hue)=>{
        o(color[hue],x,y,z,Math.floor(z*.66));
        o(color[hue+1],x-2,y-4,z-1,Math.floor(z*.60));
        for(let k=0;k<7;k++){
          const a=x-z+choose(z*2),b=y-choose(z/2);
          r(k%2?color[hue+1]:color[hue+2],a,b,3+choose(5),2+choose(4));
        }
      };
      for(let y=-9;y>=128-F-22;y-=14){
        for(let x=0;x<116;x+=19)clump(x+choose(8),y,17+choose(8),1+choose(3));
        for(let i=0;i<10;i++)sprig(choose(116),y-choose(12),choose(4),4+choose(5));
      }
      for(const [x,y,z] of [[4,21,14],[15,21,16],[31,16,18],[50,12,18],[69,13,21],[83,15,17],[96,10,16],[114,6,16],[124,1,14]])clump(x,y,z,0);
      for(const [x,y,z] of [[0,13,22],[21,11,14],[39,6,20],[65,7,20],[84,12,14],[105,3,19],[118,0,15]])clump(x,y,z,2);
      for(const [x,y,z,h] of [[0,27,6,1],[7,23,8,2],[16,22,8,1],[22,27,7,1],[28,23,8,2],[34,22,6,1],
        [45,20,6,1],[57,17,6,0],[67,19,6,1],[72,24,8,1],[79,26,8,2],[86,24,6,2],[92,17,5,2],[97,16,6,0],
        [102,11,7,1],[107,8,6,2],[116,8,7,2],[123,3,8,3],[132,1,5,2]])sprig(x,y,h,z);
      for(let i=0;i<30;i++){
        const x=choose(128),y=choose(14)-2;
        r(color[2+choose(4)],x,y,2+choose(5),2+choose(4));
      }
      sprig(59,39,0,7);sprig(65,39,1,7);sprig(62,42,2,5);
      clump(24,125,8,0);sprig(29,124,1,6);sprig(8,126,1,5);
    });
  }

  function meadow(s) {
    const leaf=leafSets[s],dirt=soilSets[s];
    return sprite(496,74,p=>{
      const {rect:r,poly:q}=p,rand=random(503+s),Y=10;
      r(dirt[2],0,Y,496,70);
      // Spacious runs of plain earth make the buttons and inventory easy to read.
      for(let i=0;i<185;i++){
        const x=rand(496),y=Y+8+rand(48);
        r(dirt[rand(3)+1],x,y,rand(4)+1,1+rand(2));
      }
      for(const [x,y,z] of [[74,13,16],[205,12,18],[260,18,13],[354,14,14],[435,18,18]]){
        const b=y+Y;
        q(dirt[0],x,b+4,x+4,b,x+z-5,b-1,x+z,b+3,x+z-1,b+9,x+z-6,b+13,x+4,b+12,x,b+10);
        q(dirt[1],x+1,b+4,x+4,b,x+z-6,b,x+z-1,b+3,x+z-1,b+8,x+z-7,b+12,x+4,b+11,x+1,b+9);
        q('#ffffff30',x+1,b+5,x+5,b+1,x+z-5,b,x+z-1,b+3,x+z-4,b+9,x+4,b+10,x+1,b+7);
        q(dirt[4],x+1,b+6,x+5,b+1,x+z-5,b,x+z-1,b+3,x+z-4,b+7,x+4,b+8);
        r(dirt[5],x+5,b+1,z-11,2);r(dirt[5],x+3,b+3,z-10,2);
        if(z>13){
          q(dirt[0],x+z-3,b+11,x+z,b+8,x+z+4,b+8,x+z+7,b+13,x+z+4,b+16,x+z-2,b+15);
          r(dirt[1],x+z-2,b+11,7,4);r(dirt[4],x+z,b+9,4,4);r(dirt[5],x+z,b+9,3);
        }
      }
      for(const x of [63,108,244,372,414,474]) {
        const d=9+rand(5);
        r(dirt[1],x+1,Y+4,2,d+2);
        r(leaf[1],x,Y+3,2,d+1);r(leaf[2],x,Y+4,1,d);
        r(leaf[3],x-1,Y+d-1,2,2);r(leaf[1],x-1,Y+d,2);
      }
      r(dirt[1],0,Y,496,7);r(leaf[1],0,Y,496,5);
      for(let x=0;x<496;x+=3+rand(5)) {
        const d=rand(4),k=rand(2);
        r(leaf[1],x,Y,4,5+d);r(leaf[2+k],x,Y,3,d+4);
        r(dirt[1],x,Y+5+d,3,1);
      }
      r(leaf[3],0,Y,496,4);r(leaf[4],0,Y,496,3);r(leaf[5],0,Y,496,1);
      for(let j=0;j<78;j++)r(leaf[2+rand(4)],rand(496),Y+rand(3),2+rand(5));
      for(let j=0;j<34;j++){
        const x=rand(496),y=3+rand(5);
        if(x>52&&x<140 || x>253&&x<288)continue;
        const far=4+rand(4);
        q(leaf[0],x-1,Y,x-3,y,x,y+1,x+1,Y-3,x+far-3,y,x+far,y-1,x+far-1,y+2,x+3,Y);
        r(leaf[1],x-2,y+1,2,2);r(leaf[2],x,Y-3,2,3);
        r(leaf[2],x+2,y+2,2,2);
        if(j%3===0)r(leaf[1],x+far,y-2,2,2);
      }
    });
  }
  function daisies(p,x,y,s,num=3) {
    const {rect:r,line:l}=p;
    for (let i=0;i<num;i++) {
      const left=x+7*i,top=y-7-i%2;
      r(leafSets[s][0],left,top+2,1,y-top-1);
      l(leafSets[s][1],left-3,y-3,left-1,y-1,2);
      l(leafSets[s][2],left+1,y-2,left+3,y-4,2);
      const petals=['#fffae4','#fff2b5','#c8c0f9'][s];
      r(petals,left-2,top-1,5,3);r(petals,left-1,top-2,3,5);
      r('#f3ad45',left-1,top-1,2,2);
    }
  }
  function fence(p,x,y,s) {
    const {rect:r,poly:q}=p;
    const [d,b,l,h]=[['#81483d','#ab6544','#d98e5d','#efb471'],['#753e35','#a45933','#d57e3f','#fcba57'],['#342740','#584361','#825e6c','#b78273']][s];
    q(d,x,y-21,x+41,y-13,x+41,y-7,x,y-15);
    q(l,x,y-20,x+40,y-12,x+40,y-9,x,y-17);
    q(b,x,y-10,x+40,y-5,x+40,y-1,x,y-6);
    for(const i of [0,1,2]){
      const a=x+4+i*15,t=y-26+i*3;
      r(d,a,t,6,y-t);r(l,a+1,t+2,4,y-t-2);r(b,a+1,t+1,2,y-t-1);
      r(h,a,t,5,2);r(d,a+2,t+6,1,2);
    }
  }
  function sign(p,x,y,s) {
    const {poly:q,rect:r}=p;
    const a=s===2?'#3b2944':'#704032',b=s===2?'#cb8955':'#eca260';
    r(a,x-2,y-22,5,22);r(b,x-1,y-21,3,21);
    r(a,x-11,y-19,22,11);r(a,x-10,y-20,20,13);
    r(b,x-10,y-18,20,9);r('#f3bf74',x-9,y-19,18,2);
    r(a,x-5,y-14,8,2);
    q(a,x+1,y-17,x+6,y-13,x+1,y-10);
    r('#b56743',x-8,y-11,3,1);
  }
  function island(p,x,y,w) {
    const {rect:r,poly:q}=p;const a=x-Math.floor(w/2);
    q('#67433d',a,y+2,a+w,y+2,a+w-2,y+10,a+w-4,y+13,a+4,y+13,a+1,y+10);
    q('#a45d4a',a+1,y+3,a+w-1,y+3,a+w-3,y+10,a+w-5,y+12,a+4,y+12);
    for(let k=4;k<w-5;k+=5) {
      const b=y+7+k%3;
      r('#c78154',a+k,b,5,3);r('#db955c',a+k,b,3,2);
      if(k%4===0)r('#7b443c',a+k,b+2,2);
    }
    r('#594537',a+1,y, w-2,8);r('#594537',a,y+1,w,5);
    r('#7da046',a+1,y+1,w-2,5);r('#aec84c',a+1,y+1,w-2,4);r('#d3df62',a+2,y+1,w-4,2);
    for(let k=3;k<w-3;k+=k%3===1?5:4){
      const d=2+(k%7)%3;
      r('#48613c',a+k,y+5,3,d);r('#859c37',a+k,y+4,2,d);
      r('#a8bc48',a+k,y+3,2,2);r('#97b642',a+k+1,y+2,3);
    }
    for(let k=5;k<w-9;k+=11) {
      r('#704137',a+k,y+12,7,2);r('#8a4a34',a+k,y+12,5,1);
    }
  }
  function lamp(p,x,y,t) {
    const {rect:r,poly:q}=p,ink='#33243f',bronze='#89526a';
    r(ink,x-4,y-5,9,5);r(ink,x-2,y-42,5,40);r(bronze,x-1,y-42,2,37);
    r(ink,x-5,y-35,11,3);
    q(ink,x-7,y-48,x+8,y-48,x+5,y-34,x-4,y-34);
    q('#f9994f',x-5,y-47,x+6,y-47,x+4,y-36,x-3,y-36);
    r('#ffe684',x-3,y-46,7,9);r(Math.sin(t*5)>.2?'#fff8c5':'#ffeaa1',x-2,y-45,5,7);
    q(ink,x-9,y-47,x-1,y-55,x+2,y-55,x+10,y-47);
    q(bronze,x-6,y-49,x,y-54,x+5,y-49);
    r(ink,x-1,y-57,3,3);
  }

  // Three silhouettes and flower shapes make the hiding places recognisable
  // even at a glance. Each plant is painted once, then shifted as a sprite.
  function flowerBush(kind) {
    return sprite(62,36,p=>{
      const {rect:r,oval:o,poly:q,line:l}=p;
      const leaf=['#202747','#2a465b','#2c6267','#448969','#69b57b','#9bc982'];
      const petals=[
        ['#824339','#e68a39','#ffcb54','#fff8aa'],
        ['#713451','#d65877','#ff90a5','#ffe4cc'],
        ['#433e89','#6977d1','#90bfff','#eff3ff']
      ][kind];
      const mounds=[
        [[12,25,10],[22,18,10],[32,16,11],[46,21,10],[53,27,7]],
        [[10,26,8],[18,20,10],[30,15,12],[43,18,10],[52,26,9]],
        [[11,24,9],[20,18,9],[32,19,11],[45,18,10],[50,24,9]]
      ][kind];
      for(const [x,y,d] of mounds){
        o(leaf[0],x,y,d+1,d);o(leaf[2],x,y,d-1,d-1);
        o(leaf[3],x-1,y-2,d-2,d-3);
      }
      o(leaf[0],31,29,27,7);r(leaf[1],8,24,46,8);o(leaf[2],28,24,21,8);
      function sprout(x,y,side,height,tone){
        const a=x+side*height;
        q(leaf[0],x,y,x-side,y-4,a-2*side,y-height,a+2*side,y-height,
          a+side,y-height+4,x+3*side,y);
        q(leaf[tone],x+side,y-1,x,y-4,a,y-height+1,a+side,y-height+2,
          a-side,y-height+5,x+2*side,y-1);
        l(leaf[tone+1],a,y-height+1,x+2*side,y-4);
      }
      for(const [x,y,h,d] of [[9,33,7,2],[15,24,6,3],[22,19,5,3],[31,16,6,3],[40,21,6,3],[50,24,6,3],[52,33,7,2],
          [19,34,7,3],[27,31,6,2],[34,35,6,2],[44,34,6,3]]){
        sprout(x,y,-1,h,d);sprout(x,y,1,h-1,d+1);
      }
      function flower(x,y,tiny) {
        const [edge,shade,light,tip]=petals;
        if(tiny){
          r(edge,x-3,y-1,7,3);r(edge,x-1,y-3,3,7);
          r(light,x-2,y-1,5,2);r(light,x-1,y-2,2,5);r(tip,x,y-2,2,2);
          r('#ffba49',x,y,2,2);return;
        }
        if(kind===1){
          // Pink tulips with a notched rim.
          q(edge,x-5,y-5,x-2,y-4,x,y-6,x+2,y-4,x+5,y-5,x+5,y+1,x+2,y+5,x-2,y+5,x-5,y+1);
          q(shade,x-4,y-3,x,y-4,x+4,y-3,x+4,y+1,x+1,y+4,x-1,y+4,x-4,y+1);
          q(light,x-4,y-3,x-1,y-1,x,y-4,x+2,y-1,x+4,y-3,x+3,y+1,x,y+3,x-3,y+1);
          r(tip,x-3,y-2,2,3);r(tip,x,y-3,1,2);
        }else {
          for(const [dx,dy] of [[-3,0],[0,-3],[3,0],[0,3]])o(edge,x+dx,y+dy,3,3);
          for(const [dx,dy] of [[-3,0],[0,-3],[3,0],[0,3]]) {
            o(shade,x+dx,y+dy,2,2);
            r(light,x+dx-1,y+dy-2,3,3);r(tip,x+dx-1,y+dy-2,2,1);
          }
          o(kind===2?'#5264ac':'#b5592c',x,y,2,2);
          r(kind===2?'#ffce77':'#ffab3e',x-1,y-1,3,3);
          r('#fff9cf',x-1,y-1,2,1);
        }
      }
      const bunches=[
        [[11,22],[23,15],[37,12],[47,23],[29,26],[18,28,1],[39,23,1],[51,17,1]],
        [[13,22],[22,13],[32,9],[44,15],[36,23],[51,24],[24,25,1],[43,28,1],[8,27,1]],
        [[12,21],[21,14],[29,23],[42,13],[49,23],[16,28,1],[33,13,1],[40,23,1]]
      ];
      for(const f of bunches[kind])flower(...f);
      for(const x of [13,23,40,51]){r(leaf[2],x,33,3,2);r(leaf[4],x,31,1,2);}
    });
  }

  return {flowerBush,millX,cottageX,horizon,tree,meadow,daisies,fence,sign,island,lamp,cloud,sails};
})();
