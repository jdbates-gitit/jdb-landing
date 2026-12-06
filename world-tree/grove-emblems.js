(() => {
  "use strict";
  const {curve,stroke,orb,halo}=TreeArt;
  const colors=(window.ArenaRules||window.Grove).colors;
  const cache={};

  function polygon(c,points,fill,line){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=fill;c.fill();
    if(line){c.strokeStyle=line;c.lineWidth=.9;c.stroke();}
  }
  function shade(c,top,base){
    const ink=c.createLinearGradient(-10,-24,13,21);
    ink.addColorStop(0,"#fff4c6");ink.addColorStop(.31,top);ink.addColorStop(1,base);
    return ink;
  }
  function petal(c,angle,length,width,fill){
    c.save();c.rotate(angle);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(length*.19,-width,length*.8,-width,length,0);
    c.quadraticCurveTo(length*.55,width*.96,0,0);
    c.fillStyle=fill;c.fill();
    stroke(c,[[3,0],[length*.91,0]],"#fff5c86e",.65);
    c.restore();
  }
  function spark(c,x,y,r,color="#fff5c9"){
    polygon(c,[[x-r,y],[x-1,y-1],[x,y-r],[x+1,y-1],[x+r,y],[x+1,y+1],[x,y+r],[x-1,y+1]],color);
  }
  function ring(c,x,y,rx,ry,angle,color,width=1){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function earth(c){
    const amber=shade(c,"#f2c284","#704e43"),moss=shade(c,"#bfe5a1","#48775b");
    polygon(c,[[-24,10],[-16,-2],[-10,-22],[4,-13],[10,-19],[23,8],[16,15],[-13,17]],amber,"#fcdaaa");
    polygon(c,[[-24,10],[-10,-22],[-3,-8],[-9,6],[-13,17]],"#916855");
    polygon(c,[[-10,-22],[4,-13],[1,-3],[-3,-8]],"#ffe4a0");
    polygon(c,[[-9,6],[1,-3],[4,-13],[10,-19],[14,-2],[7,10],[-13,17]],"#d5a06c");
    stroke(c,curve([-19,8],[-13,9],[-2,-2],[15,-2]),"#fff1bb",1.3);
    stroke(c,curve([-14,13],[-1,12],[1,3],[18,5]),"#f9ca79",.8);
    for(let i=0;i<4;i++){
      c.save();c.translate(-1+i*5,12-(i%2)*3);petal(c,-.97-(i%2)*.65,12,3.9,moss);c.restore();
    }
    spark(c,-16,-13,2.8);spark(c,23,-4,2.1);
  }
  function soul(c){
    const rose=shade(c,"#f5a8d3","#955891");
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      petal(c,-.55,27,10,rose);petal(c,.56,18,7.5,"#c77faecc");
      petal(c,-.55,19,4.9,"#ffd4dd");
      stroke(c,curve([2,2],[7,1],[14,-6],[21,-13]),"#713c6a",.9);
      orb(c,17,-12,2.7,"#fcca9b",3);
      stroke(c,curve([1,-5],[2,-7],[3,-11],[6,-13]),"#ffeab9",1.05);
      c.restore();
    }
    halo(c,0,0,14,"#fcb78276");orb(c,0,0,3.5,"#fff3b7",8);
    spark(c,0,12,4,"#ffd2ef");spark(c,0,-18,2.5,"#ffd6ec");
  }
  function light(c){
    const gold=shade(c,"#ffdb78","#b8814d");
    for(let i=0;i<10;i++)petal(c,i*Math.PI/5,i%2===0?24:18,i%2===0?4.1:3.3,gold);
    ring(c,0,0,12.4,12.4,0,"#ffe7ab");
    halo(c,0,0,16,"#ffeea67a");orb(c,0,0,6.7,"#fff7bb",9);
    spark(c,0,0,8,"#fffce5");spark(c,18,-14,2.6);spark(c,-18,15,2.2);
  }
  function wind(c){
    const mint=shade(c,"#bffde1","#427f78");
    for(let i=0;i<3;i++){
      const y=-10+i*9,d=i===1?-1:1;
      c.save();c.scale(d,1);
      const ribbon=curve([-22,y+5],[-9,y-12],[2,y+10],[19,y-4]);
      stroke(c,ribbon,"#498b8a91",5.7-i*.6);
      stroke(c,ribbon,mint,3.5-i*.55);
      stroke(c,ribbon,"#e7fff0",.9);
      c.translate(18,y-4);petal(c,-.9,10,3.9,mint);
      c.restore();
    }
    spark(c,-17,-14,2.2,"#d2ffea");spark(c,16,16,2.8,"#d2ffea");
  }
  function space(c){
    const purple=shade(c,"#e0c8ff","#555caa");
    ring(c,0,0,23,9,.51,"#c5b2fb",1.1);
    ring(c,0,0,21,8,-.72,"#9eacff",1.0);
    polygon(c,[[0,-22],[5,-8],[18,0],[5,7],[0,22],[-5,7],[-17,0],[-5,-8]],purple,"#ecd2ff");
    polygon(c,[[0,-22],[5,-8],[0,0],[-5,-8]],"#e7d5ff");
    polygon(c,[[0,0],[5,7],[0,22],[-5,7]],"#a89ee9");
    spark(c,0,0,9,"#ebecff");spark(c,-17,-12,3,"#d8c1ff");spark(c,19,12,3.7,"#e6cff9");
  }
  function time(c){
    ring(c,0,0,23,23,0,"#f6b69685",1.15);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,r=i%3===0?18.6:20.4;
      stroke(c,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*22,Math.sin(a)*22]],i%3?"#eab28b90":"#ffe0a6",i%3?.8:1.4);
    }
    const glass=shade(c,"#ffc491","#985a58");
    polygon(c,[[-12,-14],[12,-14],[6,-6],[2,0],[7,7],[11,14],[-11,14],[-6,7],[-2,0],[-7,-7]],glass,"#ffdcad");
    polygon(c,[[-7,-10],[8,-10],[2,-3],[0,-1],[-2,-4]],"#ffe8a5");
    polygon(c,[[-7,11],[0,4],[7,11]],"#fbd49a");
    orb(c,0,1,1.35,"#fff2ae",4);
    stroke(c,[[-13,-15],[13,-15]],"#ffe2ad",1.8);stroke(c,[[-13,15],[13,15]],"#ffe2ad",1.8);
    spark(c,17,-15,3.0,"#fff1bd");
  }
  const shapes={earth,soul,light,wind,space,time};
  for(const [energy,draw] of Object.entries(shapes)){
    const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;
    const c=canvas.getContext("2d");
    c.translate(64,64);c.scale(2,2);c.lineCap="round";c.lineJoin="round";
    halo(c,0,0,29,colors[energy]+"6b");
    draw(c);cache[energy]=canvas;
    document.documentElement.style.setProperty("--emblem-"+energy,'url("'+canvas.toDataURL()+'")');
  }
  window.groveEmblem=(c,energy,x,y,size)=>c.drawImage(cache[energy],x-size/2,y-size/2,size,size);
})();
