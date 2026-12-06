(() => {
  "use strict";

  const cache=new WeakMap();
  const bark=new Image(),patterns=new WeakMap();
  bark.onload=()=>dispatchEvent(new Event("arena-art-ready"));
  bark.src="art/living-bark.webp";
  const shades={
    warm:["#251a21","#513128","#875a43","#bb8d63","#6c4f3a"],
    moss:["#182521","#344336","#6a6447","#a99566","#475944"],
    dusk:["#211a36","#3d2c47","#6f5064","#a77e89","#68556c"],
    frost:["#172a37","#30434e","#62747b","#b6bbba","#577078"],
    tide:["#252426","#45453c","#766752","#b9a581","#585b47"],
    ember:["#2c1922","#512b2f","#8d4a37","#d7895e","#6f4237"],
    silver:["#25303d","#657877","#a1aaa2","#deddd0","#859183"],
    cedar:["#252245","#493847","#795b56","#ae8270","#64575b"]
  };
  const noise=n=>{const x=Math.sin(n*47.13+1.83)*27198.1;return x-Math.floor(x);};

  function trace(points,out=new Path2D()){
    for(const [i,p] of points.entries()){
      if(i===0)out.moveTo(p[0],p[1]);
      else out.lineTo(p[0],p[1]);
    }
    return out;
  }

  function geometry(line,base,tip,seed,compact,rooted){
    const frames=line.map(([x,y],i)=>{
      const before=line[Math.max(0,i-1)],after=line[Math.min(i+1,line.length-1)];
      const t=i/(line.length-1),dx=after[0]-before[0],dy=after[1]-before[1],length=Math.hypot(dx,dy)||1;
      const taper=Math.pow(1-t,1.26),rib=.91+.075*Math.sin(t*20+seed)+.045*Math.sin(t*42+seed*.7);
      const flare=rooted?1+.76*Math.pow(1-t,18):1;
      const r=(tip+(base-tip)*taper*rib)*flare;
      return {x,y,nx:-dy/length,ny:dx/length,r};
    });
    function edge(frame,side){
      return [frame.x+frame.nx*frame.r*side,frame.y+frame.ny*frame.r*side];
    }
    const strip=(left,right)=>{
      const border=trace(frames.map((frame,i)=>edge(frame,left(i))).concat(frames.map((frame,i)=>edge(frame,right(i))).reverse()));
      border.closePath();
      return border;
    };
    const silhouette=trace(frames.map(frame=>edge(frame,-1)).concat(frames.map(frame=>edge(frame,1)).reverse()));
    const foot=frames[0];
    const toe=(side,down)=>[foot.x+foot.nx*foot.r*side-foot.ny*base*down,foot.y+foot.ny*foot.r*side+foot.nx*base*down];
    if(rooted){
      silhouette.quadraticCurveTo(...toe(1.10,.09),...toe(1.22,.20));
      silhouette.quadraticCurveTo(...toe(.93,.25),...toe(.63,.17));
      silhouette.bezierCurveTo(...toe(.36,.13),...toe(.31,.42),...toe(.09,.45));
      silhouette.quadraticCurveTo(...toe(-.12,.45),...toe(-.26,.30));
      silhouette.quadraticCurveTo(...toe(-.42,.14),...toe(-.70,.25));
      silhouette.quadraticCurveTo(...toe(-.88,.30),...toe(-1.25,.21));
      silhouette.quadraticCurveTo(...toe(-1.09,.08),...edge(foot,-1));
    }else silhouette.quadraticCurveTo(foot.x-foot.ny*foot.r*.88,foot.y+foot.nx*foot.r*.88,...edge(foot,-1));
    silhouette.closePath();
    const litSide=frames[0].nx*.71+frames[0].ny*.69>0?-1:1;
    const rim=trace(frames.map((frame,i)=>edge(frame,litSide*(.79+.14*Math.sin(seed+i*.64)))));
    const shade=strip(i=>-litSide*(.29+.14*Math.sin(i*.31+seed)),()=>-litSide);
    const grain=new Path2D(),light=new Path2D();
    const folds=new Path2D();
    if(rooted){
      for(let i=0;i<5;i++){
        const side=-.85+i*.42,high=frames[4+i%3],midway=frames[1];
        const p=edge(high,side*.85),lip=toe(side*.93,.12+noise(seed+i)*.15);
        folds.moveTo(...p);folds.quadraticCurveTo(...edge(midway,side*.84),...lip);
        folds.quadraticCurveTo(...edge(foot,side-.18),...p);folds.closePath();
      }
    }
    const roughness=Math.round(Math.min(compact?16:56,base*(compact?.8:1.65)));
    for(let i=0;i<roughness;i++){
      const key=seed+i*61,start=Math.floor(noise(key)*Math.max(1,frames.length-4));
      const end=Math.min(frames.length-1,start+2+Math.floor(noise(key+1)*(base>17?7:5)));
      const side=(noise(key+2)-.5)*1.64,points=[];
      for(let j=start;j<=end;j++)points.push(edge(frames[j],side+Math.sin(key+j*.84)*.11));
      trace(points,grain);
      if(!compact&&i%3===0)trace(points.map(([x,y],j)=>[x+frames[start+j].nx*.9,y+frames[start+j].ny*.9]),light);
    }
    const barkMarks=new Path2D();
    if(base>6){
      const limit=compact?4:8;
      for(let i=0;i<limit;i++){
        const frame=frames[Math.floor((i/limit+.02)*frames.length)];
        const start=noise(seed+i*17)*1.31-.82;
        trace([edge(frame,start),edge(frame,Math.min(.9,start+.24+noise(seed+i*21)*.29))],barkMarks);
      }
    }
    return {silhouette,rim,shade,grain,light,barkMarks,folds,mid:frames[Math.floor(frames.length*.29)],litSide};
  }

  function draw(c,line,base,tip,seed,tone="warm",compact=false,rooted=false){
    if(line.length<2)return;
    const key=[base,tip,seed,compact,rooted].join("/");
    let shape=cache.get(line);
    if(shape?.key!==key){
      shape={key,...geometry(line,base,tip,seed,compact,rooted)};
      cache.set(line,shape);
    }
    const {silhouette,rim,shade,grain,light,barkMarks,mid,litSide}=shape;
    const colors=shades[tone]||shades.warm;
    const dx=mid.nx*mid.r*1.18*litSide,dy=mid.ny*mid.r*1.18*litSide;
    const volume=c.createLinearGradient(mid.x-dx,mid.y-dy,mid.x+dx,mid.y+dy);
    for(const [i,stop] of [0,.29,.56,.84,1].entries())volume.addColorStop(stop,colors[i]);
    c.save();
    c.fillStyle=volume;c.fill(silhouette);
    if(base>(compact?15:6)&&bark.complete&&bark.naturalWidth){
      let texture=patterns.get(c);
      if(!texture){texture=c.createPattern(bark,"repeat");patterns.set(c,texture);}
      if(texture){
        const scale=Math.max(.14,Math.min(.55,base/135));
        shape.textureMatrix??=new DOMMatrix([mid.nx*scale,mid.ny*scale,-mid.ny*scale,mid.nx*scale,
          mid.x+(seed%31)*scale,mid.y]);
        texture.setTransform(shape.textureMatrix);
        c.save();c.globalAlpha*=tone==="silver"?.36:.50;c.fillStyle=texture;c.fill(silhouette);c.restore();
      }
    }
    c.fillStyle=colors[0]+"49";c.fill(shade);
    if(rooted){c.fillStyle=colors[0]+"6b";c.fill(shape.folds);}
    c.strokeStyle=colors[0]+"9c";c.lineWidth=.8;c.stroke(silhouette);
    c.strokeStyle=colors[0]+"a8";c.lineWidth=base>18?1.40:.78;c.stroke(grain);
    if(tone==="silver"||tone==="cedar"){
      c.strokeStyle=colors[0]+"a6";c.lineWidth=tone==="silver"?1.38:.81;c.stroke(barkMarks);
    }
    c.strokeStyle=colors[3]+"73";c.lineWidth=base>18?.88:.59;c.stroke(light);
    c.strokeStyle=colors[3]+"8a";c.lineWidth=base>18?1.28:.68;c.stroke(rim);
    c.restore();
  }

  window.ArenaWood={draw};
})();
