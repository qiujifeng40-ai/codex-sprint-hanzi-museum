(() => {
  const {surface,song,rng,linear,radial,stroke,fill,cloud,flecks,fibers,pigment,mountain,birds,circle,pine,tower,seal,paint,glyph,exhibit,icon}=ZY;
  function hills(c,x,y,w,h,mode="label") {
    c.save();c.translate(x,y);c.scale(w/350,h/110);
    const r=rng(707);
    mountain(c,[[53,109],[114,104],[160,99],[195,83],[203,86],[244,61],[272,77],[311,48],[322,55],[330,59],[355,45]],119,18,['#92816079','#89765038','#95815511'],null,0,.85);
    mountain(c,[[151,116],[215,100],[253,78],[265,81],[293,69],[306,74],[321,65],[351,55]],113,39,['#696e537f','#7664475c','#89614124'],'#bb9a686e',.44,.89);
    c.fillStyle=linear(c,0,77,0,105,'#f3dfb200','#f6e5c191','#d6bb841c');c.fillRect(183,75,168,35);
    mountain(c,[[201,112],[246,100],[266,92],[289,94],[306,85],[331,79],[348,64],[359,66]],117,71,['#555f48ba','#51584077','#a5987687'],'#c5a26a',.91,.61);
    if(mode!=="reverse")tower(c,309,85,20,'#494931','#ffdda7');
    for(let i=0;i<13;i++)pine(c,316+r()*31,81+r()*10,6+r()*16,r,'#424833a8','#edce9891');
    if(mode==="label"){
      birds(c,219,56,.58,'#625330c2');
      circle(c,275,59,9.25,linear(c,0,52,0,67,'#b44427','#cc6536ae'));
    }
    c.restore();
  }
  function vignette(canvas) {
    const c=canvas.getContext('2d');
    canvas.width=840;canvas.height=264;c.scale(2.4,2.4);
    hills(c,0,0,350,110);
    fibers(c,252,1150,0,0,350,110);
    flecks(c,7031,180,0,0,350,110,.79,['#fdf5d2','#ab6b24','#f1bf53']);
  }
  Object.assign(ZY,{vignette,hills});

  const cinnabar='#a92f1c',dark='#37271e';
  function label(c,txt,x,y,size,color=dark,weight=400,align='center') {
    c.save();
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+song;
    c.fillText(txt,x,y);
    c.restore();
  }
  function rule(c,y,space,w,color) {
    for(const side of [-1,1]){
      c.save();c.translate(450,y);c.scale(side,1);c.translate(space,0);
      stroke(c,'M18 0H'+(w-space)+' M51 5H'+(w-space-26)+' M0 0L9 -7L18 0L9 7Z',color,1.9);
      fill(c,'M5 0L9 -3L13 0L9 3Z',color);
      c.restore();
    }
  }
  function frame(c,w,h,border=28) {
    c.save();c.strokeStyle='#935e2b';c.lineWidth=2.6;c.strokeRect(border,border,w-2*border,h-2*border);
    c.lineWidth=1.2;c.strokeRect(border+8,border+8,w-2*border-16,h-2*border-16);
    const d='M0 63H21V20H53V32H39V8H8V39H32V53H20M0 0H63V21H55M8 70V55';
    for(const x of [border,w-border])for(const y of [border,h-border]){
      c.save();c.translate(x,y);c.scale(x===border?1:-1,y===border?1:-1);
      stroke(c,d,cinnabar,2.8);c.restore();
    }
    c.restore();
  }
  function wrap(c,txt,size,width) {
    c.font=size+'px '+song;
    const lines=[];let row='';
    for(const ch of txt){
      if(c.measureText(row+ch).width>width&&!('，。！？、：；」）》'.includes(ch))){
        if('「（《'.includes(row.at(-1))){lines.push(row.slice(0,-1));row=row.slice(-1)}
        else {lines.push(row);row=''}
      }
      row+=ch;
    }
    return lines.concat(row);
  }
  function poster(char,index) {
    const info=ZY.entries[char],age=ZY.ages[index],c=surface(900,1440);
    c.fillStyle=linear(c,0,0,870,1450,'#ebd3a0','#fcf2d8','#f1e1bf','#faf0d7','#ead3a5');
    c.fillRect(0,0,900,1440);
    fibers(c,296,9500,0,0,900,1440,'#81512624');
    flecks(c,300,2100,30,30,840,1380,2.05);
    c.save();c.beginPath();c.rect(37,38,826,1364);c.clip();
    c.globalAlpha=.84;
    // 在主图下方铺两片水墨山峦，中间用半透明纸色收边。
    hills(c,25,173,830,535,'front');
    c.save();c.scale(-1,1);c.globalAlpha=.61;hills(c,-883,220,855,487,'reverse');c.restore();
    c.globalAlpha=1;c.fillStyle=linear(c,0,654,0,784,'#f4e7c900','#f4e7c9','#f4e7c9','#f4e7c900');c.fillRect(30,650,840,136);
    circle(c,761,391,32,linear(c,0,354,0,438,'#b23a1c','#d2773a61'));
    birds(c,727,454,1.48,'#5b3423bc');
    c.restore();
    cloud(c,540,257,2.76,'#ab763075',false,.78);cloud(c,340,493,2.8,'#ab763075',true,.7);
    pigment(c,'paper',118);
    frame(c,900,1440);
    rule(c,101,169,344,cinnabar);
    label(c,'字 源 博 物 馆',450,98,47,cinnabar,700);
    label(c,'汉 字 千 年 演 变   ·   典 藏 卡',450,158,24,'#745031',600);
    c.save();c.beginPath();c.roundRect(87,209,66,245,31);c.fillStyle=cinnabar;c.fill();c.strokeStyle='#f6d499';c.lineWidth=2;
    c.beginPath();c.roundRect(93,215,54,233,26);c.stroke();
    const name=age.era+age.script;
    [...name].forEach((ch,i)=>label(c,ch,120,330+(i-(name.length-1)/2)*35,29,'#fff0bd',700));
    c.restore();
    c.save();c.shadowColor='#542a1566';c.shadowBlur=25;c.shadowOffsetY=14;
    circle(c,451,454,262,'#b08447');c.restore();
    exhibit(c,char,index,0,450,450,566);
    // 图腾本身是当前展品时，小圆版改为对读甲骨形。
    circle(c,736,605,92,'#f6eacd');circle(c,736,605,92,'#94531c',2.2);circle(c,736,605,85,'#a0592f',1);
    paint(c,glyph(char,index?0:1),736,605,129,dark,cinnabar);
    c.fillStyle='#973020';c.beginPath();c.roundRect(675,684,122,38,5);c.fill();
    label(c,index?'象形原意':'甲骨对照',736,702,23,'#fff1c7',600);
    label(c,'千 年 演 变',450,795,29,cinnabar,700);rule(c,797,104,367,'#ab7347');
    for(let s=0;s<6;s++){
      const x=134+s*126.4;
      if(s===index){
        c.fillStyle='#aa382218';c.beginPath();c.roundRect(x-55,833,110,151,9);c.fill();
        c.strokeStyle='#ab4829';c.lineWidth=1.7;c.stroke();
      }
      paint(c,glyph(char,s),x,889,78,s===index?cinnabar:dark,cinnabar);
      label(c,s?ZY.ages[s].script:'图腾',x,955,23,s===index?cinnabar:dark,s===index?700:400);
      if(s<5){circle(c,x+63,889,3,'#a86939')}
    }
    c.fillStyle='#90672d91';c.fillRect(83,1014,733,1.2);
    label(c,char,120,1078,74,dark,700);
    label(c,info.pinyin,182,1082,39,cinnabar,500,'left');
    label(c,info.method+'   ·   '+info.radical+'部',805,1084,29,'#714326',600,'right');
    const font=30,lines=wrap(c,info.story,font,709);
    lines.forEach((line,i)=>label(c,line,87,1158+i*48,font,dark,400,'left'));
    rule(c,1353,79,343,'#b89054');
    seal(c,390,1318,122,73,'字源博物馆藏');
    return c.canvas;
  }
  function preview(char,index) {
    const data=poster(char,index).toDataURL('image/png');
    const img=new Image();img.id='poster';img.alt=char+' · '+ZY.ages[index].script+'字源典藏卡';
    img.src=data;img.width=900;img.height=1440;
    const a=document.createElement('a');a.id='saveCard';a.className='primary action';
    a.innerHTML=icon('save')+'保存高清典藏卡 PNG';
    a.href=data;a.download='字源博物馆-'+char+'-'+ZY.ages[index].script+'.png';
    const frag=document.createDocumentFragment();frag.append(img,a);
    ZY.dialog('字源典藏卡','card-modal',frag);
    ZY.sound('press');
  }
  function story(char,index) {
    const entry=ZY.entries[char],age=ZY.ages[index];
    const notes=[
      '图腾是根据字义绘制的图像，帮助你联想实物。它不代表已出土的史前文字。',
      '这个节点以晚商甲骨上的刻辞为参照。同一个字在不同甲骨上，方向和笔数也会不同。',
      ['火','森'].includes(char)?'这个阶段根据古文字部件拟形，不对应某件西周铜器上的独立字例。':'金文是铸、刻在青铜器上的文字。本展以西周铭文为观察点。',
      '秦统一后推行小篆，这里参照传世篆形梳理圆转的笔画。',
      '隶变是一个漫长的过程。本展用汉隶的横向笔势来展示这种变化。',
      '公元 600 年仍属隋代，唐始于 618 年。本轴在隋唐之际取样，以唐楷为书写范式。'
    ];
    ZY.dialog('字源故事','story-modal',`<article class="story paper">
      <div class="story-head"><canvas width="192" height="192"></canvas><div>
      <h3>${char}${entry.original===char?'':' · '+entry.original} <small>${entry.pinyin}</small></h3>
      <span>${entry.method}　${entry.radical}部　${entry.category==='器物'?'器物与草木':entry.category}</span></div></div>
      <p>${entry.story}</p>
      <h4>${age.era} · ${age.script}　<small>${age.medium}</small></h4><p>${entry.notes[index]}</p>
      <aside>${notes[index]}<br>各期字形均为教学摹绘，年代为观察节点。</aside>
      <footer>形义参考　香港中文大学《汉语多功能字库》</footer>
    </article>`);
    const c=ZY.$('.story canvas').getContext('2d');exhibit(c,char,index,0,96,96,192);
  }
  Object.assign(ZY,{story,preview,poster,frame});
})();
