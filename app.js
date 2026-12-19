(() => {
  'use strict';
  const {entries,ages,groups,clamp,icon,scene,vignette,sound,exhibit}=ZY;
  const $=selector=>document.querySelector(selector);
  const museum=$('#museum'), canvas=$('#exhibit'),slider=$('#timeSlider');
  const nav=[...document.querySelectorAll('#navigation button')],strips=$('#letters');
  const order='日月山马鱼鸟龟水火雨人目木车舟明休好家森';
  const state={view:'evolution',char:'马',group:'全部',phase:2,stage:2,copy:2,hint:0};
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const popup=$('#popup'),body=$('#dialogBody');
  let timeout,paintFrame,playing=false,paused=false,animation,compareFrame,lastStage=2;
  function say(text,duration=1800) {
    const toast=$('#toast');toast.textContent=text;toast.hidden=false;
    clearTimeout(timeout);timeout=setTimeout(()=>toast.hidden=true,duration);
  }
  function dialog(title,type,content) {
    pause();
    $('#dialogTitle').textContent=title;
    popup.className=type;body.replaceChildren();
    if(typeof content==='string')body.innerHTML=content;
    else body.append(content);
    if(!popup.open)popup.showModal();
    body.scrollTop=0;
  }
  $('#close').onclick=()=>popup.close();
  popup.onclick=e=>{if(e.target===popup)popup.close()};
  popup.onclose=()=>body.replaceChildren();
  function draw(){
    if(state.view!=='evolution')return;
    const bounds=canvas.getBoundingClientRect(),px=window.devicePixelRatio||1;
    const size=Math.round(Math.min(bounds.width,bounds.height)*px);
    if(!(size>0))return;
    if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    c.clearRect(0,0,size,size);
    exhibit(c,state.char,state.phase,state.hint,size/2,size/2,size);
  }
  function paintSoon(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;draw()});
  }
  function syncLabel() {
    const entry=entries[state.char],age=ages[state.stage];
    $('#eraTitle').textContent=age.era+' · '+age.script;
    $('#eraDate').textContent=age.date;
    $('#charName').textContent=state.char;$('#pinyin').textContent=entry.pinyin;
    $('#method').textContent=entry.method;$('#radical').textContent=entry.radical+'部';
    $('#note').textContent=entry.notes[state.stage];
    $('#label').setAttribute('aria-label','查看「'+state.char+'」字源故事');
    const label=state.char+'，'+age.era+age.script+'，'+age.date;
    canvas.setAttribute('aria-label',label+'，点击象形对照');
    canvas.dataset.character=state.char;canvas.dataset.material=age.id;
    slider.setAttribute('aria-valuetext',label);
    $('#evolution').className='view era-'+age.id;
    museum.className='era-'+age.id;
    for(const el of $('#stops').children)el.className=+el.dataset.index===state.stage?'here':+el.dataset.index<state.stage?'past':'';
    $('#compare').lastChild.textContent=state.stage===0?'甲骨对照':'象形对照';
  }
  function updatePhase(number,audible=true) {
    const p=clamp(number,0,5);
    state.phase=p;state.stage=Math.round(p);
    slider.value=String(p);
    $('#timeline').style.setProperty('--at',p*20+'%');
    if(lastStage!==state.stage){
      if(audible)sound(state.stage);
      lastStage=state.stage;syncLabel();
    }
    paintSoon();
  }
  function compare(to) {
    window.cancelAnimationFrame(compareFrame);
    const from=state.hint,start=performance.now();
    $('#compare').setAttribute('aria-pressed',to===1);
    canvas.setAttribute('aria-pressed',to===1);
    function step(now){
      const t=reduce.matches?1:clamp((now-start)/360);
      state.hint=from+(to-from)*t*t*(3-2*t);paintSoon();
      if(t<1)compareFrame=requestAnimationFrame(step);
    }
    step(start);
  }
  $('#compare').onclick=canvas.onclick=()=>{
    pause(playing);compare($('#compare').getAttribute('aria-pressed')==='true'?0:1);
  };
  canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();canvas.click()}};
  function pause(resume=false) {
    cancelAnimationFrame(animation);
    playing=false;paused=resume;
    $('#play').innerHTML=icon('play')+'<span>'+(paused?'继续演绎':'自动演绎')+'</span>';
    $('#play').setAttribute('aria-pressed','false');
  }
  let elapsed=0;
  $('#play').onclick=()=>{
    if(playing){pause(true);return}
    $('#play').innerHTML=icon('pause')+'<span>暂停演绎</span>';
    $('#play').setAttribute('aria-pressed','true');
    compare(0);playing=true;
    if(!paused)elapsed=0;
    const start=performance.now()-elapsed,span=2130;
    const tick=now=>{
      elapsed=Math.max(now-start,0);
      const i=Math.floor(elapsed/span),local=elapsed%span;
      const ratio=reduce.matches?+(local>1150):clamp((local-483)/1525);
      updatePhase(i+ratio*ratio*(3-2*ratio));
      if(elapsed<span*5)animation=requestAnimationFrame(tick);
      else pause();
    };
    tick(performance.now());
  };
  $('#graduations').innerHTML='<i></i>'.repeat(51);
  $('#stops').innerHTML=ages.map(({era},i)=>'<span data-index="'+i+'" style="left:'+i*20+'%">'+era+'</span>').join('');
  let dragId=null;
  function scrub(event) {
    const rect=slider.getBoundingClientRect();
    const p=clamp((event.clientX-rect.left-20)/(rect.width-40)*5,0,5);
    const snap=event.clientY-rect.top>=32&&event.type==='pointerdown';
    updatePhase(snap||Math.abs(Math.round(p)-p)<.052?Math.round(p):p);
  }
  slider.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();slider.focus({preventScroll:true});pause();dragId=e.pointerId;
    slider.setPointerCapture(dragId);scrub(e);
  };
  slider.onpointermove=e=>{if(e.pointerId===dragId)scrub(e)};
  slider.onlostpointercapture=slider.onpointercancel=()=>{dragId=null};
  slider.oninput=()=>{if(dragId===null){pause();updatePhase(+slider.value)}};
  slider.onkeydown=e=>{
    const next={ArrowLeft:Math.ceil(state.phase)-1,ArrowRight:Math.floor(state.phase)+1,
      ArrowUp:Math.floor(state.phase)+1,ArrowDown:Math.ceil(state.phase)-1,Home:0,End:5}[e.key];
    if(next!==undefined){e.preventDefault();pause();updatePhase(next)}
  };
  function choose(char) {
    pause();state.char=char;
    for(const el of strips.children)el.setAttribute('aria-pressed',el.textContent===char);
    const active=strips.querySelector('[aria-pressed="true"]');
    if(active){
      const a=active.getBoundingClientRect(),b=strips.getBoundingClientRect();
      if(a.left<b.left-.5||a.right>b.right+.5)strips.scrollBy({left:a.left-b.left-(b.width-a.width)/2,behavior:reduce.matches?'instant':'smooth'});
    }
    syncLabel();paintSoon();
    if(state.view==='trace')ZY.trace?.select();
  }
  function filter(group,prefer) {
    state.group=group;
    for(const el of $('#filters').children)el.setAttribute('aria-pressed',el.textContent===group);
    const chars=groups[group]||order;
    strips.innerHTML=[...chars].map(char=>'<button aria-pressed="false">'+char+'</button>').join('');
    strips.scrollLeft=0;
    choose(prefer||(chars.includes(state.char)?state.char:chars[0]));
  }
  $('#filters').innerHTML=['全部',...Object.keys(groups)].map(g=>'<button>'+g+'</button>').join('');
  $('#filters').onclick=e=>{if(e.target.tagName==='BUTTON')filter(e.target.textContent)};
  strips.onclick=e=>{if(e.target.tagName==='BUTTON')choose(e.target.textContent)};
  strips.onwheel=e=>{
    if(strips.scrollWidth>strips.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){
      e.preventDefault();strips.scrollLeft+=e.deltaY;
    }
  };
  $('#showAll').onclick=()=>{
    const rows=Object.entries(groups).map(([group,chars])=>'<section class="shelf"><h3>'+(group==='器物'?'器物与草木':group)+'</h3><div>'+[...chars].map(ch=>'<button aria-pressed="'+(ch===state.char)+'">'+ch+'</button>').join('')+'</div></section>');
    dialog('馆藏字库','library',rows.join(''));
    body.querySelectorAll('button').forEach(el=>el.onclick=()=>{filter('全部',el.textContent);popup.close()});
  };
  function switchView(view) {
    if(state.view===view)return;
    pause();$('#toast').hidden=true;
    if(state.view==='trace'){ZY.trace?.end();updatePhase(state.copy,false)}
    if(state.view==='lab')ZY.lab?.leave();
    state.view=view;museum.dataset.view=view;
    $('#collection').hidden=view==='lab';
    nav.forEach(button=>{
      const active=button.dataset.target===view;
      $('#'+button.dataset.target).hidden=!active;
      if(active)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
    if(view==='lab')ZY.lab?.enter();
    if(view==='trace'){
      state.copy=Math.max(1,state.stage);ZY.trace?.select();
    }
    if(view==='evolution')paintSoon();
  }
  nav.forEach(button=>button.onclick=()=>switchView(button.dataset.target));
  $('#label').onclick=()=>ZY.story(state.char,state.stage);
  $('#cardShortcut').onclick=$('#traceCard').onclick=()=>ZY.preview(state.char,state.view==='trace'?state.copy:state.stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause(true)});
  Object.assign(ZY,{$,state,dialog,choose,filter,say,switchView,reduce});
  ZY.initLab?.();ZY.initTrace?.();
  vignette($('#vignette'));
  filter('全部','马');
  let before='';
  function resize() {
    const w=museum.clientWidth,h=museum.clientHeight;
    const key=[w,h,window.innerWidth,window.innerHeight,window.devicePixelRatio].join('-');
    if(key===before)return;
    before=key;
    scene($('#scenery'));scene($('#hall'),true);paintSoon();
    if(state.view==='trace')ZY.trace?.resize();
  }
  new ResizeObserver(resize).observe(museum);
  window.addEventListener('resize',resize);
  new ResizeObserver(paintSoon).observe($('#showcase'));
  ZY.grain();resize();draw();
  requestAnimationFrame(()=>ZY.warmup());
})();
