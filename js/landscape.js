// 青绿山水，依照屏幕的长宽分别构图。山脊分形细化，顺坡皴擦并以金线勾边。
(() => {
  const {tau,clamp,rng,surface,linear,radial,circle,stroke,fill,flecks,fibers,pigment,birds,cloud}=ZY;
  function ridge(points,rough,r){
    const row=[];
    function split(x,y,a,b){
      if(a-x<=1.65){row.push([x,y]);return}
      const f=.38+r()*.24,px=x+(a-x)*f;
      const py=y+(b-y)*f+(r()-.5)*(a-x)**.75*rough;
      split(x,y,px,py);split(px,py,a,b);
    }
    for(let i=1;i<points.length;i++)split(...points[i-1],...points[i]);
    return row.concat([points.at(-1)]);
  }
  function mountain(c,points,bottom,seed,colors,gold,details=1,rough=1) {
    const r=rng(seed),row=ridge(points,rough,r);
    const top=Math.min(...points.map(p=>p[1]));
    const face=new Path2D();
    row.forEach(([x,y],i)=>i?face.lineTo(x,y):face.moveTo(x,y));
    const cover=new Path2D(face);
    cover.lineTo(row.at(-1)[0],bottom);cover.lineTo(row[0][0],bottom);cover.closePath();
    c.save();c.clip(cover);
    c.fillStyle=linear(c,0,top,0,bottom,...colors);
    c.fillRect(row[0][0],top-70,row.at(-1)[0]-row[0][0],bottom-top+72);
    if(details) {
      const wash=new Path2D(),shade=new Path2D();
      for(let i=1;i<row.length-2;i+=2){
        const [x,y]=row[i];
        const s=row[i+2][1]-row[i-1][1];
        const angle=clamp(s*.26,-1.1,1.1);
        const len=(bottom-y)*(.13+r()*.58);
        const path=angle<0?wash:shade;
        let u=x,v=y;
        path.moveTo(u,v);
        for(let j=1;j<8;j++){
          v+=len/8;u+=angle*len*.047+(r()-.5)*3;
          path.lineTo(u,v);
        }
        path.lineTo(u-1.8,v);path.lineTo(x-2-angle*2,y);path.closePath();
      }
      fill(c,shade,'#00141430');fill(c,wash,'#cddbb113');
      for(let k=0;k<row.length*details*.85;k++){
        const i=~~(r()*(row.length-1)),[x,y]=row[i];
        const len=(bottom-y)*(.04+r()*.43),u=(r()-.48)*len*.46,top=y+r()*(bottom-y)*.42;
        c.beginPath();c.moveTo(x,top);
        for(let j=0;j<5;j++)c.lineTo(x+u*(j+1)*.2+(r()-.5)*4,top+len*(j+1)*.2);
        c.lineWidth=r()*.84+.12;c.strokeStyle=r()>.38?'#031b1f59':'#d6b97342';c.stroke();
      }
      for(let k=0;k<row.length*details*1.5;k++){
        const [x,y]=row[~~(r()*row.length)];
        c.fillStyle=r()>.64?'#dabe7e46':'#09232396';
        c.fillRect(x,y+r()**2*(bottom-y),r()*2+.1,r()*1.6+.15);
      }
    }
    c.restore();
    if(gold){
      stroke(c,face,gold,.74);
      c.save();c.translate(0,1.58);c.globalAlpha*=.4;stroke(c,face,gold,.46);c.restore();
    }
    return row;
  }
  function pine(c,x,y,l,r,ink,tint) {
    c.save();c.translate(x,y);c.scale(l/50,l/50);
    stroke(c,'M0 1L-1 -16L4 -25L3 -35L6 -45',ink,2.2);
    for(let k=0;k<7;k++){
      c.save();
      const f=(1-k*.088);
      c.translate(k*.68,-13-k*4.92);c.scale((k%2?1:-1)*f,f);
      c.rotate(r()*.58-.26);
      stroke(c,'M0 0Q13 1 17 -9M13 -4L12 -9',ink,1.29);
      for(let j=0;j<44;j++) {
        const a=(r()-.5)*25;
        const v=-7-r()*(1-Math.abs(a)*.074)*10;
        circle(c,16+a,v,r()*2.41+.48,ink);
        if(j%3===0)circle(c,15+a,v-2,r()*.84,tint);
      }
      c.restore();
    }
    c.restore();
  }
  function tower(c,x,y,size,ink,gold) {
    c.save();c.translate(x,y);c.scale(size/90,size/90);
    c.fillStyle=ink;c.fillRect(-12,-22,24,23);
    for(let i=0;i<5;i++){
      c.save();c.translate(0,-11-i*13);c.scale(1.3-i*.155,1);
      fill(c,'M-20 -6Q-13 -5 -7 -11L-6 -16H6L7 -11Q13 -5 20 -6L14 -2L9 -2V5H-9V-2L-14 -2Z',ink);
      stroke(c,'M-20 -6Q-9 -5 -6 -13M-20 -6Q-14 -2 0 -3Q14 -2 20 -6',gold,.65);
      for(let j=-5;j<6;j+=5)fill(c,'M'+j+' 0v3h1.6v-3Z',gold);
      c.restore();
    }
    fill(c,'M-8 -74L-3 -79L0 -96L3 -79L8 -74Z',ink);c.restore();
  }
  const jp=['#315e55','#20483f','#0e302e'];
  function panorama(c,w,h,wide=false) {
    const roll=rng(209),base=wide?h*.48:h*.543;
    const k=wide?h*.00236:w/390;
    c.fillStyle=linear(c,0,0,0,h,'#061d1f','#0a3131','#11413e','#092a29','#071f20');
    c.fillRect(0,0,w,h);
    c.fillStyle=radial(c,w*.49,base,w*(wide?.64:.78),'#63775a','#25544a','#18453e4d','#01141700');
    c.fillRect(0,0,w,h);
    c.save();c.translate(0,base);
    if(wide){
      c.fillStyle=linear(c,0,-base,0,h-base,'#05191cb0','#15433c00','#0013159e');c.fillRect(0,-base,w,h);
      const sunx=(w*.5-215)*.52,suny=-h*.113;
      circle(c,sunx,suny,h*.18,radial(c,sunx,suny,h*.18,'#f0ca775a','#e6ae560d','#bb9b4900'));
      circle(c,sunx,suny,h*.04,linear(c,0,suny-h*.04,0,suny+h*.04,'#edd49480','#ceb57621'));
      birds(c,sunx-h*.024,suny+h*.055,k*.76,'#cbb076a6');
      birds(c,w-(w*.5-215)*.62,-h*.14,k*.64,'#cbb076a6');
    }
    const map=ps=>ps.map(([x,y])=>[x*w/400,y*k]);
    const scene=wide?[
      [[-1,-52],[23,-46],[36,-17],[50,-29],[76,2],[89,-26],[120,-48],[158,0],[240,-43],[281,-8],[302,9],[324,-17],[357,-47],[378,-12],[409,-61]],
      [[-1,-16],[41,14],[70,19],[82,8],[113,-31],[154,-12],[186,23],[237,0],[288,36],[306,14],[322,-2],[347,18],[368,4],[381,-6],[405,-78]],
      [[-1,-36],[24,20],[33,17],[51,34],[76,74],[110,48],[140,59],[206,40],[278,72],[320,63],[342,42],[354,46],[369,24],[393,3],[403,-30]]
    ]:[
      [[-2,-113],[18,-100],[51,-114],[78,-92],[126,-63],[247,-59],[300,-74],[342,-99],[366,-120],[403,-94]],
      [[-4,-87],[14,-83],[40,-51],[66,-70],[88,-45],[183,2],[288,-52],[302,-30],[345,-60],[360,-40],[380,-52],[403,-80]],
      [[-2,-61],[25,-26],[48,-12],[78,13],[111,9],[174,44],[271,13],[316,-10],[343,10],[391,-38],[402,-33]]
    ];
    const t=wide?180:105;
    mountain(c,map(scene[0]),t*k,801,['#497265','#2e5149','#153632'],'#d4c79052',.34,wide?.8:1.1);
    mist(c,w,0,wide?86:47,k,82,wide);
    mountain(c,map(scene[1]),t*k,52,jp,'#ecce8271',.72,wide?1:1.26);
    mist(c,w,wide?36:1,wide?50:32,k,83,wide);
    const row=mountain(c,map(scene[2]),t*k,39,['#22534b','#11332d','#062323'],'#dfbe73a9',1.35,wide?1:1.05);
    if(wide){
      const px=w*.877,py=row.find(([x])=>x>px)[1];
      tower(c,px,py+4,29*k,'#0a2926','#e8bd7399');
      for(let i=0;i<32;i++){
        const [x,y]=row[~~(roll()*row.length)];
        if(Math.abs(x-px)<30)continue;
        pine(c,x,y+3,roll()*12*k+k*2,roll,'#0d2c29','#e7c6766e');
      }
    }
    mist(c,w,wide?87:46,wide?60:36,k,73,wide);
    const near=wide?[[-1,7],[16,45],[30,59],[46,61],[74,108],[88,107],[111,132],[141,88],[235,100],[287,156],[319,127],[338,118],[376,80],[389,80],[401,42]]:[[-1,-7],[21,21],[52,37],[84,49],[119,59],[212,92],[321,33],[336,35],[359,22],[375,23],[402,-13]];
    const crags=mountain(c,map(near),h,451,['#113934','#072623','#061d1c'],'#d9aa58c9',1.2,1.18);
    for(let i=0;i<(wide?54:9);i++){
      const [x,y]=crags[~~(roll()*crags.length)];
      if(Math.abs(x-w*.5)<w*.27)continue;
      pine(c,x,y+5,(roll()*(wide?18:12)+3)*k,roll,'#092926','#dfc48180');
    }
    if(wide) {
      pine(c,w*.057,62*k,43*k,roll,'#082622','#c7aa6866');
      pine(c,w*.912,120*k,39*k,roll,'#082622','#c7aa6866');
      mist(c,w,137,68,k,77,true);
    }
    c.fillStyle=linear(c,0,(wide?78:12)*k,0,(wide?207:88)*k,'#09282700','#062020eb','#071f20');
    c.fillRect(0,(wide?78:12)*k,w,h);
    c.restore();
    if(!wide) {
      cloud(c,-31,base-181*k,1.07*k,'#d4ac6596');
      cloud(c,w+28,base-167*k,.98*k,'#d4ac6596',true);
      cloud(c,-9,base-15*k,.98*k,'#e7c981b0');
      cloud(c,w+19,base-8*k,1.17*k,'#dab775bb',true);
    } else {
      cloud(c,-54,base-107*k,1.83*k,'#d4ac655c');
      cloud(c,w+36,base-83*k,1.34*k,'#d4ac6554',true);
    }
    flecks(c,907,wide?460:171,0,base-274*k,w,k*340,.8*k);
    c.fillStyle=linear(c,0,0,0,h,'#02121162',[.22,'#00141700'],[.57,'#00181700'],'#00101268');
    c.fillRect(0,0,w,h);
    if(wide) {
      c.fillStyle=radial(c,w*.5,h*.5,Math.hypot(w,h)*.5,'#03141812','#03131730','#001215ac');
      c.fillRect(0,0,w,h);
    }
  }
  function mist(c,w,y,spread,k,seed,wide){
    const roll=rng(seed);
    c.save();
    for(let i=0;i<65;i++){
      const xx=roll()*w,yy=(y+(roll()-.5)*spread)*k;
      const v=roll()*53+12;
      c.save();c.translate(xx,yy);c.scale(k*(wide?2.4:1.9),k*(.04+roll()*.29));
      circle(c,0,0,v,radial(c,0,0,v,'#a3b99a2a','#acc9ac11','#a4b59d00'));c.restore();
    }
    c.restore();
  }
  function scene(canvas,wide) {
    const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
    if(!w||!h)return;
    const d=wide?Math.min(window.devicePixelRatio||1,1700/w):Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(d*w);canvas.height=Math.round(d*h);
    const c=canvas.getContext('2d',{alpha:false});c.scale(d,d);
    panorama(c,w,h,wide);
  }
  function grain(){
    const c=surface(176),roll=rng(533);
    const img=c.createImageData(176,176);
    for(let i=0;i<img.data.length;i+=4){
      const value=roll()<.55?0:255;
      img.data[i]=img.data[i+1]=img.data[i+2]=value;
      img.data[i+3]=Math.round(roll()*15);
    }
    c.putImageData(img,0,0);
    document.documentElement.style.setProperty('--grain','url('+c.canvas.toDataURL()+')');
  }
  Object.assign(ZY,{mountain,pine,tower,scene,grain});
})();
