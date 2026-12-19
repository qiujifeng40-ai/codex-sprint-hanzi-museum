(() => {
  const {ages,surface,clamp,mix,linear,stroke,seal,pigment,fibers,flecks,paint,glyph,sound}=ZY;
  const grid=600,box=442,dim=256;
  const colors={red:['#94201455','#b1281bc5','#8d160fc2'],black:['#39231a4a','#221c18d9','#191512c9']};
  function modelPaper() {
    const c=surface(920);c.scale(920/grid,920/grid);
    c.fillStyle=linear(c,0,0,grid,grid,'#ead09c','#f9eac9','#faf0d4','#f1daab');
    c.fillRect(0,0,grid,grid);
    c.fillStyle=linear(c,0,0,grid,0,'#90622e4d','#fffdea00','#f7edbd22','#fffdea00','#93601f4d');
    c.fillRect(0,0,grid,grid);
    fibers(c,38,4900,0,0,grid,grid);flecks(c,379,722,0,0,grid,grid,1.17);
    pigment(c,'paper',47);
    c.strokeStyle='#a5432ab3';c.lineWidth=2.4;c.strokeRect(25,25,550,550);
    c.strokeStyle='#ae46386e';c.lineWidth=1;c.strokeRect(20,20,560,560);
    c.setLineDash([9,7]);
    stroke(c,'M25 25L575 575M25 575L575 25M300 25V575M25 300H575','#aa423052',1.42);
    c.setLineDash([]);
    for(let i=0;i<4;i++){
      c.translate(600,0);c.rotate(Math.PI*.5);
      stroke(c,'M25 79H38V49H49V38H79V25M38 38H43V43H38Z','#b24c38b8',2.12);
    }
    return c.canvas;
  }
  // 以固定纸面坐标记录笔迹，换设备像素比或切换字帖时可原样重放。
  function dab(c,x,y,r,blade,color) {
    c.beginPath();
    if(blade){
      c.moveTo(x-r*1.15,y+r*.24);c.lineTo(x+.56*r,y-1.14*r);
      c.lineTo(x+r,y-.32*r);c.lineTo(x-r*.54,y+r);c.closePath();
    }else c.ellipse(x,y,r*.87,r*1.07,.52,0,Math.PI*2);
    c.fillStyle=color;c.fill();
  }
  function segment(c,a,b,pen) {
    const ink=colors[pen.color],blade=pen.age===1;
    const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
    const steps=Math.max(1,Math.ceil(dist/Math.max(1,Math.min(a.r,b.r)*.24)));
    const nx=dist?dy/dist:0,ny=dist?-dx/dist:0;
    for(let i=1;i<=steps;i++){
      const f=i/steps,x=mix(a.x,b.x,f),y=mix(a.y,b.y,f),r=mix(a.r,b.r,f);
      dab(c,x,y,r*1.1,blade,ink[0]);
      dab(c,x,y,r,blade,ink[1]);
      if(!blade&&r<10.4&&Math.sin(x*1.2+y*2.3)>.04){
        dab(c,x+nx*r*1.22,y+ny*r*1.22,r*.112,false,ink[2]);
      }
    }
  }
  function replay(c,strokes) {
    c.clearRect(0,0,grid,grid);
    for(const pen of strokes) {
      pen.samples.forEach((a,i)=>segment(c,pen.samples[i-1]||a,a,pen));
    }
  }
  // 两个蒙版彼此允许约一根细笔锋的误差；涂满整张纸会降低准确度。
  function mask(canvas) {
    const c=surface(dim);c.drawImage(canvas,0,0,dim,dim);
    const pix=c.getImageData(0,0,dim,dim).data;
    const ink=new Uint8Array(dim*dim);
    for(let i=0;i<ink.length;i++)ink[i]=pix[4*i+3]>60?1:0;
    return ink;
  }
  function nearby(ink) {
    const h=new Uint8Array(ink.length),v=new Uint8Array(ink.length);
    for(let i=0;i<ink.length;i++){
      if(!ink[i])continue;
      const x=i%dim;
      for(let d=-3;d<=3;d++)if(x+d>=0&&x+d<dim)h[i+d]=1;
    }
    for(let i=0;i<h.length;i++)if(h[i]){
      for(let d=-3;d<=3;d++)v[i+d*dim]=1;
    }
    return v;
  }
  function grade(char,age,canvas) {
    const c=surface(dim);
    paint(c,glyph(char,age),dim/2,dim/2,dim*box/grid,'#000');
    const target=mask(c.canvas),written=mask(canvas),targetBand=nearby(target),actualBand=nearby(written);
    let hit=0,total=0,ink=0,good=0;
    for(let i=0;i<target.length;i++){
      total+=target[i];hit+=target[i]*actualBand[i];
      ink+=written[i];good+=written[i]*targetBand[i];
    }
    const coverage=hit/Math.max(total,1),precision=good/Math.max(ink,1);
    const score=Math.round(100*coverage**.77*precision**.55);
    return {score,coverage:Math.round(coverage*100),precision:Math.round(precision*100)};
  }
  function evaluate({score,coverage,precision}) {
    if(score>=92)return ['神似','笔意与古字相合，形神俱佳。'];
    if(score>=75)return ['妙笔','骨架已稳，再细看转折与收锋。'];
    if(score>=52)return ['有韵','笔下已有古意，补齐淡墨处更佳。'];
    if(coverage<18)return ['初笔','先循淡墨勾出轮廓，再添细笔。'];
    if(precision<48)return ['惜墨','试着放轻笔锋，少写到轮廓外。'];
    return ['初成','已见字形，沿余下的淡墨慢慢写。'];
  }
  ZY.initTrace=()=>{
    const {state,$}=ZY;
    const scripts=$('#scripts'),writing=$('#writing'),model=$('#model');
    const stamp=$('#scoreSeal'),comment=$('#comment');
    let page,strokes=[],active=null,shade='red',currentKey='';
    const pages=new Map();
    const buttons=ages.slice(1).map((age,i)=>{
      const btn=document.createElement('button');btn.textContent=age.script;
      btn.onclick=()=>{end();state.copy=i+1;select();sound(i+1)};
      scripts.append(btn);return btn;
    });
    function update() {
      $('#undo').disabled=$('#rewrite').disabled=strokes.length===0;
      stamp.hidden=true;comment.classList.remove('graded');comment.removeAttribute('data-score');
      comment.textContent=strokes.length?'已写 '+strokes.length+' 笔　·　轻点「品鉴」为本幅钤印':
        (state.copy===1?'沿淡墨刻写，慢行厚重，快划劲利':'沿淡墨行笔，慢写浓润，快写劲利');
    }
    function drawModel(){
      const g=glyph(state.char,state.copy),c=model.getContext('2d');
      page??=modelPaper();
      c.drawImage(page,0,0,grid,grid);
      paint(c,g,grid/2,grid/2,box,'#57423543');
      seal(c,49,482,42,66,'字源','#ad36269d');
    }
    function resize(force=false) {
      const w=Math.round(writing.getBoundingClientRect().width*(window.devicePixelRatio||1));
      if(!w||(!force&&writing.width===w))return;
      for(const canvas of [model,writing]){
        canvas.width=canvas.height=w;
        canvas.getContext('2d').setTransform(w/grid,0,0,w/grid,0,0);
      }
      drawModel();replay(writing.getContext('2d'),strokes);
    }
    function select() {
      end();
      currentKey=state.char+state.copy;
      if(!pages.has(currentKey))pages.set(currentKey,[]);
      strokes=pages.get(currentKey);
      $('#traceTitle').textContent='临摹 · '+state.char;
      buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',state.copy===i+1));
      writing.dataset.character=state.char;writing.dataset.stage=state.copy;
      writing.setAttribute('aria-label',state.char+'字'+ages[state.copy].script+'临摹区');
      resize(true);update();
    }
    function append(e,finish=false) {
      const pen=active.pen,prev=pen.samples.at(-1),rect=active.rect;
      const x=clamp((e.clientX-rect.left)*grid/rect.width,-5,grid+5);
      const y=clamp((e.clientY-rect.top)*grid/rect.height,-5,grid+5);
      const ds=prev?Math.hypot(x-prev.x,y-prev.y):0;
      if(prev&&ds<.47)return;
      const elapsed=prev?Math.max(1,e.timeStamp-prev.time):1;
      const speed=mix(prev?.speed||0,ds/elapsed,.57);
      const pressure=e.pressure>0?e.pressure:.5;
      const width=pen.age===1?.74:pen.age===3?.85:1;
      const radius=(4+13.5/(1+speed*1.32))*(.69+pressure*.61)*width;
      const point={x,y,r:prev?mix(prev.r,radius,.65):radius*.68,time:e.timeStamp,speed};
      if(finish&&ds>4)point.r*=.36;
      pen.samples.push(point);
      segment(writing.getContext('2d'),prev||point,point,pen);
    }
    function end(e) {
      if(!active||(e&&e.pointerId!==active.id))return;
      if(e?.type==='pointerup')append(e,true);
      const pen=active.pen,pts=pen.samples,p=pts.at(-1),q=pts.at(-2);
      if(q&&p.speed>.45) {
        const d=Math.hypot(p.x-q.x,p.y-q.y);
        const f=Math.min(2.15,p.r*1.4/(d||1));
        const tip={x:p.x+(p.x-q.x)*f,y:p.y+(p.y-q.y)*f,r:.65};
        segment(writing.getContext('2d'),p,tip,pen);pts.push(tip);
      }
      active=null;update();
    }
    writing.onpointerdown=e=>{
      if(active||!e.isPrimary||e.button!==0)return;
      e.preventDefault();writing.setPointerCapture(e.pointerId);
      const pen={age:state.copy,color:shade,samples:[]};
      strokes.push(pen);active={id:e.pointerId,rect:writing.getBoundingClientRect(),pen};
      append(e);update();
    };
    writing.onpointermove=e=>{
      if(active?.id!==e.pointerId)return;
      const events=e.getCoalescedEvents?.();
      if(events?.length)events.forEach(p=>append(p));else append(e);
    };
    writing.onpointerup=writing.onpointercancel=writing.onlostpointercapture=end;
    writing.oncontextmenu=e=>e.preventDefault();
    // 阻止浏览器把快速收笔识别成一次滚动惯性，从而吞掉紧跟的点按。
    writing.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    for(const btn of document.querySelectorAll('.swatch')){
      btn.onclick=()=>{
        shade=btn.dataset.color;
        for(const swatch of document.querySelectorAll('.swatch'))swatch.setAttribute('aria-pressed',swatch===btn);
        sound('press');
      };
    }
    $('#undo').onclick=()=>{end();strokes.pop();replay(writing.getContext('2d'),strokes);update()};
    $('#rewrite').onclick=()=>{end();strokes.length=0;replay(writing.getContext('2d'),strokes);update()};
    $('#appraise').onclick=()=>{
      end();
      if(!strokes.length){comment.textContent='先在纸上写一笔，再请先生品鉴。';return}
      const stats=grade(state.char,state.copy,writing);
      const [rank,words]=evaluate(stats);
      stamp.innerHTML='<strong>'+rank+'</strong><small>'+stats.score+' 分</small>';
      stamp.hidden=false;
      comment.dataset.score=stats.score;comment.classList.add('graded');
      comment.innerHTML='<span>覆盖 '+stats.coverage+'%</span>'+words;
      sound(stats.score>74?'join':'press');
    };
    new ResizeObserver(()=>{if(state.view==='trace')resize()}).observe($('#copyPaper'));
    ZY.trace={select,resize,end};
  };
})();
