(() => {
  const {surface,linear,radial,tau,rng,stroke,fill,circle,seal,flecks,fibers,pigment,paint,glyph,mix,clamp}=ZY;
  const R=153, TWO=320, cache=new Map(), inks=new Map();
  const rimGold=['#645032','#d8ac62','#ffe19a','#876235','#b68440','#4b351d'];
  function ring(c,r,w,color) {circle(c,0,0,r,color,w)}
  function rim(c,r,w=1.2,colors=rimGold) {
    ring(c,r+.3,w+1,'#18150d94');
    ring(c,r,w,linear(c,-99,-99,116,120,...colors));
  }
  function radialRepeat(c,n,dist,fn) {
    c.save();
    for(let i=0;i<n;i++){
      c.save();c.rotate(i*tau/n);c.translate(0,-dist);fn(i);c.restore();
    }
    c.restore();
  }
  function stud(c,x,y,r) {
    circle(c,x,y+1.27,r+.98,'#091b19c9');
    circle(c,x,y,r,radial(c,x-r*.4,y-r*.64,r*1.68,'#f9de9c','#b79857','#6b562f','#352b1c','#9a753d'));
    circle(c,x-.34*r,y-.54*r,r*.21,'#ffebb6a1');
  }
  function cast(c,d,w,color='#9e834a') {
    c.save();c.translate(.6,1.04);stroke(c,d,'#03120f',w+1.15);
    c.translate(-1.06,-1.58);stroke(c,d,'#e0c07caa',w+.27);
    c.translate(.46,.54);stroke(c,d,color,w);c.restore();
  }
  // 铜镜外区分八组，双线回纹与乳钉相间，内区留作铭文。
  function bronze(c) {
    const edge=linear(c,-95,-151,90,140,'#977c45','#5c512d','#122925','#384235','#76623b','#152d28','#81744f');
    circle(c,0,0,R,edge);
    rim(c,151.2,2.7);ring(c,148.7,1.6,'#0b251e');rim(c,147,.8);
    ring(c,136.5,19,'#06221f');
    radialRepeat(c,48,137,i=>{
      if(i%6===0)return;
      c.scale(i%2?-1:1,1);
      cast(c,'M-8 8V-7.9H7.2V3.5H-2.7V-.6H2.2V-3.5H-4.2V7.4H9',1.92,'#836736');
    });
    ring(c,145.8,.9,'#161912');
    rim(c,145,.71);rim(c,127.7,1.55);
    radialRepeat(c,8,136.5,i=>{
      circle(c,0,0,10.2,'#2d3625');rim(c,9.4,1);
      ring(c,7.45,1.4,'#121e16');
      stud(c,0,0,i%2===0?6.08:5.13);
    });
    ring(c,125,2.6,'#0b2420');
    radialRepeat(c,136,124.1,()=>stroke(c,'M-1 1.54L.94 -1.61','#b3a161',.89));
    rim(c,121.4,1.52);
    circle(c,0,0,120.4,radial(c,-41,-62,188,'#2c5442','#133d33','#11332e','#092521','#14291e'));
    ring(c,118,4,'#02171692');ring(c,116,.58,'#af975e6e');
    const scroll='M-28 -95Q-29 -105 -20 -106L-10 -106V-95H-20V-100H-14M-8 -88L-8 -110H8V-88M28 -95Q29 -105 20 -106L10 -106V-95H20V-100H14M-5 -104H5L0 -97Z';
    for(let k=0;k<8;k++){ c.rotate(tau/8);stroke(c,scroll,'#debf7523',1.3) }
    const roll=rng(902);
    for(let k=0;k<1350;k++){
      const x=roll()*310-155,y=roll()*310-155;
      if(Math.hypot(x,y)>152)continue;
      const hue=roll()<.54?'#5fc7a221':'#cd92432d';
      const n=~~(roll()*7);
      for(let i=0;i<n;i++)circle(c,x+roll()*5,y+roll()*6,roll()*1.34,hue);
    }
    flecks(c,156,760,-147,-148,297,297,.67,['#dfb558','#dbab65','#7bc9b1']);
  }
  function cracks(c,seed,count,color) {
    const roll=rng(seed);
    function fork(x,y,angle,reps,size) {
      const path=new Path2D();path.moveTo(x,y);
      for(let k=0;k<reps;k++){
        angle+=(roll()-.5)*1.03;
        const l=roll()*7+2;
        x+=Math.cos(angle)*l;y+=Math.sin(angle)*l;
        path.lineTo(x,y);
        if(size>.21&&roll()<.16)fork(x,y,angle+(roll()>.5?1:-1)*(.65+roll()*.9),Math.ceil((reps-k)*.74),size*.56);
      }
      stroke(c,path,color,size);
    }
    for(let i=0;i<count;i++){
      const a=roll()*tau;
      fork(155*Math.cos(a),155*Math.sin(a),a+Math.PI,6+~~(roll()*23),roll()*.65+.28);
    }
  }
  function bone(c) {
    circle(c,0,0,R,radial(c,-21,-25,182,'#fce9bb','#ecd5a1','#e3c489','#bb894f','#773d1b'));
    const roll=rng(452);
    c.save();c.rotate(-.17);
    for(let i=0;i<27;i++){
      const x=roll()*320-160,y=roll()*320-160;
      circle(c,x,y,24,radial(c,x,y,24,'#91491f2b','#87441d00'));
    }
    for(let i=0;i<550;i++){
      const x=roll()*310-155,y=roll()*290-145;
      stroke(c,'M'+x+' '+y+'q-3 18 3 42',roll()<.46?'#54290f14':'#ffefc22b',roll()*.59);
    }
    const suture='M-5 -155L-6 -124L-2 -115L-9 -83L-4 -72L-9 -26L-6 6L-11 40L-6 87L-8 110L-11 156M-136 -79Q-88 -91 -57 -80L-7 -84L53 -80Q92 -73 121 -96M-154 14L-69 17L-7 8L48 20L128 6L158 10M-117 105Q-72 81 -9 94L32 102L122 91';
    stroke(c,suture,'#56311b20',2.08);stroke(c,suture,'#81462141',.49);
    cracks(c,12345,52,'#5f351c71');
    for(const [x,y,a] of [[93,-57,.25],[-108,-38,-.55],[96,82,.45],[-86,84,.65],[34,-104,-.72]]){
      c.save();c.translate(x,y);c.rotate(a);
      c.save();c.scale(.68,1.19);
      circle(c,0,0,17,radial(c,0,0,17,'#2d1a0cda','#692a10a3','#ad592949','#bf542300'));c.restore();
      fill(c,'M1 -46L0 -22L2 -19L0 -9L2 -4L0 3L-2 1L-2 -13L0 -18L-2 -22Z','#4d2914');
      stroke(c,'M0 -13L13 -22L19 -22L29 -29M0 -1L-6 13L-2 20L-6 30M13 -22L19 -33','#652d107d',.86);
      c.restore();
    }
    c.restore();rim(c,150.5,2.3);rim(c,145,.74);
    ring(c,142,.8,'#f3c88285');
  }
  function earth(c) {
    circle(c,0,0,R,radial(c,-9,-8,168,'#f1d5a6','#deb27d','#c0925a','#9a5430'));
    ring(c,140,22,'#79311e99');
    radialRepeat(c,40,140,i=>{
      fill(c,'M-10 -8L1 8L11 -8L4 -8L1 0L-3 -8Z',i%2?'#d99a61':'#e3bb82');
      circle(c,0,-6,1.91,'#3e2117');circle(c,10,6,1.86,'#f1bd7d');
    });
    rim(c,151,2.08);rim(c,128.5,1.32);ring(c,125.5,1.34,'#8f371ebb');
    cracks(c,318,22,'#7649297d');flecks(c,721,270,-135,-132,270,266,.7,['#3d1c0e','#fbe0a1','#af4426']);
  }
  function grille(c,diagonals,ink,size){
    c.save();c.setLineDash([4.2,3.16]);
    stroke(c,'M-130 0H130M0 -130V130',ink,.86);
    if(diagonals)stroke(c,'M-92 -92L92 92M92 -92L-92 92',ink,.79);
    c.setLineDash([]);c.strokeStyle=ink;c.lineWidth=1.04;c.strokeRect(-size,-size,size*2,size*2);
    c.restore();
  }
  function slate(c) {
    circle(c,0,0,R,radial(c,-30,-74,205,'#4f626a','#2d4148','#1b2d34','#101f26'));
    cracks(c,566,31,'#0e1017b5');cracks(c,789,41,'#c0bdaf4d');
    grille(c,false,'#d35846b0',91);
    ring(c,140,11,'#211e1e99');rim(c,151,1.55);rim(c,138,1.35);
    radialRepeat(c,32,139,()=>{
      stroke(c,'M-11 -4L0 3L11 -4M-4 -3L0 0L4 -3','#ddbf84a6',1.21);
    });
    ring(c,129,1,'#de493ba5');
  }
  function bamboo(c) {
    const roll=rng(420);circle(c,0,0,R,'#402610');
    for(let i=-5;i<=5;i++){
      const x=i*30-14.34;
      c.fillStyle=linear(c,x,0,x+28,0,'#9e662c','#d3a660','#efd188','#dfb56c','#c99549');
      c.fillRect(x,-157,28.68,314);
      c.fillStyle='rgba(127,78,14,'+roll()*.18+')';c.fillRect(x,-157,28.68,314);
      c.fillStyle='#7742167a';c.fillRect(x+2.2,-157,.45,314);c.fillRect(x+25.8,-157,.48,314);
      for(let j=0;j<64;j++){
        const f=x+roll()*28;
        c.fillStyle=roll()<.52?'#62270425':'#ffe39250';c.fillRect(f,roll()*370-220,.4*roll(),30+roll()*160);
      }
    }
    for(const y of [-111,111]){
      c.fillStyle='#552b0a95';c.fillRect(-150,y-4,300,11);
      for(const delta of [-3,2]){
        const v=y+delta;
        c.fillStyle=linear(c,0,v-2.5,0,v+2.5,'#4b250d','#c98b4a','#a7642c','#4a2008');
        c.fillRect(-150,v-2.3,300,4.6);
        for(let k=-140;k<140;k+=3)stroke(c,'M'+k+' '+(v-2.3)+'l2.8 4.6','#492004a2',.91);
      }
      for(let i=-4;i<4;i++){
        c.save();c.translate(i*30+15,y);c.rotate(.15);
        for(const x of [-1.52,1.55]){
          c.fillStyle=linear(c,x-1.6,0,x+1.6,0,'#5c240c','#cc8b47','#461e0a');
          c.fillRect(x-1.6,-6,3.2,12);
        }
        c.restore();
      }
    }
    ring(c,149,4,'#4c2a12');rim(c,151.5,2.5);rim(c,145,1.52);
  }
  function rice(c) {
    circle(c,0,0,R,radial(c,-22,-24,180,'#fff7e4','#f4e8ce','#ecdaac','#d9b273'));
    fibers(c,119,2800,-153,-153,306,306);flecks(c,17,380,-150,-152,300,304,1.37);
    ring(c,142,11,'#a12416bf');rim(c,151,1.38);rim(c,136,2);
    radialRepeat(c,78,142,()=>stroke(c,'M-4 0L0 3L4 0L0 -3Z','#f7d697ad',.8));
    ring(c,130,.9,'#b02f1f90');grille(c,true,'#ae352778',90);
    seal(c,96,44,17,33,'馆藏');
  }
  const drawers=[earth,bone,bronze,slate,bamboo,rice];
  const colors=[['#45221c','#351c13','#6e3420'],['#402415','#291509','#482510'],['#fbdb91','#ffeaaf','#f9d88c','#d59d4d','#f3d38e'],['#fff4d8','#ebdec8','#dfd3bc'],['#332519','#1a130c','#2c1c11'],['#1d1916','#110f0c','#262220']];
  const types=['earth','bone','metal','stone','wood','paper'];
  function material(i) {
    if(cache.has(i))return cache.get(i);
    const c=surface(720);
    c.translate(360,360);c.scale(720/TWO,720/TWO);
    c.save();c.beginPath();c.arc(0,0,R,0,tau);c.clip();
    drawers[i](c);c.restore();
    pigment(c,types[i],2301+i*114);
    rim(c,152.5,.8);
    cache.set(i,c.canvas);return c.canvas;
  }
  function leaf(i) {
      const size=504, c=surface(size);
      c.fillStyle=linear(c,118,0,385,size,...colors[i]);c.fillRect(0,0,size,size);
      if(i===2||i===3){
        const roll=rng(141);
        for(let n=0;n<620;n++){
          circle(c,roll()*size,roll()*size,roll()*roll()*2.5,roll()<.43?'#69341495':'#faffcdba');
        }
      }
      pigment(c,i===2?'gold':'paper',526);
      return c.canvas;
  }
  function installInk(i,canvas){
    const pat=surface(1).createPattern(canvas,'repeat');
    pat.setTransform(new DOMMatrix().scale(100/canvas.width));
    inks.set(i,pat);
  }
  function ink(i) {
    if(!inks.has(i))installInk(i,leaf(i));
    return inks.get(i);
  }
  function warmup() {
    const queue=[1,3,0,4,5];
    function fallback(){
      const i=queue.shift();
      if(!cache.has(i)){material(i);ink(i)}
      if(queue.length)(window.requestIdleCallback||setTimeout)(fallback);
    }
    if(location.protocol==='file:'||!window.Worker||!window.OffscreenCanvas) {
      setTimeout(fallback,200);return;
    }
    const worker=new Worker('js/kiln.js');
    worker.onmessage=({data:{i,disc,leaf}})=>{
      if(!cache.has(i)){cache.set(i,disc);installInk(i,leaf)}
      if(i===queue.at(-1))worker.terminate();
    };
    worker.onerror=()=>{worker.terminate();fallback()};
    worker.postMessage(queue);
  }
  function composite(c,phase,draw) {
    const i=Math.floor(phase),t=phase-i;
    draw(i);
    if(t>0){c.save();c.globalAlpha*=t;draw(i+1);c.restore()}
  }
  const depth=['#f5b779','#fdebb9','#090e09','#0f1113','#f9cf7a','#953b1e44'];
  function exhibit(c,char,phase,compare,x,y,diameter) {
    c.save();
    const k=diameter/TWO;
    c.translate(x,y);c.scale(k,k);
    const px=Math.abs(c.getTransform().a);
    circle(c,0,0,159,radial(c,0,0,159,'#0000',[.918,'#0000'],'#040e0e80','#01070600'));
    composite(c,phase,i=>c.drawImage(material(i),-160,-160,320,320));
    const g=glyph(char,phase),size=194;
    c.save();c.globalAlpha*=1-compare*.77;
    composite(c,phase,i=>paint(c,g,0,i===2?2.15:1.02,size,depth[i]));
    if(phase>=1&&phase<=3){
      c.save();
      c.globalAlpha*=1-Math.abs(phase-2);
      c.shadowBlur=px*4;c.shadowOffsetY=3*px;c.shadowColor='#000e';
      paint(c,g,0,1,size,'#5c360f');c.shadowBlur=0;c.shadowOffsetY=0;
      paint(c,g,0,-.94,size,'#ffeab8');c.restore();
    }
    composite(c,phase,i=>paint(c,g,0,0,size,ink(i),i===0?'#a73018':ink(i)));
    c.restore();
    if(compare>0) {
      c.save();c.globalAlpha*=compare;
      const hint=glyph(char,phase<.5?1:0);
      c.shadowBlur=2*px;c.shadowColor='#fff4c333';
      const dark=phase>=1.5&&phase<3.5;
      paint(c,hint,0,0,202,dark?'#ffe1a3':'#84261b',dark?'#ff9b64':'#362213');
      c.restore();
    }
    c.restore();
  }
  Object.assign(ZY,{material,leaf,warmup,exhibit,ink});
})();
