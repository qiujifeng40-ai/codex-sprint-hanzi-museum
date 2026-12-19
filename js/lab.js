(() => {
  const {recipes,icon,paint,glyph,exhibit,rng,tau,circle,linear,radial,surface,stroke,fill,pigment,seal,sound}=ZY;
  const symbols='日月人木女子宀豕言田力手目口鸟水';
  const hintText={
    日:'太阳想和月亮碰个面。',月:'天亮了，太阳也要出来了。',
    人:'走累了，找一棵大树歇歇。',木:'再来一棵树，就能成林。',女:'找找伸着双手的小孩子。',子:'谁会伸手抱住孩子？',
    宀:'屋檐下还差一只小猪。',豕:'小猪需要一个屋顶。',言:'谁说出的话要算数？',
    田:'在田里耕作，需要力气。',力:'扛起农具，到田里去。',手:'用手帮眼睛挡一挡太阳。',目:'眼睛流出的水是什么？',
    口:'用嘴唱歌的是哪只小动物？',鸟:'发出声音得先张开嘴。',水:'找一只会流泪的眼睛。'
  };
  const images=new Map();
  function plaque(char) {
    if(!images.has(char)){
      const c=surface(188,206),r=rng(23+char.charCodeAt(0));
      c.fillStyle=linear(c,0,0,188,8,'#a06a31','#ddb676','#efd7a3','#e6bd7a','#d8a25c','#f3c883','#96602b');
      c.fillRect(0,0,188,206);
      for(let i=0;i<230;i++){
        const x=r()*188,y=r()*248-32;
        const d='M'+x+' '+y+'q'+(r()-.55)*8+' '+(r()*140)+' '+(r()-.6)*13+' '+(r()*230);
        stroke(c,d,r()>.5?'#88502033':'#ffe8a955',r()*1.45);
      }
      c.fillStyle=linear(c,0,0,0,206,'#ffeda488','#ffeda400','#9e4a1536');c.fillRect(0,0,188,206);
      c.strokeStyle='#7641159c';c.lineWidth=1.9;c.beginPath();c.roundRect(8,8,172,190,8);c.stroke();
      c.strokeStyle='#fff4b185';c.lineWidth=1.04;c.beginPath();c.roundRect(10.5,10.5,167,185,7);c.stroke();
      pigment(c,'wood',char.charCodeAt(0));
      const g=glyph(char,2);
      paint(c,g,87,91,132,'#ffdf9e');paint(c,g,87,88,132,'#3b2011');
      seal(c,132,150,39,39,char,'#a23019');
      images.set(char,c.canvas);
    }
    const image=images.get(char),c=surface(image.width,image.height);
    c.drawImage(image,0,0);c.canvas.setAttribute('aria-hidden','true');return c.canvas;
  }

  ZY.initLab=()=>{
    const {$,say,dialog,reduce}=ZY;
    const bench=$('#bench'),slots=[...document.querySelectorAll('.slot')],status=$('#labStatus');
    const pieces=$('#pieces'),workshop=$('#workshop'),success=$('#success');
    const miss='轻点或拖入两块木牌，拼成一个字';
    let parts=['',''],match=null,drag,animation=0,opened=false,hints=0;
    const unlocked=new Set();
    try{
      const saved=JSON.parse(localStorage.getItem('zy-gallery')||'[]');
      for(const ch of saved)if(recipes.some(r=>r.char===ch))unlocked.add(ch);
    }catch{}
    function progress() {
      $('#progress').textContent=unlocked.size+' / 10';
      $('#progressBars').innerHTML=recipes.map((_,i)=>'<b'+(i<unlocked.size?' class="lit"':'')+'></b>').join('');
      $('#atlas').setAttribute('aria-label','图鉴解锁进度 '+unlocked.size+' / 10，查看图鉴');
    }
    function render() {
      bench.classList.toggle('forged',!!match);
      bench.classList.remove('wrong');
      slots.forEach((el,i)=>{
        el.replaceChildren();
        if(parts[i]){
          el.append(plaque(parts[i]));
          el.setAttribute('aria-label',parts[i]+'，点按移出');
        }else{
          el.innerHTML='<span>'+(i?'贰':'壹')+'</span>';
          el.setAttribute('aria-label','第'+(i?'二':'一')+'个字槽');
        }
        el.disabled=!!match||!parts[i];el.classList.toggle('placed',!!parts[i]);
      });
      for(const el of pieces.children)el.classList.toggle('chosen',parts.includes(el.dataset.part));
      status.textContent=miss;
      workshop.hidden=!!match;
      success.hidden=!match;
    }
    function reset() {
      parts=['',''];match=null;
      cancelAnimationFrame(animation);
      $('#particles').width=0;
      success.replaceChildren();render();
    }
    function pick(ch,index=-1) {
      if(match)return;
      if(parts.every(Boolean)) {
        parts=['','']; // 答错后，点任意新牌也可重新开始
      }
      if(index<0||parts[index])index=parts.indexOf('');
      parts[index]=ch;
      if(parts.every(Boolean)){
        const [x,y]=parts;
        match=recipes.find(({a,b})=>(a===x&&b===y)||(a===y&&b===x));
      }
      render();
      if(match) {
        const first=!unlocked.has(match.char);
        unlocked.add(match.char);progress();
        try{localStorage.setItem('zy-gallery',JSON.stringify([...unlocked]))}catch{}
        result(match,first);sound('join');burst();
      } else if(parts.every(Boolean)){
        void bench.offsetWidth;
        bench.classList.add('wrong');
        status.textContent='换一块试试。'+hintText[parts[0]];
        sound('try');
      } else {
        sound('tile');status.textContent='再选一块木牌，与「'+ch+'」合字';
      }
    }
    function result(rec,first) {
      const {a,b,char,pinyin,story}=rec;
      const label=char==='泪'||char==='信'?'拟形':char==='看'?'小篆':'古文字';
      status.innerHTML='<span>合字成功</span><b>'+a+' ＋ '+b+' ＝ '+char+'</b>';
      success.innerHTML=`<canvas class="story-scene" aria-hidden="true"></canvas>
        <h3><em>${char}</em><small>${pinyin}</small></h3>
        <div class="pair"><figure><canvas width="270" height="270" role="img" aria-label="${char}的古文字"></canvas>
          <figcaption>${label}</figcaption></figure>
          <span aria-hidden="true">${icon('next')}</span>
          <figure><canvas width="270" height="270" role="img" aria-label="${rec.original}的楷书"></canvas><figcaption>楷书</figcaption></figure>
        </div>
        <div class="tale"><h4>字源故事</h4><p>${story}</p></div>
        <button id="again" class="action primary">${icon('combine')}${unlocked.size===10?'再拼一组':'继续拼字'}</button>`;
      ZY.vignette(success.querySelector('.story-scene'));
      success.querySelectorAll('figure canvas').forEach((canvas,i)=>exhibit(canvas.getContext('2d'),char,i?5:2,0,135,135,269));
      $('#again').onclick=()=>{reset();sound('press')};
      if(first&&unlocked.size===10)say('十字集齐，图鉴圆满！',2300);
    }
    function burst() {
      const el=$('#particles'),d=window.devicePixelRatio||1;
      const w=el.offsetWidth,h=el.offsetHeight;
      el.width=w*d;el.height=h*d;
      const c=el.getContext('2d');c.scale(d,d);
      const roll=rng(634),start=performance.now();
      const dots=Array.from({length:123},()=>({
        a:roll()*tau,r:29+roll()*149,sz:roll()*2.62+.39,op:.47+.53*roll(),dt:roll()*.32
      }));
      function step(now) {
        const t=(now-start)/1380;
        c.clearRect(0,0,w,h);
        if(t>1.45||reduce.matches)return;
        for(const p of dots) {
          const f=t-p.dt;
          if(f<0||f>1)continue;
          const distance=(1-(1-f)**2)*p.r;
          const x=w*.5+Math.sin(p.a)*distance,y=h*.42+Math.cos(p.a)*distance*.65+36*f*f;
          c.globalAlpha=p.op*(1-f);
          circle(c,x,y,p.sz*2.6,radial(c,x,y,p.sz*2.6,'#ffeab8','#e2994900'));
          circle(c,x,y,p.sz*.69,'#fff3ac');
        }
        animation=requestAnimationFrame(step);
      }
      animation=requestAnimationFrame(step);
    }
    function dropZone(x,y) {
      const r=bench.getBoundingClientRect();
      if(x<r.left||x>r.right||y<r.top||y>r.bottom)return -1;
      return x<r.x+r.width/2?0:1;
    }
    function cancelDrag() {
      if(!drag)return;
      drag.ghost?.remove();
      drag.el.classList.remove('lifting');
      slots.forEach(s=>s.classList.remove('over'));drag=null;
    }
    for(const ch of symbols){
      const el=document.createElement('button');
      el.className='tile';el.dataset.part=ch;el.setAttribute('aria-label',ch);
      el.title=ch;pieces.append(el);
      el.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||drag)return;
        el.setPointerCapture(e.pointerId);
        drag={el,x:e.clientX,y:e.clientY,id:e.pointerId,ghost:null};
      });
      el.addEventListener('pointermove',e=>{
        if(drag?.id!==e.pointerId)return;
        const x=e.clientX,y=e.clientY;
        if(!drag.ghost&&Math.hypot(x-drag.x,y-drag.y)<6)return;
        if(!drag.ghost){
          drag.ghost=plaque(ch);drag.ghost.id='dragTile';
          document.body.append(drag.ghost);el.classList.add('lifting');
        }
        drag.ghost.style.transform='translate('+(x-39)+'px,'+(y-58)+'px) rotate(-5deg)';
        const over=dropZone(x,y);
        slots.forEach((s,i)=>s.classList.toggle('over',over>=0&&(parts.filter(Boolean).length===1?!parts[i]:over===i)));
      });
      el.addEventListener('pointerup',e=>{
        if(drag?.id!==e.pointerId)return;
        const target=dropZone(e.clientX,e.clientY),moving=!!drag.ghost;
        cancelDrag();
        if(!moving||target>=0)pick(ch,target);
      });
      el.onpointercancel=el.onlostpointercapture=cancelDrag;
      // detail=0 covers keyboard, assistive technology and programmatic activation.
      el.onclick=e=>{if(e.detail===0)pick(ch)};
      el.oncontextmenu=e=>e.preventDefault();
    }
    function enter() {
      if(!opened){
        for(const el of pieces.children)el.append(plaque(el.dataset.part));
        opened=true;
      }
    }
    for(const [i,el] of slots.entries())el.onclick=()=>{
      if(!match){parts[i]='';render();sound('tile')}
    };
    $('#empty').onclick=()=>{reset();sound('press')};
    $('#hint').onclick=()=>{
      if(parts.every(Boolean))reset();
      const current=parts.find(Boolean);
      const candidates=recipes.filter(rec=>!current||rec.a===current||rec.b===current);
      const fresh=candidates.filter(rec=>!unlocked.has(rec.char));
      const list=fresh.length?fresh:candidates;
      const rec=list[(hints++)%list.length];
      status.textContent='试试把「'+rec.a+'」和「'+rec.b+'」放在一起。';
      sound('tile');
    };
    $('#atlas').onclick=()=>{
      const html=recipes.map((r,i)=>{
        const done=unlocked.has(r.char);
        return '<button data-id="'+i+'" aria-label="'+(done?'重温'+r.char+'的故事':r.a+'加'+r.b+'，未解锁')+'"><span>'+r.a+' ＋ '+r.b+'</span><b>'+(done?r.char:icon('lock'))+'</b></button>';
      }).join('');
      dialog('合字图鉴','gallery','<div class="records">'+html+'</div><p id="revisit">已解锁 '+unlocked.size+' / 10　轻点图鉴查看故事或提示</p>');
      document.querySelectorAll('.records button').forEach(el=>el.onclick=()=>{
        const rec=recipes[+el.dataset.id];
        document.querySelectorAll('.records button').forEach(b=>b.classList.toggle('picked',b===el));
        $('#revisit').textContent=unlocked.has(rec.char)?rec.story:'可以试一试「'+rec.a+'」和「'+rec.b+'」。'+hintText[rec.a];
      });
    };
    progress();render();
    ZY.lab={enter,leave(){cancelDrag()},get result(){return match?.char}};
  };
})();
