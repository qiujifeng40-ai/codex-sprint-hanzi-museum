// All painted surfaces use repeatable grain. Nothing is regenerated while dragging.
(() => {
  const {clamp,mix}=ZY;
  const tau=Math.PI*2, song='"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC","SimSun",serif';
  const rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function surface(w,h=w) {
    const canvas=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
    canvas.width=Math.round(w); canvas.height=Math.round(h);
    return canvas.getContext('2d');
  }
  function gradient(g,colors) {
    colors.forEach((stop,i)=>Array.isArray(stop)?g.addColorStop(...stop):g.addColorStop(i/(colors.length-1),stop));
    return g;
  }
  const linear=(c,x0,y0,x1,y1,...colors)=>gradient(c.createLinearGradient(x0,y0,x1,y1),colors);
  const radial=(c,x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  function stroke(c,d,color,w=1) {
    c.strokeStyle=color;c.lineWidth=w;c.stroke(typeof d==='string'?new Path2D(d):d);
  }
  function fill(c,d,color) {
    c.fillStyle=color;c.fill(typeof d==='string'?new Path2D(d):d);
  }
  function circle(c,x,y,r,color,width=0) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else {c.fillStyle=color;c.fill()}
  }
  // 多个尺度的色团叠成铜锈、山岚、石斑或纸浆。
  function field(w,h,seed,octaves) {
    const roll=rng(seed), dst=new Float32Array(w*h);
    for(const [px,py,power] of octaves) {
      const cols=Math.ceil(w/px)+1,rows=Math.ceil(h/py)+1;
      const grid=Float32Array.from({length:cols*rows},()=>2*roll()-1);
      for(let y=0,i=0;y<h;y++) {
        const v=y/py,top=Math.floor(v),a=v-top,r=top*cols;
        const fy=a*a*(3-2*a);
        for(let x=0;x<w;x++,i++){
          const u=x/px,col=Math.floor(u),b=u-col,ix=r+col;
          const fx=b*b*(3-2*b);
          dst[i]+=mix(mix(grid[ix],grid[ix+1],fx),mix(grid[ix+cols],grid[ix+cols+1],fx),fy)*power;
        }
      }
    }
    return dst;
  }
  function pigment(c,quality,seed=83) {
    const w=c.canvas.width,h=c.canvas.height;
    const p=c.getImageData(0,0,w,h),a=p.data;
    const roll=rng(seed), darkMetal=quality==='metal', wood=quality==='wood',stone=quality==='stone';
    const noise=field(w,h,seed,wood?[[6,200,4],[2,75,8],[4,14,3]]:[[98,103,8],[34,44,7],[18,18,5],[7,8,4],[3,3,4]]);
    const intensity={metal:1.58,stone:1.09,earth:1.1,bone:.86,wood:1,paper:.39,gold:.79,wall:.35}[quality]||.5;
    for(let i=0,j=0;i<a.length;i+=4,j++){
      if(!a[i+3])continue;
      const k=noise[j],n=roll()-.5,grain=(k+n*24+(roll()-.5)*12)*intensity;
      let rr=grain,gg=grain,bb=grain;
      if(darkMetal) {
        // 氧化层与金属底色错开分布，边缘有细密的矿物结晶。
        const jade=clamp((k+7*n+4)*.094),copper=clamp((k+10*n-9)*.21);
        rr+=copper*61-jade*7;gg+=jade*23+copper*12;bb+=jade*17-copper*39;
        if(n>.41&&k>9){rr+=41;gg+=24;bb+=7}
      } else if(stone){
        const vein=clamp(1.4-Math.abs(k+4+n)*.72);
        rr+=vein*12;gg+=vein*12;bb+=vein*14;
      } else if(quality==='gold'){
        if(k+n*15<-11){rr-=64;gg-=45;bb-=27}
        if(k>.6&&n>.36){rr+=30;gg+=30;bb+=26}
      } else if(quality==='bone'||quality==='earth'){
        rr*=.9;bb+=k*.52;
      }
      a[i]+=rr;a[i+1]+=gg;a[i+2]+=bb;
    }
    c.putImageData(p,0,0);
  }
  function flecks(c,seed,n,x0,y0,w,h,sz=1,colors=['#f7dea3','#d7b566','#9c6329']) {
    const r=rng(seed);
    c.save();
    const alpha=c.globalAlpha;
    for(let i=0;i<n;i++){
      const x=x0+r()*w,y=y0+r()*h,a=sz*(.17+Math.pow(r(),6)*1.64);
      c.globalAlpha=alpha*(.19+.74*r());
      c.fillStyle=colors[~~(r()*colors.length)];
      c.beginPath();c.moveTo(x-a,y);c.lineTo(x+a*r(),y-a*(1+r()));c.lineTo(x+a*1.4,y-a*r());
      c.lineTo(x+.6*a,y+a*.55);c.lineTo(x-a*.56,y+a*r());c.fill();
    }
    c.restore();
  }
  function fibers(c,seed,n,x,y,w,h,color='#8f673632') {
    const roll=rng(seed);
    c.save();c.strokeStyle=color;
    for(let i=0;i<n;i++){
      const a=x+w*roll(),b=y+h*roll(),dx=(roll()-.5)*16,dy=(roll()-.5)*9;
      c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+dx*.52,b+dy*.45+.5,a+dx,b+dy);
      c.lineWidth=.15+.27*roll();c.stroke();
    }
    c.restore();
  }
  function seal(c,x,y,w,h,text='字源博物馆藏',color='#ae2c1c',paper='#ffe6b5') {
    c.save();c.translate(x,y);c.rotate(-.05);
    c.fillStyle=color;c.beginPath();c.roundRect(0,0,w,h,w*.086);c.fill();
    c.strokeStyle=paper;c.lineWidth=w*.026;c.beginPath();c.roundRect(w*.068,w*.068,w*.864,h-w*.136,w*.043);c.stroke();
    const cols=text.length<=2?1:text.length===6?3:2,rows=Math.ceil(text.length/cols);
    const a=w*.8/cols,b=h*.81/rows;
    c.font='bold 40px '+song;c.textAlign='center';c.textBaseline='middle';c.fillStyle=paper;
    for(let i=0;i<text.length;i++){
      c.save();c.translate(w*.9-a*(.5+Math.floor(i/rows)),h*.1+b*(.45+i%rows));
      c.scale(a/41,b/41);c.fillText(text[i],0,0);c.restore();
    }
    flecks(c,281,Math.floor(w*3),0,0,w,h,w*.018,[paper,paper,color]);
    c.restore();
  }
  // 云头以同一条勾线逐层回转。
  const cloudPath='M0 29H41C51 29 55 24 53 19C51 12 40 15 43 20C45 23 49 21 47 19M26 29C38 29 31 18 41 12C46 8 56 11 57 17C58 23 54 27 52 29H89Q99 29 103 25M4 24H21C32 24 29 16 34 10C48 -5 64 6 64 16C69 12 81 15 80 22C79 29 69 28 69 23C69 20 73 19 74 22M0 34H34Q44 34 48 31M63 34H86Q95 34 98 32M12 38H32M1 18H20Q24 18 28 13';
  function cloud(c,x,y,s,color,flip=false,lw=.75) {
    c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.lineCap='round';
    stroke(c,cloudPath,color,lw);
    c.restore();
  }
  function birds(c,x,y,s,color) {
    c.save();c.translate(x,y);c.scale(s,s);
    for(const [dx,dy,scale] of [[0,3,.57],[16,-3,1],[27,8,.58],[41,5,.45]]){
      c.save();c.translate(dx,dy);c.scale(scale,scale);
      fill(c,'M0 0Q3 3 7 3C10 1 12 -2 18 -2Q11 0 8 6Q3 5 0 0',color);c.restore();
    }
    c.restore();
  }
  Object.assign(ZY,{tau,song,rng,surface,linear,radial,stroke,fill,circle,field,pigment,flecks,fibers,seal,cloud,birds});
})();
