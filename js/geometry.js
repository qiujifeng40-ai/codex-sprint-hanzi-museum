// 每一行是同一部件的轨迹；留空的笔在相邻笔附近生长或收拢。
// 坐标按 100×100 书写。先展平贝塞尔曲线，再等弧长取样，故转折、快慢与帧率无关。
(() => {
  const count = 96, inc = count * 3, tau = Math.PI * 2;
  const mix = (a,b,t)=>a+(b-a)*t;
  const clamp = (x,min=0,max=1)=>Math.min(max,Math.max(x,min));
  const widths = [3.15,3.9,5.9,4.05,5.5,5.8];
  const types = ['t','i','b','o','a','a'];
  const data = new Map(), cache = new Map(), pairs = new Map();
  function strokeTable(d) {
    return d.split('|').map(line=>{
      line=line.trim();
      if (!line) return null;
      const spec=/^([a-z])([.\d]*)\s+/.exec(line);
      return {d:spec?line.slice(spec[0].length):line, type:spec?.[1], w:+spec?.[2]||1, box:[0,0,1,1]};
    });
  }
  function define(char, stages) {
    data.set(char,stages.map(d=>typeof d==='string'?strokeTable(d):d));
  }
  function part(char,stage,x=0,y=0,w=100,h=100,weight=1) {
    return data.get(char)[stage].map(s=>s&&({...s,
      box:[x+s.box[0]*w/100,y+s.box[1]*h/100,s.box[2]*w/100,s.box[3]*h/100],w:s.w*weight}));
  }
  // A compact, absolute SVG path subset. Each stroke is a single continuous centerline.
  function polyline(s) {
    const a=s.d.match(/[LQCZ]|-?(?:\d*\.)?\d+/g);
    const [tx,ty,sx,sy]=s.box;
    let x=+a[0], y=+a[1], lastX=tx+sx*x, lastY=ty+sy*y, length=0;
    const points=[[lastX,lastY,0]];
    function add(x1,y1) {
      const px=tx+sx*x1,py=ty+sy*y1;
      const ds=Math.hypot(px-lastX,py-lastY);
      if(ds<1e-6) return;
      length+=ds;
      points.push([lastX=px,lastY=py,length]);
    }
    for(let i=2;i<a.length;) {
      const op=a[i];
      if(op==='Q'||op==='C') {
        i++;
        const x1=+a[i++],y1=+a[i++],x2=+a[i++],y2=+a[i++];
        const cubic=op==='C', x3=cubic?+a[i++]:x2,y3=cubic?+a[i++]:y2;
        const n=cubic?42:26;
        for(let k=1;k<=n;k++){
          const t=k/n,u=1-t;
          const interp=cubic?(p,q,r,s)=>u*u*u*p+3*t*u*u*q+3*t*t*u*r+t*t*t*s
            :(p,q,r)=>u*u*p+2*t*u*q+t*t*r;
          add(interp(x,x1,x2,x3),interp(y,y1,y2,y3));
        }
        x=x3;y=y3;
      } else if(op==='Z'){
        add(+a[0],+a[1]); i++;
      } else {
        if(op==='L')i++;
        x=+a[i++];y=+a[i++];add(x,y);
      }
    }
    if(!length||!Number.isFinite(length))throw Error('笔画路径无效 '+s.d);
    return [points,length];
  }
  // 刀痕、铸口、篆线、隶书波磔、楷书横竖撇捺的压力曲线。
  function pressure(type,t,l,seed,closed) {
    const from=t*l,to=(1-t)*l,edge=closed?1:Math.min(from,to);
    const arch=Math.sin(Math.PI*t);
    const grain=1+.036*Math.sin(t*27+seed)+.027*Math.cos(t*63+seed);
    switch(type) {
      case 'i':return grain*(.88+.16*arch)*(closed?1:Math.pow(clamp(edge/6),.54)*.94+.06);
      case 'b':return grain*(closed?1:.5+.57*Math.pow(arch,.47))*(1+.09*Math.sin(t*9+seed));
      case 't':case 'r':return grain*(closed?.95:.12+Math.pow(arch,.47));
      case 'f':return grain*(.9+.18*arch)*Math.pow(clamp(to/13),.65);
      case 'p':return (1.26-.7*t+.08*arch)*Math.pow(clamp(to/14),.58);
      case 'n':return (.26+1.25*t+.2*arch)*Math.pow(clamp(to/11),.55);
      case 'd':return (.12+1.22*Math.sin(t*1.83))*(.6+.4*clamp(to/3));
      case 'h':return .58+.31*Math.exp(-from/4)+.65*clamp(1-Math.abs(to-3.7)/4.2)-.32*clamp(1-to/3);
      case 'l':return (.71+.65*Math.exp(-from/8)+1.09*Math.exp(-Math.abs(to-8)/7))*Math.pow(clamp(to/8),.67);
      case 'v':return 1+.36*Math.exp(-from/4)-.13*arch-.96*clamp(1-to/10);
      case 'g':return (.99+.21*Math.exp(-from/5)-.1*arch)*Math.pow(clamp(to/8),.56);
      case 'a':return .87+.28*Math.exp(-from/5)+.13*Math.exp(-to/6);
      default:return 1;
    }
  }
  function sample(s,stage,seed) {
    const [line,len]=polyline(s);
    const type=s.type||types[stage], r=widths[stage]*s.w*.5;
    const p=new Float32Array(inc+3);
    const closed=Math.hypot(line.at(-1)[0]-line[0][0],line.at(-1)[1]-line[0][1])<.15;
    for(let i=0,j=1;i<=count;i++){
      const t=i/count, z=t*len;
      while(j<line.length-1&&line[j][2]<z)j++;
      const a=line[j-1],b=line[j],f=(z-a[2])/(b[2]-a[2]);
      let x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);
      if(type==='h') y+=r*(.33*Math.exp(-t*len/3)-.58*clamp(1-Math.abs((1-t)*len-3.7)/4.1));
      if(type==='n') y-=r*(stage===4?2.45:1.45)*clamp(1-(1-t)*len/9);
      if(stage===4){
        if(type==='l'||type==='n') y-=r*clamp(1-(1-t)*len/9);
        if(type==='p') y-=r*clamp(1-(1-t)*len/8);
        y=50+(y-50)*.79;
      }
      if(type==='l'){ y+=r*(-.32*Math.cos(t*6.28)+.61*Math.sin(t*4.5-2)); }
      p[i*3]=x;p[i*3+1]=y;p[i*3+2]=r*pressure(type,t,len,seed,closed);
    }
    if(closed)p[inc+2]=p[2];
    return {p,closed,accent:type==='r',edged:stage===5&&!['o','d','t'].includes(type)};
  }
  function compile(char,stage) {
    const key=char+stage;
    if(cache.has(key))return cache.get(key);
    const strokes=data.get(char)[stage].map((s,k)=>s&&sample(s,stage,k));
    let x=Infinity,y=Infinity,x2=-Infinity,y2=-Infinity;
    for(const s of strokes)if(s)for(let i=0;i<=inc;i+=3){
      const [px,py,r]=[s.p[i],s.p[i+1],s.p[i+2]];
      x=Math.min(px-r,x);x2=Math.max(px+r,x2);y=Math.min(py-r,y);y2=Math.max(py+r,y2);
    }
    const scale=96/Math.max(x2-x,y2-y);
    for(const s of strokes)if(s)for(let i=0;i<=inc;i+=3) {
      s.p[i]=(s.p[i]-(x2+x)/2)*scale+50;
      s.p[i+1]=(s.p[i+1]-(y2+y)/2)*scale+50;
      s.p[i+2]*=scale;
    }
    cache.set(key,strokes);
    return strokes;
  }
  function collapse(dst,src) {
    const p=new Float32Array(inc+3);
    const x=dst.p[inc/2],y=dst.p[inc/2+1];
    let d=Infinity,px=x,py=y;
    for(const s of src)if(s)for(let i=0;i<=inc;i+=6){
      const dist=(s.p[i]-x)**2+(s.p[i+1]-y)**2;
      if(dist<d){d=dist;px=s.p[i];py=s.p[i+1]}
    }
    for(let i=0;i<=inc;i+=3){p[i]=px;p[i+1]=py}
    return {p,closed:dst.closed};
  }
  function link(char,stage) {
    const key=char+stage;
    if(pairs.has(key))return pairs.get(key);
    const a=compile(char,stage),b=compile(char,stage+1),result=[];
    for(let i=0;i<Math.max(a.length,b.length);i++){
      if(!a[i]&&!b[i])continue;
      const from=a[i]||collapse(b[i],a), to=b[i]||collapse(a[i],b);
      let nearest=Infinity, best=0, dir=1;
      // 环路按循环位移和两个方向寻找最小位移，防止圆形过渡时反折。
      const loop=from.closed&&to.closed;
      const at=(k,j,sign)=>loop?(j+sign*k+inc)%inc:sign===1?k:inc-k;
      for(const sign of [1,-1])for(let j=0;j<(loop?inc:1);j+=9){
        let cost=0;
        for(let k=0;k<=inc;k+=18){
          const m=at(k,j,sign);
          cost+=(from.p[k]-to.p[m])**2+(from.p[k+1]-to.p[m+1])**2;
        }
        if(cost<nearest){nearest=cost;best=j;dir=sign}
      }
      const end=new Float32Array(inc+3);
      for(let k=0;k<=inc;k+=3){
        const m=at(k,best,dir);
        end[k]=to.p[m];end[k+1]=to.p[m+1];end[k+2]=to.p[m+2];
      }
      result.push({start:from.p,end,p:new Float32Array(inc+3),accent:from.accent,closed:loop,edged:to.edged});
    }
    pairs.set(key,result);
    return result;
  }
  // 将变化的压力半径沿中心线的法线展开，转折处用有限长度的斜接。
  function ribbon(path,{p,closed,edged}) {
    const sides=[];
    let prev=closed?inc-3:0, next=closed?0:3;
    let dx=p[next]-p[prev],dy=p[next+1]-p[prev+1],l=Math.hypot(dx,dy)||1;
    let nx=-dy/l,ny=dx/l;
    for(let i=0;i<=inc;i+=3){
      const x=p[i],y=p[i+1],r=p[i+2];
      next=i===inc?(closed?3:inc):i+3;
      dx=p[next]-x;dy=p[next+1]-y;l=Math.hypot(dx,dy);
      const vx=l?-dy/l:nx,vy=l?dx/l:ny;
      const m=r/Math.max(.57,1+nx*vx+ny*vy),ax=(nx+vx)*m,ay=(ny+vy)*m;
      if(!i)path.moveTo(x+ax,y+ay);
      else path.lineTo(x+ax,y+ay);
      sides.push(x-ax,y-ay);
      if(i===inc&&!closed&&r>0) {
        const angle=Math.atan2(vy,vx);
        if(edged)path.lineTo(x-(nx+vx)*r*.15+vy*r*.94,y-(ny+vy)*r*.15-vx*r*.94);
        else path.arc(x,y,r,angle,angle-Math.PI,true);
      }
      nx=vx;ny=vy;
    }
    for(let i=inc/3*2;i>=0;i-=2)path.lineTo(sides[i],sides[i+1]);
    if(!closed&&p[2]>0){
      const angle=Math.atan2(p[1]-sides[1],p[0]-sides[0]);
      if(edged)path.lineTo(p[0]-p[2],p[1]-p[2]*.96);
      else path.arc(p[0],p[1],p[2],angle+Math.PI,angle,true);
    }
    path.closePath();
  }
  const pathCache=new Map();
  function glyph(char,phase) {
    if(pathCache.has(char+phase))return pathCache.get(char+phase);
    const stage=Math.floor(phase),t=phase-stage;
    const strokes=t?link(char,stage):compile(char,stage);
    const base=new Path2D(),accent=new Path2D();
    for(const s of strokes)if(s) {
      if(t)for(let i=0;i<s.p.length;i++)s.p[i]=mix(s.start[i],s.end[i],t);
      ribbon(s.accent?accent:base,s);
    }
    const result={base,accent};
    if(!t)pathCache.set(char+phase,result);
    return result;
  }
  function paint(c,g,x,y,size,color,other=color) {
    c.save();c.translate(x-size/2,y-size/2);c.scale(size/100,size/100);
    c.fillStyle=color;c.fill(g.base);
    c.fillStyle=other;c.fill(g.accent);c.restore();
  }
  Object.assign(ZY,{mix,clamp,define,part,strokeTable,glyph,paint});
})();
