(() => {
  let context,output,noise;
  let enabled=true;
  try{enabled=localStorage.getItem('zy-sound')!=='off'}catch{}
  function unlock() {
    if(!enabled||!window.AudioContext)return;
    if(!context) {
      context=new AudioContext();
      output=context.createGain();
      output.gain.value=.48;
      output.connect(context.destination);
      noise=context.createBuffer(1,Math.floor(context.sampleRate*.26),context.sampleRate);
      const ch=noise.getChannelData(0);
      for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
  }
  function voice(hz,duration,amplitude,delay=0,endHz=hz,attack=.004) {
    const t=context.currentTime+delay;
    const g=context.createGain(),osc=context.createOscillator();
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(endHz,t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amplitude,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(g);g.connect(output);osc.start(t);osc.stop(t+duration+.01);
  }
  function scrape(hz,amp,time,q=2,delay=0) {
    const t=context.currentTime+delay;
    const g=context.createGain(),b=context.createBiquadFilter(),n=context.createBufferSource();
    n.buffer=noise;b.type='bandpass';b.frequency.value=hz;b.Q.value=q;
    g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+time);
    n.connect(b);b.connect(g);g.connect(output);n.start(t);n.stop(t+time);
  }
  function chime(f,t=0,a=.14){
    voice(f,1.82,a,t);voice(f*2.03,1.03,a*.56,t);voice(f*3.78,.53,a*.19,t);
    voice(f*1.004,1.41,a*.43,t+.007);
  }
  function play(n){
    if(!enabled||!context||context.state==='closed')return;
    switch(n){
      case 0: voice(196,.5,.18,0,124);scrape(970,.18,.22);break;
      case 1: scrape(3800,.64,.1,3);voice(1720,.12,.09);scrape(2700,.39,.063,2,.065);voice(2230,.07,.057,.06);break;
      case 2: chime(659.25);break;
      case 3: scrape(1270,.81,.16);voice(880,.29,.139);voice(2819,.25,.043);voice(440,.125,.09);break;
      case 4: voice(765,.17,.25,0,614);voice(1220,.12,.09);scrape(1050,.28,.046);voice(531,.25,.13,.09,516);break;
      case 5: voice(765,.33,.19,0,284,.03);voice(365,.26,.12,.035,270,.04);scrape(535,.17,.25,.7);break;
      case 'join': chime(523.25,0,.116);chime(659.25,.08,.1);chime(784,.16,.1);chime(1046.5,.24,.066);break;
      case 'press': voice(293.66,.23,.11,0,261.6);scrape(560,.12,.093);break;
      case 'tile': voice(599,.12,.12,0,493);scrape(1243,.15,.055);break;
      case 'try':voice(440,.23,.1);voice(392,.23,.08,.085);break;
    }
  }
  const button=document.querySelector('#sound');
  function sync() {
    const label=enabled?'关闭声音':'开启声音';
    button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',enabled);
    button.innerHTML=ZY.icon(enabled?'sound':'mute');
    if(output){
      output.gain.cancelScheduledValues(context.currentTime);
      output.gain.setTargetAtTime(enabled?.48:0,context.currentTime,.006);
    }
  }
  sync();
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  button.onclick=()=>{
    enabled=!enabled;unlock();sync();play(2);
    try{localStorage.setItem('zy-sound',enabled?'on':'off')}catch{}
  };
  ZY.sound=play;
})();
