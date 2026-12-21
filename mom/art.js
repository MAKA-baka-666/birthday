'use strict';
// Original pixel glyphs are shared by the world, inventory and touch controls.
const Paint = (() => {
  const ink='#5a303b';
  const {round,sin,cos,PI}=Math;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const {surface,pens}=Pixels;
  function map(c,rows,palette,x=0,y=0) {
    rows.forEach((r,j)=>{for(let i=0;i<r.length;i++) {
      if(palette[r[i]]) {c.fillStyle=palette[r[i]]; c.fillRect(i+x,j+y,1,1);}
    }});
  }
  // The same 24-pixel rose grows in the hanging planter and travels as a gift.
  // Each of its four silhouettes is cached once, including the folded leaves.
  const roses=[];
  function rose(stage=3) {
    if(roses[stage])return roses[stage];
    const cv=surface(24,24), c=cv.getContext('2d');
    const palette={
      '#':'#441c38',d:'#851738',s:'#b51532',r:'#e51e39',p:'#ff4350',h:'#ff9690',
      a:'#193740',b:'#25634b',g:'#429352',l:'#83c656',y:'#beeb77'
    };
    const draw=(x,y,rows)=>map(c,rows,palette,x,y);
    draw(9,10,[
      '...aaa','..alga','..aga.','.alga.','.aga..','.aga..','aga...',
      'aga...','aga...','aga...','.aga..','.aga..','.ala..','..aa..'
    ]);
    draw(1,11,[
      'aaaa.....','alylaa...','agllgaa..','.agbgga..','.aggbgla.','..abbbbaa','....aaaaa'
    ]);
    draw(11,14,[
      '.......aaaa','.....aalgla','...aayllgga','..algllbga.','.aglgbgga..','agbgbaaa...','aaaaa......'
    ]);
    // Green sepals cup the bud at every stage.
    draw(8,10,['a......aa','agaa.aaga','.aggggba.','..aabba..','...aa....']);
    if(stage===0)draw(10,6,[
      '...##..','..#pr#.','.#hrsd#','.#rrsd#','.#rsda#','..abga.','...aa..'
    ]);
    if(stage===1)draw(9,3,[
      '...####..','..#phpr#.','.#prdsrr#','#hrpsdpr#','#prrrpsd#',
      '#rrspssd#','.#rssdd#.','.#ssddg#.','..aabga..','....aa...'
    ]);
    if(stage===2)draw(7,2,[
      '....#####....','..##hprrd##..','.#prssdrrhp#.','#hrdrpprdsr#.',
      '#prsrdspssp#.', '#rrprrsdrprr#','#srrpppprrsd#','.#srrssrrsd#.',
      '.#dsrssssd#..','..#ddssdd#...','....#####....'
    ]);
    if(stage===3)draw(5,0,[
      '......######.....',
      '...###hppprr##...',
      '..#ppprssddrrp#..',
      '.#hrssdprrrdsrp#.',
      '#hprsdrphprdsrr#.',
      '#prssrdssprddsp##',
      '#rrpprrrrddsrprp#',
      '#srhhppssssrprrs#',
      '.#rrrppprrpprrsd#',
      '.#srssrrrprsssd#.',
      '..#srrssrrrsdd#..',
      '...#dssrrssd##...',
      '.....#######.....'
    ]);
    roses[stage]=cv;
    return cv;
  }
  function makeIcon(which) {
    if(which==='rose')return rose();
    const side=which==='carrot'||which==='star'?16:24;
    const cv=surface(side,side), c=cv.getContext('2d');
    const pix=(x,y,w,h,color=ink)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const stamp=(rows,colors,x,y)=>map(c,rows,{'#':ink,...colors},x,y);
    function star(cx,cy,r) {
      const rows=['.......##.......','......#hh#......','......#hy#......','.....#hhyy#.....','.....#hyyy#.....','.####hyyyyy####.','#hhhhhyyyyyyyoo#','.#hyyyyyyyyyoo#.','..#yyyyyyyyoo#..','...#yyyyyooo#...','...#yyyyyyoo#...','...#yyyoooyo#...','..#hyoo##oyoo#..','..#yo##..##oo#..','..###......###..'];
      c.save();c.translate(cx,cy);c.scale(r/16,r/16);stamp(rows,{y:'#ffd53a',h:'#ffffaa',o:'#ec882d'},-8,-7);c.restore();
    }
    switch(which) {
      case 'silver':case 'gold': {
        const metals=which==='silver'?{w:'#fffde7',g:'#acd9ff',s:'#8195c0',r:'#72a5f4'}:{w:'#fffab3',g:'#ffd450',s:'#dc842a',r:'#ed5558'};
        stamp(['.............#####...','............#wwggg#..','...........#wwggggg#.','..........#wgg###ggg#','..........#wg#...#gg#','..........#wg#...#gs#','..........#ggg###ggs#','.........#wgsgggggs#.','........#wgs##ggss#..','.......#wgs#..####...','......#wgs#..........','.....#wgs#...........','....#wgs#............','...#wggs#............','..#wgs#gs#...........','.#wgs#.##............','#wggs#...............','#sgggs#..............','.##ss#...............','...##................'],metals,1,2);
        break;
      }
      case 'carrot':
        stamp(['.....@@@....@@..','....@hlg@..@hl@.','....@hlg@@@hlg@.','.....@gg@lhllg@.','......@@gglg@@..','.....#####@@....','....#oyyoo##....','...#ohyooor#....','...#oyoooor#....','..#ooooorr#.....','..#oyrrro#......','.#oyooor#.......','.#oooorr#.......','#oorrr##........','#orr##..........','####............'],{'@':'#344f3e',l:'#9dbc4e',g:'#62833d',h:'#f9e77a',y:'#ffb635',o:'#ff8c30',r:'#eb5b2b'},0,0);
        break;
      case 'daisy':
        stamp([
          '.......#####.......','......#yyyyy#......','......#yhyyy#......','...####yhyyy####...','..#yyhyyyyyyhyyy#..','.#yhhyyoooooyyyyy#.','.#yyyyyohyoyyyyyy#.','..#yyyyooyoyyyyy#..','...####yyyyy####...','......#yyyyy#......','......#oyyyo#......','.......##g##.......','.#####..#g#..#####.','#hhggg###g###hhggg#','#lgggggl#g#lglllll#','.#llgggl#g#llllll#.','..##llgl#g#llgg##..','....####g#g####....','........#g#........','........#g#........','.........#.........'
        ],{y:'#ffce51',o:'#e97c3b',h:'#fff498',l:'#46703c',g:'#809b42'},2,2);
        break;
      case 'star':star(8,7,16);break;
      case 'paw':{
        const {oval}=pens(c);
        for(const [x,y] of [[4,10],[9,6],[15,6],[20,10]]){
          oval(ink,x,y,2,3);oval('#fa9980',x,y,1,2);
        }
        oval(ink,12,16,6,5);oval(ink,8,18,4,3);oval(ink,16,18,4,3);
        oval('#ec8167',12,16,5,4);oval('#ec8167',8,18,3,2);oval('#ec8167',16,18,3,2);
        pix(10,13,3,2,'#ffcaa3');
        break;
      }
      case 'flag':
        pix(4,2,3,21);pix(5,3,1,19,'#ffcd76');
        stamp(['.###.','#hyy#','#yyo#','.###.'],{h:'#fff9cb',y:'#ffda56',o:'#e57d32'},3,0);
        stamp(['.#######........','#ppppppp###...##','#prrrrrrppp###r#',
          '#prrrrrrrrrrrrs#','#prhhrrhhrrrrs#.','#prhhhhhhrrrs#..',
          '#prhhhhhhrrs#...','#rrrhhhhrrrs#...','#rrrrhhrrrrrs#..',
          '#rrrrrrrrrrrss#.','#sssssrrrrrrrss#','######ssssrrrss#',
          '......#########.'],{p:'#ff9370',r:'#ed4348',s:'#bb293e',h:'#fff3c6'},6,3);
        break;
      case 'wave':
        stamp(['...........##.......','.....##...#hh#......','....#hy#..#hy#...##.','...#hry#.#hyy#..#hy#','...#hryy#hhry#.#hyy#','..#hyoyyhhrryy#hyry#','.#hyrrooyrrrryyyrry#','.#hyroorrrrooyyyryy#','#hhhhhhhhhyyyyyyyyy#','#yyyyyyyyyyyyyyyooo#','.##################.'],{h:'#fffbca',y:'#ffc12a',r:'#ef6b28',o:'#ff9c31'},2,6);break;
      case 'cake':
        stamp(['...##.....##.....##....','...#p#....#b#....#p#...','...#w#....#w#....#w#...','...#p#....#b#....#p#...','...#w######w######w#...','..#hhwwwppwhhwwppwhh#..','.#whwwwprrpwwwprrpwww#.','.#wwwwwwppwwwwwppwwww#.','.#hwwwpwwwwpwwwwwpwwh#.','.#mpwwpwppwpwwppwpwpm#.','.#mmppmmppmmppmmppmmm#.','.#yyyyyyyyyyyyyyyyyym#.','.#ppppppppppppppppppm#.','.#wwwwwwwwwwwwwwwwwwm#.','.#yyyyyyyyyyyyyyyyyym#.','##mmmmmmmmmmmmmmmmmmm##','#wbbbbbbbbbbbbbbbbbbbw#','.#####################.'],{p:'#ff8498',r:'#d83356',w:'#fff8e6',h:'#ffddb6',m:'#cb685d',y:'#ffbe65',b:'#93e1eb'},0,4);break;
      case 'pause':pix(5,4,5,16);pix(14,4,5,16);break;
      case 'sound':case 'mute':
        pix(2,9,5,7);pix(7,7,2,11);pix(9,5,2,15);pix(11,4,2,17);
        if(which==='mute'){
          for(let i=0;i<6;i++){pix(15+i,9+i,2,2);pix(20-i,9+i,2,2);}
        }else{
          pix(15,8,2,2);pix(16,10,2,5);pix(15,15,2,2);pix(18,5,2,2);pix(20,7,2,3);pix(21,10,2,5);pix(20,15,2,3);pix(18,18,2,2);
        }
        break;
      case 'left':case 'right':case 'jump':
        c.translate(12,12);
        if(which==='left') c.scale(-1,1);
        if(which==='jump') c.rotate(-Math.PI/2);
        pix(-9,-3,11,6);
        for(let i=0;i<8;i++)pix(i,-8+i,2,16-2*i);
        pix(8,-1,2,2);
        break;
      case 'spark':
        pix(10,0,4,24,'#ffec72');pix(0,10,24,4,'#ffec72');pix(7,7,10,10,'#ffe26d');pix(9,9,6,6,'#fffce8');break;
      case 'heart':
        stamp(['.###..###.','#ppp##ppp#','#pwpprrrr#','#ppprrrrr#','#rrrrrrrr#','.#rrrrrr#.','..#rrrr#..','...#rr#...','....##....'],{p:'#ff9a96',r:'#fb5b6d',w:'#fff'},7,8);break;
    }
    return cv;
  }
  const icons={};
  function icon(name) {return icons[name] || (icons[name]=makeIcon(name));}
  function label(elem,name) {
    elem.width=elem.height=48;
    const c=elem.getContext('2d');
    c.imageSmoothingEnabled=false;
    c.drawImage(icon(name),0,0,48,48);
  }

  // Hand-set 14 px glyphs keep the chapter plaque consistent on iOS and Windows.
  // Each stroke is [left, top, width, height]; the source text stays in the DOM.
  const glyph={
    '阳':[[0,1,5,1],[0,1,2,13],[4,2,1,2],[3,4,1,2],[4,6,1,2],[3,8,2,2],[1,9,2,1],
          [6,1,7,2],[6,3,2,11],[11,3,2,11],[8,6,3,1],[8,12,4,1]],
    '光':[[6,0,2,6],[1,1,2,2],[2,3,2,2],[11,1,2,2],[10,3,2,2],[0,6,14,2],[4,8,2,2],[3,10,2,1],[2,11,2,1],[0,12,3,2],[8,8,2,5],[9,12,5,2],[12,10,2,2]],
    '花':[[0,1,14,1],[3,0,2,4],[9,0,2,4],[4,4,2,2],[3,6,2,2],[1,7,2,2],[0,8,1,2],[3,8,2,6],[7,4,2,9],[11,5,2,2],[10,7,2,1],[9,8,2,1],[8,12,6,2],[12,10,2,2]],
    '园':[[0,0,13,2],[0,2,2,12],[11,2,2,12],[2,12,9,1],[4,3,5,1],[3,5,7,1],[4,6,2,3],[3,9,2,2],[7,6,2,5],[8,9,2,2]],
    '森':[[6,0,2,7],[1,1,12,1],[4,2,2,2],[2,4,2,1],[0,5,2,1],[8,2,2,2],[10,4,2,1],[12,5,2,1],[0,8,14,1],[3,7,1,7],[10,7,1,7],[2,9,1,2],[1,11,1,2],[0,12,1,2],[4,9,1,2],[5,11,1,2],[9,9,1,2],[8,11,1,2],[7,12,1,2],[11,9,1,2],[12,11,1,2],[13,12,1,2]],
    '林':[[0,3,6,1],[2,0,2,14],[1,5,1,3],[0,8,1,2],[4,5,1,2],[5,7,1,2],[7,3,7,1],[9,0,2,14],[8,5,1,3],[7,8,1,2],[6,10,1,2],[5,12,1,1],[11,5,1,3],[12,8,1,2],[13,10,1,2]],
    '木':[[6,0,2,14],[0,3,14,2],[5,5,1,2],[4,6,1,2],[3,8,1,2],[2,9,1,2],[0,11,2,2],[8,5,1,2],[9,6,1,2],[10,8,1,2],[11,9,1,2],[12,11,2,2]],
    '屋':[[1,0,12,1],[1,1,2,10],[11,1,2,3],[3,3,9,1],[0,10,2,4],[3,5,11,1],[5,6,2,1],[4,7,2,1],[4,8,8,1],[10,6,1,1],[11,7,1,1],[12,8,1,1],[7,9,2,4],[4,10,9,1],[2,12,12,2]],
    '星':[[2,0,10,1],[2,1,2,5],[10,1,2,5],[4,2,6,1],[4,5,6,1],[2,7,2,2],[1,8,1,2],[0,9,1,2],[4,7,9,1],[6,6,2,7],[3,10,9,1],[0,12,14,2]],
    '空':[[6,0,2,2],[0,2,14,1],[0,3,2,2],[12,3,2,2],[4,4,2,2],[2,5,2,1],[0,6,2,1],[8,4,2,1],[10,5,2,1],[12,6,2,1],[2,8,10,1],[6,9,2,3],[0,12,14,2]],
    '山':[[6,0,2,12],[0,4,2,10],[12,4,2,10],[2,11,10,2]],
    '丘':[[9,0,3,1],[5,1,5,1],[2,2,4,1],[2,3,2,9],[4,5,10,2],[9,7,2,5],[0,12,14,2]]
  };
  const digits=[
    ['.####.','##..##','##..##','##..##','##..##','##..##','##..##','##..##','.####.'],
    ['..##..','.###..','####..','..##..','..##..','..##..','..##..','..##..','######'],
    ['.####.','##..##','....##','...##.','..##..','.##...','##....','##....','######'],
    ['.####.','##..##','....##','...##.','..###.','....##','....##','##..##','.####.']
  ];
  function chapter(name,n,total,trail) {
    const title=document.getElementById('placePixels'),count=document.getElementById('countPixels');
    title.width=62;title.height=14;
    const p=pens(title.getContext('2d'));
    Array.from(name).forEach((char,i)=>{
      for(const [x,y,w,h] of glyph[char])p.rect(ink,i*16+x,y,w,h);
    });
    if(trail){count.width=48;count.height=12;return;}
    count.width=20;count.height=10;
    const c=count.getContext('2d');
    map(c,digits[n],{'#':ink},0,0);
    map(c,digits[total],{'#':ink},14,0);
    for(let j=0;j<10;j++)pens(c).rect(ink,11-Math.floor(j/3),j,1);
  }

  function distance(percent){
    const c=document.getElementById('countPixels').getContext('2d');
    const {rect:r}=pens(c),x=round(38*percent/100);
    c.clearRect(0,0,48,12);
    r(ink,3,3,42,7);r('#d2a078',4,4,40,5);
    r('#f59b34',4,4,x+2,5);r('#ffdd64',4,4,x+2,3);
    map(c,['.##..##.','#pp##pp#','#hprrrr#','#rrrrrr#','.#rrrr#.','..#rr#..','...##...'],
      {'#':ink,p:'#ff9081',r:'#ff5361',h:'#fff9cd'},x+1,2);
  }

  function welcome() {
    const sky=document.getElementById('dawn');
    sky.width=128;sky.height=268;
    const c=sky.getContext('2d'), p=pens(c);
    c.drawImage(Landscape.horizon(128,220,0),0,0);
    Landscape.cloud(p,60,65,64,16,'#fff7e9');
    Landscape.cloud(p,-18,89,74,17,'#fff7e9',true);
    Landscape.sails(p,Landscape.millX(128),176,PI/4);
    const tree=Landscape.tree(0,128);
    c.drawImage(tree,0,0,154,96,-26,-5,154,96);
    Landscape.fence(p,0,219,0);
    Landscape.daisies(p,73,220,0);
    c.drawImage(Landscape.meadow(0),0,210);
    c.drawImage(Pixels.get(0),89,182);
    const little=document.getElementById('little-witch');
    little.width=48;little.height=44;
    little.getContext('2d').drawImage(Pixels.get('witch'),0,0);
  }

  const prizes=['silver','gold','rose'];
  const U=3.375;
  class Renderer {
    constructor(canvas) {
      this.canvas=canvas;
      this.c=canvas.getContext('2d',{alpha:false});
      this.p=pens(this.c);
      this.lowMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.lite=this.lowMotion;
    }
    size(w,h) {
      this.w=w;this.h=h;
      this.W=this.canvas.width=round(w/U);
      this.H=this.canvas.height=round(h/U);
      this.c.imageSmoothingEnabled=false;
      this.floor=h*.797;
      this.F=round(this.floor/U);
      this.scene=-1;
    }
    camera(g) {
      if(g.stage===2)return round(clamp(g.x-this.w*.38,125-.145*this.w,Math.max(0,1550-this.w)));
      if(g.stage===3)return round(Math.min(499-this.w/2,g.x-130));
      if(g.stage===1)return (Journey.forest.start+Journey.forest.bear-this.w/this.scaleX)/2;
      return round(clamp(g.x-this.w*.385,143-this.w*.215,Math.max(0,1550-this.w)));
    }
    screenX(world){return (world-this.left)*this.scaleX;}
    x(world){return round(this.screenX(world)/U);}
    y(high){return this.F-round(high/U);}
    stamp(id,x,y,size=24) {
      const d=round(size),left=round(x-d/2),top=round(y-d/2);
      this.c.drawImage(icon(id),left,top,d,d);

    }
    sparkle(x,y,r=2) {
      this.p.rect('#ffd05c',x-r,y,2*r+1);this.p.rect('#ffd05c',x,y-r,1,2*r+1);
      this.p.rect('#fff5ba',x,y-1,1,3);
    }
    heart(x,y) {
      map(this.c,['.##.##.','#######','#######','.#####.','..###..','...#...'],{'#':'#f4685e'},x-3,y-3);
    }
    sky(s,t){
      const {W,F,c,p}=this;
      if(this.scene!==s){
        this.scene=s;
        this.bg=Landscape.horizon(W,F,s);
        this.tree=Landscape.tree(s,F);
        this.ground=Landscape.meadow(s);
        // Cache the stepped cloud contours, the only moving background layer.
        this.clouds=Pixels.sprite(W+30,F,b=>{
          if(s<2) {
            const color=s===0?'#fff6e6':'#ffdfaf';
            Landscape.cloud(b,.235*W,.425*F,.25*W,21,color);
            Landscape.cloud(b,.70*W,.30*F,.25*W,20,color,true);
          }
        });
      }
      c.drawImage(this.bg,0,0);
      if(s<2){
        c.drawImage(this.clouds,round(7*sin(t*.092)-.015*this.left),0);
        const x=round(W*.57+sin(t*.16)*6),y=round(F*.22+sin(t*.7));
        for(let k=0;k<2;k++){
          const high=(t+k*.2)%.94<.46;
          map(c,high?['#.....#','.#...#.','..###..','...#...']:['.......','##...##','..###..','...#...'],{'#':'#fff9e9'},x+10*k,y+4*k);
        }
        if(s===0)Landscape.sails(p,Landscape.millX(W),F-44,PI/4+t*.138);
        else {
          const house=Landscape.cottageX(W)-11;
          for(let i=0;i<3;i++){
            const rise=(t*.25+i/3)%1;
            p.oval('#ffdfb1',house+7*rise,F-51-14*rise,1+round(rise*2),1+round(rise));
          }
        }
      }else{
        for(let i=0;i<5;i++) {
          if(sin(t*1.45+i*5)>.42)this.sparkle(round(W*(.14+.121*i)),round(F*.21)+i*13%34,i%2+1);
        }
      }
    }

    path(g,s,t) {
      const {F,W,p,c}=this;
      const shift=g.stage===1?0:this.left-(g.stage===2?125-this.w*.145:143-this.w*.215);
      const tx=round(Math.min(0,-shift*.18))-(g.stage===3?33:0);
      Landscape.fence(p,round(6-shift/U),F-1,s);
      if(tx>-154)c.drawImage(this.tree,tx,0);
      const ox=round(-shift/U);
      for(let x=ox%this.ground.width;x<W;x+=this.ground.width)c.drawImage(this.ground,x,F-10);
      if(g.stage===3){
        Landscape.lamp(p,this.x(844),F,t);
        Landscape.daisies(p,this.x(216),F,s,3);
        Landscape.daisies(p,this.x(737),F,s,2);
        return;
      }
      if(g.stage===2){
        if(!g.catScene) {
          Landscape.sign(p,this.x(1345),F,s);
          Landscape.daisies(p,this.x(1198),F,s,3);
        }
        return;
      }
      if(s===1){
        Landscape.daisies(p,this.x(183),F,s,2);
        Landscape.daisies(p,this.x(12),F,s,2);
        if(g.onTrail){
          const goal=this.x(Journey.forest.finish);
          p.oval('#773d4180',goal,F,8,1);
          p.rect(ink,goal-1,F-28,4,28);
          p.rect('#ffcd76',goal,F-27,2,26);
          this.stamp('flag',goal+9,F-35,32);
          if(!this.lite)this.sparkle(goal-5,F-45+round(2*sin(t*3)),1);
        }
      }else {
        Landscape.daisies(p,this.x(213),F,s);
        Landscape.daisies(p,this.x(1265),F,s,2);
        Landscape.sign(p,this.x(Math.min(919,143+.705*this.w)),F,s);
        Landscape.sign(p,this.x(1372),F,s);
      }
    }
    rosePlanter(g) {
      const {p,c,F}=this, x=this.x(125), y=F-63;
      if(x < -24)return;
      const {rect:r,line:l,poly:q}=p;
      // Brass chains and terracotta hang above the witch, clear of the flowers.
      for(const k of [-1,1]){
        const ax=x+12*k;
        r('#462748',ax-1,0,2,y+2);
        r('#d59664',ax,0,1,y+2);
        for(let v=y-3;v>0;v-=7)r('#ffdf98',ax-1,v,2,2);
        l('#ffce73',ax,y-2,x+9*k,y+2);
      }
      for(const k of [-1,1]){
        q('#245451',x,y+1,x+3*k,y-4,x+9*k,y-4,x+7*k,y+1);
        l('#83c656',x+3*k,y,x+8*k,y-4);
      }
      if(g.catScene){
        const travel=g.found?1-g.found/Journey.foundDuration:1;
        const opening=g.found && !this.lowMotion && travel<.72;
        const stage=g.n-Number(opening);
        c.drawImage(rose(stage),x-16,y-31,32,32);
        if(g.found&&!opening&&!this.lite){
          const spread=round((travel-.72)*14);
          this.sparkle(x-9-spread,y-21-spread,1);
          this.sparkle(x+10+spread,y-27-spread,2);
        }
      }
      q('#40233e',x-10,y+1,x+11,y+1,x+8,y+11,x-7,y+11);
      q('#a94b45',x-9,y+2,x+10,y+2,x+7,y+10,x-6,y+10);
      r('#d36a4f',x-6,y+4,12,5);
      r('#54283f',x-12,y,25,5);r('#f39e61',x-11,y+1,23,3);
      r('#ffe19e',x-10,y+1,20);r('#bb5446',x-10,y+3,21);
      map(c,['oo.oo','ooooo','.ooo.','..o..'],{o:'#ffe4a4'},x-2,y+5);
    }
    catGarden(g,t){
      const {p,c,F,W}=this;
      const index=g.hidingSpot, done=!g.catScene;
      const progress=g.found?1-g.found/Journey.foundDuration:0;
      const blink=!g.found && t%4.1>3.97;
      const cat=Pixels.get(2,Number(sin(t*3)>0),blink);
      const shift=round((this.left-(125-.145*this.w))/U);
      const centers=Journey.flowerCenters.map(r=>round(r*W)-shift);
      const a=centers[index];
      const peek=g.peeking;
      const arc=this.lowMotion?1:sin(PI*progress);
      const jumpY=F-round((g.done?36:26)*arc)-(g.done?0:10);
      const inFront=g.done&&progress>=.54;
      if(!this.bushes)this.bushes=[0,1,2].map(Landscape.flowerBush);
      for(let i=0;i<3;i++){
        const x=centers[i],active=i===index&&!done;
        if(x< -40||x>W+40)continue;
        const missed=i===g.rustle&&g.time-g.rustledAt<.65;
        const move=this.lowMotion?0:missed?round(2*sin(t*26)):active?round(1.5*sin(t*9)):0;
        p.oval('#2b213a88',x,F,29,2);
        if(active){
          if(g.found){
            if(!inFront)this.actor(cat,x+3,jumpY,false);
          }else{
            const sway=round(6*sin(t*3.8));
            c.drawImage(Pixels.catTail(sway),x-15+(peek?12:0),F-60+round(sin(t*5)));
            if(peek){
              this.actor(cat,x,F-17,false);
              this.heart(x-17,F-57+round(sin(t*3)));
            }
            if(!peek){
              // Two short motion marks also identify the hiding place with
              // reduced motion enabled, or while the tail pauses mid-swing.
              for(const side of [-1,1]){
                const left=x+12*side;
                p.line('#ffe2a0',left,F-42,left+side*3,F-46,2);
                p.line('#ffe2a0',left+2*side,F-39,left+6*side,F-40);
              }
            }
          }
        }
        c.drawImage(this.bushes[i],x-31+move,F-35);
        if(missed&&!this.lowMotion){
          const dt=g.time-g.rustledAt;
          this.sparkle(x-10+round(23*dt),F-34-round(31*dt),1);
        }
      }
      if(done){
        this.actor(cat,a+3,F,g.x>125+this.w*(Journey.flowerCenters[index]-.145));
        if(g.reward)this.heart(a-13,F-46+round(sin(3*t)));
      }else if(g.found){
        if(inFront)this.actor(cat,a+3,jumpY,false);
        if(progress>.17&&progress<.85)this.heart(a-11,jumpY-41);
        if(!this.lite){
          for(const side of [-1,1]){
            this.sparkle(a+side*round(18+progress*14),F-40-round(13*arc),2);
            this.sparkle(a+side*round(17+progress*5),F-44-round(18*arc),1);
          }
          const u=clamp((progress-.15)/.57,0,1);
          if(u>0&&u<1){
            const px=round(a*(1-u)+W*.145*u);
            const py=F-round(55+29*u+12*sin(u*PI));
            this.stamp('star',px,py,13);
            this.sparkle(px+9,py+2,1);
          }
        }
      }
    }
    steps(g,t){
      g.platforms.forEach(({x:pos,h,w},i)=>{
        const x=this.x(pos),y=this.y(h),width=round(w/U);
        if(x< -width||x>this.W+width)return;
        const bob=round(sin(2.5*t+i*1.4));
        Landscape.island(this.p,x,y,width);
        if(i>=g.n)this.stamp('carrot',x,y-10+bob,16);
      });
      if(g.onSecond){
        const [,from,to]=g.platforms;
        for(let k=0;k<3;k++){
          const u=(k+1)/4;
          const x=this.x(from.x+81+(to.x-from.x-156)*u);
          const y=this.y(from.h+(to.h-from.h)*u+33+12*sin(u*PI));
          this.sparkle(x,y,!this.lowMotion && Math.floor(t*4)%4===k?2:1);
        }
      }
    }
    actor(sheet,x,y,flip) {
      const left=Math.floor(sheet.width/2);
      if(flip){
        this.c.save();this.c.translate(x,y);this.c.scale(-1,1);
        this.c.drawImage(sheet,-left,-sheet.height);this.c.restore();
      }else this.c.drawImage(sheet,x-left,y-sheet.height);
    }
    figures(g,t){
      const {F,p}=this;
      const s=g.stage,x=this.x(g.x),y=this.y(g.y);
      const npcX=[321,Journey.forest.bear,310,618][s],a=this.x(npcX);
      const cue=g.onTrail&&g.wait>0&&g.wait<.65;
      const hop=cue&&!this.lowMotion?round(6*sin(g.wait*PI/.65)):0;
      const blink=(t+1.8)%4.35<.13;
      if(s!==2){
        const sprite=Pixels.get(s,Number(s===1?cue:sin(t*2.1)>.08),blink);
        p.oval('#3418285c',a,F,12,1);
        this.actor(sprite,a,F-hop,g.x>npcX+5);
      }
      p.oval('#34182852',x,F,Math.max(5,12-round(g.y/30)),1);
      if((s===0 && g.x<300 && !g.n) || (s===3 && g.state.ending && !g.sequence)) {
        this.heart(s===0?a-16:this.x(499),F-(s===0?36:43)+round(sin(t*2)));
      }
      if(s===1 && g.done)this.heart(a,F-51+round(sin(t*3)));
      const near=g.nearWave;
      for(const wave of g.waves){
        const wx=this.x(wave.x);
        this.stamp('wave',wx+7,F-6,24);
        if(!this.lite) {
          const drift=round(3*sin(t*5));
          p.rect('#fff5a0',wx+18+drift,F-3,5);
          p.rect('#fffbe1',wx+22-drift,F-6,3);
        }
        if(wave===near)this.sparkle(wx,F-15,1);
      }
      const pose=g.recoil?6:!g.grounded?(g.vy>0?5:6):Math.abs(g.vx)>15?1+Math.floor(g.moving/24)%4:0;
      const bump=g.recoil&&!this.lowMotion?round(4*sin(PI*g.recoil/Journey.forest.recovery)):0;
      this.actor(Pixels.get('witch',pose,t%4.4>4.26 && pose===0),x,y-bump,g.face<0);
      if(g.state.ending && !g.sequence) {
        const cx=this.x(499);
        // The last gift stays in the boy's hands while he shares his message.
        p.line('#193740',a-17,F-14,a-5,F-7,3);
        p.line('#83c656',a-16,F-14,a-4,F-7);
        p.poly('#25634b',a-11,F-10,a-10,F-15,a-6,F-17,a-7,F-12);
        p.line('#83c656',a-10,F-13,a-7,F-16);
        this.c.drawImage(rose(),5,0,17,13,a-21,F-21,11,9);
        p.rect('#382547',a-10,F-12,6,5);
        p.rect('#ffcb97',a-9,F-11,4,3);
        p.rect('#ef9c78',a-8,F-9,3,1);
        // A little wooden cake stand, with one candle for each gift.
        p.rect(ink,cx-15,F-7,30,3);
        p.rect('#d99261',cx-14,F-6,28);
        for(const k of [-10,9]){
          p.rect(ink,cx+k-1,F-4,4,5);
          p.rect('#ac623e',cx+k,F-4,2,4);
        }
        this.stamp('cake',cx,F-17,26);
        for(const dx of [-8,0,7]){
          const top=F-30-round(sin(t*7+dx));
          p.rect('#ef8555',cx+dx-1,top+1,3,4);
          p.rect('#ffce67',cx+dx,top,1,4);p.rect('#fff7bc',cx+dx,top+2,1,2);
        }
      }
    }
    effects(g){
      const {F,p}=this;
      for(const a of g.confetti){
        const dt=g.time-a.start;
        if(dt>a.life*.8 || this.lite && dt>.25)continue;
        const x=this.x(a.x+a.vx*dt),y=this.y(a.y+a.vy*dt-154*dt*dt);
        if(a.type==='gold'||a.type==='magic') this.sparkle(x,y,a.size>8?1:0);
        else p.rect(a.type==='leaf'?'#f2ff78':'#fff3cd',x,y,round(a.size/5),1);
      }
      if(g.reward>0 && !g.catScene) {
        const a=1.95-g.reward,b=clamp((a-1.04)/.79,0,1),u=b*b*(3-2*b);
        const flower=g.stage===2;
        // Lift the bloom from the pot, show it beside the cat, then put it away.
        const start=clamp(a/.34,0,1);
        const rise=this.lowMotion ? 1 : start*start*(3-2*start);
        const center=this.W*(g.hidingSpot===1 ? .375 : .5);
        const origin=flower?this.x(125)*(1-rise)+center*rise:this.x(g.rewardX)+(g.stage===0?40:-40);
        const height=flower?(F-79)*(1-rise)+this.H*.425*rise-6*sin(PI*rise):Math.max(53,this.y(g.rewardY)-Math.min(1,a*3)*22);
        const x=round(origin*(1-u)+(this.W/2+(g.stage-1)*16)*u);
        const y=round(height*(1-u)+(this.H-13)*u-13*sin(b*PI));
        const size=(flower?32+16*rise:26)*(1-u)+12*u;
        this.stamp(prizes[g.stage],x,y,size);
        if(!this.lite)for(let i=0;i<4;i++){
          const f=i*PI/2+g.time*1.65;
          const radius=size*.52+3;
          this.sparkle(x+round(radius*cos(f)),y+round(radius*sin(f)),i%2+1);
        }
      }
      if(g.sequence>0) {
        const elapsed=3.6-g.sequence,i=Math.min(2,Math.floor(elapsed/1.2));
        const a=clamp((elapsed-1.2*i)/.97,0,1);
        if(a>=1)return;
        const u=a*a*(3-2*a);
        const x=this.x(388+(i===2?183:226)*u),y=F-round(19+(i===2?-5:6)*u+48*sin(PI*u));
        this.stamp(prizes[i],x,y,(i===2?21-6*u:18)+7*sin(PI*u));
        this.sparkle(x+13,y-6,2);this.sparkle(x-11,y+9,1);
      }
    }
    draw(g){
      // Fit the whole forest between the two edges without stretching sprites.
      // Only positions change with the viewport. Wave travel time stays fixed.
      // Leave room for the full 46-pixel bear even on short, notched screens.
      const inset=Math.min(208,this.w*.142);
      this.scaleX=g.stage===1?(this.w-2*inset)/(Journey.forest.bear-Journey.forest.start):1;
      this.left=this.camera(g);
      const s=Math.min(g.stage,2),t=this.lowMotion?0:g.time;
      this.sky(s,t);
      this.path(g,s,t);
      if(g.stage===2){
        this.rosePlanter(g);
        this.catGarden(g,t);
      } else if(g.stage===0)this.steps(g,t);
      this.figures(g,t);
      this.effects(g);
    }
  }
  return {Renderer,label,chapter,distance,welcome};
})();
