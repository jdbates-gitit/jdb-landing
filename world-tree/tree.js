(() => {
  "use strict";
  const R=window.TreeRules,C=R.colors;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const pt=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  function hash(x){const n=Math.sin(x*127.1+311.7)*43758.5453;return n-Math.floor(n);}
  function path(points,t){
    const n=points.length-1,f=clamp(t)*n,i=Math.min(n-1,Math.floor(f));
    return pt(points[i],points[i+1],f-i);
  }
  function curve(a,b,c,d){
    return Array.from({length:31},(_,i)=>{const t=i/30,u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);});
  }
  function stroke(c,pts,col,w){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function orb(c,x,y,r,color,glow=0){
    c.save();c.shadowBlur=glow;c.shadowColor=color;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore();
  }
  function blade(c,x,y,len,angle,width,col){
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=col;c.beginPath();
    c.moveTo(0,0);c.quadraticCurveTo(len*.46,-width,len,0);c.quadraticCurveTo(len*.38,width*.9,0,0);c.fill();c.restore();
  }
  function wood(c,pts,start,end,seed){
    const left=[],right=[];
    pts.forEach((p,i)=>{const t=i/(pts.length-1),a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
      const ang=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,r=mix(start,end,t)*(1+.06*Math.sin(t*13+seed));
      const dx=Math.cos(ang)*r,dy=Math.sin(ang)*r;
      left.push([p[0]+dx,p[1]+dy]);right.push([p[0]-dx,p[1]-dy]);
    });
    const grad=c.createLinearGradient(pts[0][0],pts[0][1],pts.at(-1)[0]+1,pts.at(-1)[1]-1);
    grad.addColorStop(0,"#3b302d");grad.addColorStop(.47,"#76523c");grad.addColorStop(1,"#baa678");
    c.fillStyle=grad;c.beginPath();[...left,...right.slice().reverse()].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
    stroke(c,left,"#d8b57b",.95);stroke(c,right,"#392936",1.2);
    for(let j=0;j<Math.min(8,Math.ceil(start));j++){
      const strand=pts.map((_,i)=>pt(left[i],right[i],clamp((j+.4)/Math.min(8,Math.ceil(start))+.06*Math.sin(i*.29+j*1.7+seed))));
      stroke(c,strand,j%2?"#362a3380":"#f5ce9159",j%2?1.05:.85);
    }
  }
  function icon(c,id,x,y,size,t=0){
    c.save();c.translate(x,y);c.scale(size/20,size/20);c.lineCap="round";c.lineJoin="round";
    if(id==="moth"||id==="nursery"){
      const wing=.87+.12*Math.sin(t*3);
      for(const d of [-1,1]){
        c.save();c.scale(d*wing,1);
        blade(c,0,0,17,-.55,9.5,"#d597b5");blade(c,0,3,12,.24,6.5,"#ab648f");
        blade(c,2,-1,13,-.54,3.5,"#ffdbbb");orb(c,11,-6,1.8,"#825784");
        stroke(c,[[0,-2],[3,-7],[5,-8]],"#f9d6ae",.8);c.restore();
      }
      orb(c,0,0,2.8,"#ffdd98",6);
    }else if(id==="leaf"||id==="wind"){
      const col=id==="leaf"?C.light:C.wind;
      for(let j=0;j<3;j++){const a=-2.55+j*.85+.05*Math.sin(t+j);
        blade(c,0,4,14+j%2*6,a,5.8,col);
        stroke(c,[[0,4],[Math.cos(a)*11,4+Math.sin(a)*11]],"#526653",.75);}
      if(id==="leaf")orb(c,0,3,2.8,"#fff4a5",6);
      else for(let j=0;j<2;j++)stroke(c,curve([-12,7+j*3],[-5,4+j*3],[5,13+j*3],[12,6+j*3]),"#a9efde",1.1);
    }else if(id==="star"){
      stroke(c,[[-8,3],[0,-5],[9,-2]],"#babaeb",.9);
      for(const [dx,dy] of [[-8,3],[0,-5],[9,-2]])for(let j=0;j<4;j++)blade(c,dx,dy,6,j*Math.PI/2,1.6,"#d6caff");
    }else if(id==="ring"){
      for(let j=0;j<3;j++){c.beginPath();c.ellipse(0,0,9-j*2.3,13-j*2.7,.4,0,Math.PI*2);c.strokeStyle=j%2?"#b66543":"#fac68b";c.lineWidth=1.6;c.stroke();}
    }else if(id==="root"){
      for(let j=-2;j<=2;j++)stroke(c,curve([0,-10],[j*1.5,0],[j*5,3],[j*6,10-Math.abs(j)*1.5]),C.earth,2.3);
    }else{
      for(let j=0;j<7;j++)blade(c,0,0,12,j*.9,4.5,j%2?"#ebbcd4":"#f2dce8");orb(c,0,0,3.5,C.light,5);
    }
    c.restore();
  }
  function fruit(c,x,y,n){
    if(n===0){icon(c,"flower",x,y,18);return;}
    const r=6+Math.min(n,6)*1.65,g=c.createRadialGradient(x-r*.36,y-r*.48,1,x,y,r);
    g.addColorStop(0,"#fdf1d7");g.addColorStop(.26,"#99ebe0");g.addColorStop(.6,"#3d979b");g.addColorStop(.83,"#515993");g.addColorStop(1,"#cec9eb");
    orb(c,x,y,r,g);c.save();c.beginPath();c.arc(x,y,r-.5,0,7);c.clip();
    for(let q=0;q<3;q++)stroke(c,curve([x-r,y+q*3],[x-2,y-5+q*3],[x+2,y+4+q*3],[x+r,y-1+q*3]),"#f9e4a8ad",1);
    c.restore();for(let q=0;q<n;q++)orb(c,x+(q-1)*3.4,y+r+3,1.3,C.light);
  }
  function diffCount(l){return l.grafts.length+(l.fruit!==null||l.scar?1:0)+l.nurseries;}
  function layout(players){
    const g=Math.min(1,(players[0].grew+players[1].grew)/13),base=[450,382],joint=[450,304-39*g];
    const trunk=curve(base,[477,347],[425,joint[1]+34],joint);
    const sides=players.map((p,who)=>{
      const d=who?1:-1,reach=Math.min(1,p.grew/6),fork=[450+d*(44+60*reach),joint[1]-26-15*reach];
      const bough=curve(joint,[450+d*23,joint[1]+4],[fork[0]-d*33,fork[1]-6-who*8],fork);
      const limbs=p.limbs.map((l,i)=>{
        const n=Math.min(1,diffCount(l)/4),wide=i===1;
        const tip=[fork[0]+d*((wide?24:10)+(wide?144:62)*n),fork[1]-(wide?10:25)-(wide?52:118)*n];
        const line=curve(fork,[fork[0]+d*(wide?18:0),fork[1]-15],[tip[0]-d*18,tip[1]+(wide?0:40)],tip);
        return {line,tip,n};
      });
      return {fork,bough,limbs,d};
    });
    return {trunk,base,joint,sides,g};
  }
  function halo(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function twig(c,anchor,d,seed,scale){
    const ang=-1.15+hash(seed)*1.55,len=(10+hash(seed+8)*24)*scale;
    const tip=[anchor[0]+d*Math.cos(ang)*len,anchor[1]+Math.sin(ang)*len-4];
    stroke(c,curve(anchor,[anchor[0]+d*5,anchor[1]-1],[tip[0]-d*3,tip[1]+2],tip),"#ac9769",1.15);
    const palette=["#43877a","#4b8474","#8fa668","#afbc78","#648d63","#7eae84"];
    for(let j=0;j<7;j++){
      const at=pt(anchor,tip,.23+j*.12);
      const angle=(d<0?Math.PI:0)+d*(ang+(j%2?-.95:.58));
      blade(c,...at,(5+hash(seed+j*23)*5)*scale,angle,2.2*scale,palette[Math.floor(hash(seed+j*5)*palette.length)]);
    }
  }
  function spray(c,anchor,dir,length,seed,palette){
    const end=[anchor[0]+Math.cos(dir)*length,anchor[1]+Math.sin(dir)*length];
    const arc=curve(anchor,[anchor[0]+Math.cos(dir+.43)*length*.36,anchor[1]+Math.sin(dir+.43)*length*.36],
      [end[0]-Math.cos(dir-.25)*length*.35,end[1]-Math.sin(dir-.25)*length*.35],end);
    wood(c,arc,Math.max(.7,length*.046),.3,seed);
    for(let j=1;j<8;j++){
      const a=path(arc,.13+j*.105),side=j%2?1:-1;
      const angle=dir+side*(.48+hash(j+seed)*.43),len=length*(.22+.22*hash(seed+j*4));
      const tip=[a[0]+Math.cos(angle)*len,a[1]+Math.sin(angle)*len];
      stroke(c,[a,tip],"#8c9672",Math.max(.55,length*.017));
      for(let k=0;k<5;k++){
        const p=pt(a,tip,.18+k*.18),la=angle+(k%2?.7:-.7);
        const leaf=4+length*.14+hash(seed+k*12+j)*3,col=palette[Math.floor(hash(seed+j*18+k*71)*palette.length)];
        blade(c,...p,leaf,la,leaf*.28,col);
        blade(c,...p,leaf*.72,la-.03,leaf*.07,"#cfe2a82e");
      }
    }
  }
  function foliage(c,players,L){
    const baseColors=["#2c6461","#448876","#5f9e81","#8bbb84","#b1c691"];
    players.forEach((p,who)=>{
      const side=L.sides[who],d=side.d;
      p.limbs.forEach((l,i)=>{
        const b=side.limbs[i],n=diffCount(l);
        if(!n)return;
        const palette=baseColors.slice();
        if(l.grafts.includes("leaf"))palette.push("#c5bf72","#d5c679");
        if(l.grafts.includes("star"))palette.push("#8896b2","#aaa6c4");
        if(l.grafts.includes("ring"))palette.push("#bf976c");
        for(let j=0;j<Math.min(8,2+n);j++){
          const seed=31+who*53+i*109+j*11;
          const angle=d<0?-Math.PI+(.30+hash(seed)*1.1):-(.30+hash(seed)*1.1);
          const len=(16+Math.min(5,n)*5+hash(seed+3)*15)*(j%2?.78:1);
          spray(c,path(b.line,.04+j*.85/Math.min(8,2+n)),angle,len,seed,palette);
        }
      });
      const count=Math.min(4,Math.floor(p.grew/2));
      for(let j=0;j<count;j++){
        const at=path(side.bough,.1+j*.19),dir=(d<0?-1.7:-1.3)+(j%2?.18:-.18);
        spray(c,at,dir,16+4*Math.min(p.grew,6)+hash(j+who)*12,150+j+who*12,baseColors);
      }
    });
  }
  function knot(c,x,y,r){
    c.save();c.translate(x,y);c.rotate(.21);
    for(let j=3;j>0;j--){c.beginPath();c.ellipse(0,0,r*j/3,r*j*.62,-.1,0,7);c.strokeStyle=j%2?"#b58e64":"#4e3c38";c.lineWidth=.85;c.stroke();}
    c.restore();
  }
  function landscape(c,players,L,t){
    const {base,joint,trunk,g}=L;
    halo(c,450,330,88,"#8ebe6825");
    for(let j=0;j<15;j++){
      const d=j%2?1:-1,len=18+hash(j)*36+g*48;
      const end=[450+d*len,base[1]+2+hash(j+3)*14];
      wood(c,curve([450,base[1]-11],[450+d*9,base[1]+4],[end[0]-d*18,end[1]-5],end),2+g*2,0.25,j);
    }
    foliage(c,players,L);
    wood(c,trunk,11+g*7,5+g*4,5);
    for(let j=0;j<5;j++){
      const d=j%2?1:-1,k=j/5,top=path(trunk,.37+k*.40);
      const start=[base[0]+d*(11+g*17)*(1-k*.48),base[1]+2+Math.sin(j*3)*2];
      wood(c,curve(start,[base[0]+d*(3+g*11),base[1]-12],[top[0]-d*5,top[1]+11],top),2.8+g*2,.3,13+j);
    }
    knot(c,...path(trunk,.40),2+g*2);
    for(let j=0;j<6;j++)twig(c,path(trunk,.34+j*.1),j%2?1:-1,j+31,.52);
    players.forEach((p,who)=>{
      const {d,bough,limbs}=L.sides[who];
      wood(c,bough,5+g*3.8,2.5+g*2.6,who+1);
      if(p.root)for(let j=0;j<4;j++){
        const x=base[0]+d*(16+j*6);
        orb(c,x,base[1]+2+Math.sin(j),2+j%2,"#bcad80",2);
      }
      for(let j=0;j<3+Math.min(4,p.grew);j++)twig(c,path(bough,.22+j*.105),d,17+who*88+j,.7);
      p.limbs.forEach((l,i)=>{
        const {line,tip,n}=limbs[i];wood(c,line,2+n*2.6,.5,i+9);
        const count=2+Math.ceil(n*13);
        for(let j=0;j<count;j++)twig(c,path(line,.13+.84*j/count),j%3?d:-d,who*124+i*91+j*5,.56+.55*n);
        l.grafts.forEach((id,j)=>{
          const a=path(line,(j+1)/(l.grafts.length+1)),off=(j%2?1:-1)*10;
          stroke(c,[a,[a[0]+off,a[1]-10]],"#b0ab80",1.5);icon(c,id,a[0]+off,a[1]-12,15,t);
          if(id==="ring"&&l.echo)orb(c,a[0]+off,a[1]-12,3,C[l.echo],8);
        });
        if(l.nurseries){orb(c,tip[0]-d*7,tip[1]+7,6,"#493241");icon(c,"moth",tip[0]-d*8,tip[1]+7,12,t);}
        if(l.fruit!==null)fruit(c,tip[0],tip[1]-5,l.fruit);
        if(l.scar){c.beginPath();c.ellipse(tip[0],tip[1],5.2,3,-.4,0,7);c.strokeStyle="#f1bc82";c.lineWidth=2;c.stroke();}
      });
    });
  }
  class TreeView{
    constructor(canvas){
      this.canvas=canvas;this.c=canvas.getContext("2d");this.reduced=matchMedia("(prefers-reduced-motion: reduce)");this.token=0;
      this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(canvas);
    }
    set(s,lane,split=false){this.s=s;this.lane=lane;this.split=split;this.draw();}
    draw(anim=null){
      if(!this.s)return;
      const cv=this.canvas,c=this.c,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
      const pixel=Math.min(2,devicePixelRatio||1);
      if(cv.width!==Math.round(w*pixel)||cv.height!==Math.round(h*pixel)){cv.width=Math.round(w*pixel);cv.height=Math.round(h*pixel);}
      c.setTransform(pixel,0,0,pixel,0,0);c.clearRect(0,0,w,h);
      const scale=Math.min(w/690,h/414);
      c.translate(w/2,h*.83);c.scale(scale,scale);c.translate(-450,-382);
      c.lineJoin="round";c.lineCap="round";
      const ps=this.s.players,L=layout(ps),t=performance.now()/1000;
    if(anim?.before&&anim.grow){
        const old=layout(anim.before),f=1-Math.pow(1-anim.u,3);
        const blend=(a,b)=>a.map((v,j)=>pt(b[j],v,f));
        L.trunk=blend(L.trunk,old.trunk);
        L.sides.forEach((side,h)=>{side.bough=blend(side.bough,old.sides[h].bough);side.limbs.forEach((b,j)=>{
          b.line=blend(b.line,old.sides[h].limbs[j].line);b.tip=b.line.at(-1);
        });});
      }
      let shown=ps;
      if(anim&&!anim.grow&&anim.u<.78){
        const who=this.s.last.who;
        shown=ps.map((p,index)=>index===who?{...p,limbs:p.limbs.map((b,i)=>({...b,fruit:anim.before[who].limbs[i].fruit,scar:anim.before[who].limbs[i].scar}))}:p);
      }
      landscape(c,shown,L,t);
      const mark=(side,i,active)=>{
        const b=L.sides[side].limbs[i],tip=b.tip,col=side?"#dfbd8c":"#8ae0bf";
        if(active){c.save();c.setLineDash([2,5]);stroke(c,b.line,col,1.1);c.restore();}
        if(!anim&&side===0&&active){c.beginPath();c.ellipse(tip[0],tip[1]-4,14,14,0,0,7);c.strokeStyle="#c7e7c796";c.lineWidth=1;c.stroke();}
      };
      if(!anim){mark(0,this.lane,true);if(this.split)mark(0,1-this.lane,true);}
      if(anim){
        const last=this.s.last,side=L.sides[last.who],u=anim.u,a=last.action;
        function packet(line,f,col){
          for(let j=7;j>=0;j--){const q=f-j*.012;if(q<0||q>1)continue;const [x,y]=path(line,q);orb(c,x,y,j?2.4-j*.19:3.3,j?col+"80":col,j?3:12);}
        }
        if(a.type==="pulse"){
          const rootRoute=[...L.trunk,...side.bough];packet(rootRoute,u/.43,C.earth);
          const awake=a.split?[a.lane,1-a.lane]:[a.lane];
          for(const i of awake){
            const b=side.limbs[i];packet(b.line,(u-.38)/.48,a.split?C.wind:C.earth);
            const limb=ps[last.who].limbs[i];
            last.events.filter(e=>e.lane===i&&e.kind==="produce").forEach((e,j)=>{
              const f=(u-.50-j*.035)/.32;
              const ix=limb.grafts.findIndex(id=>R.cards[id].energy===e.energy);
              const source=ix<0?.86:(ix+1)/(limb.grafts.length+1);
              if(f>=0&&f<=1)packet(b.line,source+(1-source)*f,C[e.energy]);
            });
          }
          if(last.events.some(e=>e.kind==="bridge")){
            const aTip=side.limbs[a.lane].tip,bTip=side.limbs[1-a.lane].tip;
            const arc=curve(aTip,[aTip[0],aTip[1]-38],[bTip[0],bTip[1]-38],bTip);
            if(u>.58){stroke(c,arc,"#b5b0ff70",1);packet(arc,(u-.58)/.4,C.space);}
          }
        }else if(a.type==="release")packet(side.limbs[a.lane].line,u,C.time);
        for(const e of last.events.filter(e=>e.kind==="harvest"||e.kind==="grow"||e.kind==="feed")){
          const at=a.type==="graft"&&anim.id==="root"?L.base:side.limbs[e.lane].tip;
          const f=e.kind==="grow"?u:(u-.68)/.32;
          if(f>=0&&f<=1){c.save();c.globalAlpha=1-f;halo(c,...at,18+32*f,C[e.energy]+"85");
            for(let j=0;j<10;j++){const angle=j*.628,r=f*(e.kind==="harvest"?44:17);orb(c,at[0]+r*Math.cos(angle),at[1]+r*Math.sin(angle),1.6,C[e.energy]);}
            c.restore();
            if(e.kind==="harvest"){
              const rise=Math.sin(f*Math.PI);
              c.save();c.globalAlpha=1-f*.55;halo(c,at[0],at[1]-26*f,20+10*rise,"#a7f2da9c");fruit(c,at[0],at[1]-26*f,3);c.restore();
            }}
        }
      }
    }
    animate(before,id){
      const token=++this.token,start=performance.now(),grow=this.s.last.events.some(e=>e.kind==="grow");
      const duration=this.reduced.matches?100:grow?760:1250;
      return new Promise(done=>{
        const frame=now=>{if(this.token!==token){done();return;}
          const u=clamp((now-start)/duration);this.draw({u,before,grow,id});
          if(u<1)requestAnimationFrame(frame);else{this.draw();done();}
        };requestAnimationFrame(frame);
      });
    }
  }
  window.WorldTreeView=TreeView;
  window.TreeArt={curve,stroke,orb,wood,fruit,twig,spray,path,icon,halo};
})();
