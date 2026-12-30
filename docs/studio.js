'use strict';
(() => {
  const $ = byId, studio = $('studio'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const state = (source=0) => ({source,layers:[], active:-1, bg:''});
  const buffer = new Map(), history = [], future = [];
  let model = state(), tab, drag, lastControl, status = '', fromBlank = false;
  const currentLayer = () => model.layers[model.active];
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const snapshot = () => JSON.stringify(model);
  function remember(key) {
    if (key && lastControl === key) return;
    history.push(snapshot());
    if (history.length > 60) history.shift();
    lastControl = key;
    future.length = 0;
  }
  function step(from,to) {
    if (!from.length) return;
    to.push(snapshot());
    model = JSON.parse(from.pop());
    lastControl = null;
    update(currentLayer()?.text != null ? 'text' : model.layers.length ? 'arrange' : 'role');
  }
  function message(s) {
    if (status !== s) $('hint').textContent = status = s;
  }
  function getImage(src) {
    if (!buffer.has(src)) {
      const img = new Image();
      img.onload = img.onerror = () => paint();
      buffer.set(src,img);
      img.src = src;
    }
    return buffer.get(src);
  }
  function textLayer(text, y, size) {
    return {text,x:256,y,size,angle:0,fill:'#ffdf79',stroke:'#352350',font:'round',type:'rim'};
  }
  function picture(src,name,x,y,size,kind) {
    return {src,name,x,y,size,kind,angle:0,flip:false};
  }
  function layoutText(layer) {
    const font = {round:'"Yuanti SC","YouYuan","PingFang SC",sans-serif',block:'"Microsoft YaHei","PingFang SC",sans-serif',song:'"Songti SC",SimSun,serif'}[layer.font];
    let size = layer.size, lines, w, h;
    do {
      ctx.font = '900 ' + size + 'px ' + font;
      lines = [];
      for (const part of layer.text.split('\n')) {
        let line = '';
        for (const char of part) {
          if (line && ctx.measureText(line+char).width > 456) {
            lines.push(line); line = '';
          }
          line += char;
        }
        lines.push(line);
      }
      h = lines.length * size * 1.15;
      if (h <= 450 || size <= 5) break;
      size--;
    } while (true);
    w = Math.max(...lines.map(line=>ctx.measureText(line).width),20);
    return {lines,size,w,h};
  }
  function fitWords(layer) {
    if (!layer?.text) return;
    const {w,h} = layoutText(layer);
    const a = layer.angle*Math.PI/180;
    const dx = Math.min(256,Math.abs(w*Math.cos(a)/2)+Math.abs(h*Math.sin(a)/2)+18);
    const dy = Math.min(256,Math.abs(h*Math.cos(a)/2)+Math.abs(w*Math.sin(a)/2)+10);
    layer.x = clamp(layer.x,dx,512-dx);
    layer.y = clamp(layer.y,dy,Math.max(dy,512-dy-(layer.type==='bubble'?18:0)));
  }
  function lettering(layer) {
    const {lines,size,w,h} = layoutText(layer);
    const rim = Math.max(2,size*.14);
    if (layer.type === 'bubble') {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = layer.stroke; ctx.lineWidth = 5;
      ctx.beginPath();
      const x = w/2+13, y = h/2+7, r = Math.min(15, y);
      ctx.moveTo(-x+r,-y); ctx.arcTo(x,-y,x,y,r);ctx.arcTo(x,y,-x,y,r);
      ctx.lineTo(-x*.14,y);ctx.lineTo(-x*.35,y+16);ctx.lineTo(-x*.32,y);
      ctx.arcTo(-x,y,-x,-y,r);ctx.arcTo(-x,-y,x,-y,r);ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.lineJoin='round'; ctx.textAlign='center';ctx.textBaseline='alphabetic';
    lines.forEach((line,j) => {
      const m = ctx.measureText(line);
      const y = (j + .5)*size*1.15 - h/2 + (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
      if (layer.type !== 'plain') {
        ctx.strokeStyle='#fff';ctx.lineWidth=rim+size*.115;ctx.strokeText(line,0,y);
        ctx.strokeStyle=layer.stroke;ctx.lineWidth=rim;ctx.strokeText(line,0,y);
      }
      ctx.fillStyle=layer.fill;ctx.fillText(line,0,y);
    });
    return [w+24,h+10];
  }
  const boxes = new WeakMap();
  function paint() {
    ctx.clearRect(0,0,512,512);
    if (model.bg) { ctx.fillStyle=model.bg;ctx.fillRect(0,0,512,512); }
    let waiting=false, failed=false, content=false;
    for (const l of model.layers) {
      ctx.save();
      ctx.translate(l.x,l.y);ctx.rotate(l.angle*Math.PI/180);
      if (l.src) {
        const img=getImage(l.src);
        if (!img.complete) waiting=true;
        else if (!img.naturalWidth) failed=true;
        else {
          const k=l.size/Math.max(img.naturalWidth,img.naturalHeight);
          const w=img.naturalWidth*k,h=img.naturalHeight*k;
          if (l.flip) ctx.scale(-1,1);
          ctx.imageSmoothingQuality='high'; ctx.drawImage(img,-w/2,-h/2,w,h);
          boxes.set(l,[w,h]); content=true;
        }
      } else if (l.text.trim()) {
        boxes.set(l,lettering(l)); content=true;
      } else boxes.delete(l);
      ctx.restore();
    }
    $('finish').disabled = waiting || failed || !content;
    message(failed ? '素材未能加载，点这里重试' : waiting ? '素材加载中…' : !content ? '点角色加入画布，可以同时添加多位。' : '拖动图层摆位置。选中图层后可调大小和角度。');
  }
  $('hint').onclick = () => {
    for (const [src,img] of buffer) if (img.complete && !img.naturalWidth) buffer.delete(src);
    paint();
  };
  function choose(mode) {
    tab = mode;
    if (tab === 'text' && currentLayer()?.text == null) {
      const i = model.layers.map(l=>l.text!=null).lastIndexOf(true);
      if (i >= 0) model.active=i;
    }
    for (const b of $('modes').children) {
      const key = b.dataset.mode;
      b.setAttribute('aria-pressed',String(mode===key));
      $(key+'Pane').hidden = mode!==key;
    }
  }
  function update(mode=tab) {
    choose(mode);
    $('studioTitle').textContent = model.source ? stickers[model.source-1].title : '表情制作台';
    const l=currentLayer(), isText=l?.text!=null;
    $('layers').replaceChildren(...model.layers.map((v,i)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.setAttribute('aria-pressed',String(i===model.active));
      btn.textContent = v.name || (v.text.trim() ? v.text.slice(0,9) : '台词');
      btn.title=v.name||v.text;
      btn.onclick=()=>{model.active=i;lastControl=null;update(v.src?'arrange':'text')};
      return btn;
    }));
    for (const b of $('layerActions').children) b.disabled = !l || (b.id==='mirror' && isText);
    $('geometry').hidden = !l;
    $('undo').disabled = !history.length; $('redo').disabled = !future.length;
    $('bg').value=model.bg;
    const value=isText?l.text:'';
    if ($('words').value !== value) $('words').value=value;
    for (const btn of $('colors').children) btn.disabled=!isText;
    for (const key of ['font','type','fill','stroke']) {
      if (isText) $(key).value=l[key];
      $(key).disabled=!isText;
    }
    $('noText').disabled=!isText;
    if (l) {
      $('size').max=isText?155:780;
      $('size').min=isText?12:24;
      for (const key of ['size','angle']) {
        $(key).value=l[key];$(key+'Val').value=l[key]+(key==='angle'?'°':'');
      }
    }
    paint();
  }
  for(const b of $('modes').children) b.onclick=()=>{lastControl=null;update(b.dataset.mode)};
  function insert(l,mode) {
    model.layers.push(l);model.active=model.layers.length-1;
    update(mode);
  }
  $('addText').onclick=()=>{
    remember();
    const n=model.layers.filter(l=>l.text!=null).length;
    insert(textLayer('',n ? 70+(n-1)%4*85:448,64),'text');
    $('words').focus();
  };
  for (const key of ['words','fill','stroke','type','font','size','angle','bg']) {
    const el=$(key);
    el.oninput=()=>{
      remember(key);
      if(key==='bg') model.bg=el.value;
      else if(key==='words'){
        if(currentLayer()?.text==null){
          model.layers.push(textLayer('',448,64));model.active=model.layers.length-1;
        }
        currentLayer().text=el.value;
        // Preserve the input element and its selection while a Chinese IME is composing.
        if ($('layers').children.length===model.layers.length) $('layers').children[model.active].textContent=el.value.trim().slice(0,9)||'台词';
        else update();
      } else {
        const numeric=key==='size'||key==='angle';
        currentLayer()[key]=numeric?Number(el.value):el.value;
        if(numeric) $(key+'Val').value=el.value+(key==='angle'?'°':'');
      }
      if (key!=='bg') fitWords(currentLayer());
      $('undo').disabled=false;$('redo').disabled=true;paint();
    };
    el.onblur=()=>{lastControl=null};
    if (key !== 'words') el.onchange=()=>{lastControl=null};
  }
  for(const [color,border,name] of [['#ffdf79','#352350','蜂蜜黄'],['#ffffff','#152f68','纯白'],['#ffbfd9','#5b1948','樱粉'],['#96efff','#153769','湖蓝'],['#b2f6ce','#16443e','薄荷绿'],['#252038','#ffffff','墨黑']]){
    const btn=document.createElement('button');
    btn.style.background=color;btn.style.borderColor=border;btn.title=name;btn.setAttribute('aria-label',name);
    btn.onclick=()=>{if(currentLayer()?.text!=null){remember();Object.assign(currentLayer(),{fill:color,stroke:border});update()}};
    $('colors').append(btn);
  }
  for(const id of ['mirror','front','back','duplicate','remove','center','noText']){
    $(id).onclick=()=>{
      const l=currentLayer();if(!l)return;
      remember();
      if(id==='center'){ l.x=256;l.y=256; }
      if(id==='mirror') l.flip=!l.flip;
      if(id==='duplicate')return insert({...l,x:clamp(l.x+25,10,480),y:clamp(l.y+22,10,480)},tab);
      if(['front','back','remove','noText'].includes(id)){
        model.layers.splice(model.active,1);
        if(id==='front'){model.layers.push(l);model.active=model.layers.length-1}
        else if(id==='back'){model.layers.unshift(l);model.active=0}
        else model.active=Math.min(model.active,model.layers.length-1);
      }
      update(!currentLayer()?'role':tab==='text'&&currentLayer().src?'arrange':tab);
    };
  }
  $('blank').onclick=()=>{remember();model=state(model.source);update('role')};
  $('restore').onclick=()=>{remember();loadTemplate(stickers[model.source-1])};
  $('undo').onclick=()=>step(history,future); $('redo').onclick=()=>step(future,history);
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*512/r.width,(e.clientY-r.top)*512/r.height];
  }
  canvas.onpointerdown=e=>{
    if (drag || e.button!==0) return;
    const [x,y]=point(e);
    const order=model.layers.map((_,i)=>i).reverse();
    const hits=order.filter(i=>{
      const l=model.layers[i], [w,h]=boxes.get(l)||[0,0],a=l.angle*Math.PI/180;
      const u=x-l.x,v=y-l.y;
      return Math.abs(u*Math.cos(a)+v*Math.sin(a))<w/2 && Math.abs(v*Math.cos(a)-u*Math.sin(a))<h/2;
    });
    if(!hits.length)return;
    const i=hits[0];
    const l=model.layers[i];
    canvas.setPointerCapture(e.pointerId);
    model.active=i;lastControl=null;
    drag={id:e.pointerId,dx:x-l.x,dy:y-l.y,moved:false};
    update(l.src?'arrange':'text');
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved){remember();drag.moved=true;$('undo').disabled=false;$('redo').disabled=true}
    const [x,y]=point(e), l=currentLayer();
    l.x=clamp(x-drag.dx,0,512);l.y=clamp(y-drag.dy,0,512);paint();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId)drag=null;
  };
  function asset(item,prop) {
    const button=document.createElement('button'), img=new Image();
    const src=item.raw||'parts/'+item.id+'.webp';
    img.loading='lazy';img.src=src;img.alt='';
    button.append(img,document.createTextNode(item.title||item.label));
    button.title=item.title||item.label;
    button.onclick=()=>{
      remember();
      const other=model.layers.filter(l=>l.kind==='role'),count=other.length;
      let x=256,y=prop?175:220,size=prop?137:374;
      if(!prop && model.layers.some(l=>l.kind==='base')){x=120;size=222}
      else if(!prop && count){
        if(count===1 && other[0].size===374 && other[0].x===256){
          other[0].x=134;other[0].size=246;
        }
        x=count===1?378:256;y=count===1?220:320;size=count===1?246:192;
      }
      const layer=picture(src,prop?item.label:item.name,x,y,size,prop?'prop':'role');
      const pos=model.layers.findIndex(l=>l.text!=null);
      model.active=pos<0?model.layers.length:pos;
      model.layers.splice(model.active,0,layer);
      update(prop?'prop':'role');
    };
    return button;
  }
  for(const name of people.slice(1)) $('which').add(new Option(name,name));
  function portraits(){
    const name=$('which').value;
    const choices=$('kind').value==='pose'?parts.filter(p=>p.name===name):stickers.filter(o=>o.name===name&&o.cast.length===1);
    $('portraits').replaceChildren(...choices.map(item=>asset(item,false)));
    $('portraits').scrollTop=0;
  }
  $('which').onchange=$('kind').onchange=portraits;
  function loadTemplate(o) {
    buffer.clear();
    model=state(o?.id);
    if(o){
      const t=textLayer(o.label,446,Math.min(100,Math.floor(448/[...o.label].length)));
      fitWords(t);
      model.layers=[picture(o.raw,o.display,256,214,395,'base'),t];model.active=1;
    }
    drag=null;lastControl=null;
    $('which').value=o?.name||'Claude';$('kind').value='pose';portraits();
    update(o?'text':'role');
    studio.scrollTop=0;
  }
  function start(o) {
    studio.showModal();
    if (o ? model.source!==o.id : !fromBlank) {
      history.length=future.length=0;
      loadTemplate(o);
    } else {
      update(currentLayer()?.text!=null?'text':'role');
      studio.scrollTop=0;
    }
    fromBlank=!o;
    if (!$('props').childElementCount) $('props').append(...parts.filter(p=>p.name==='配件').map(item=>asset(item,true)));
  }

  const picker=$('picker'), query=$('pickQuery'), list=$('pickList');
  let matches=[];
  function pickTemplate(o) {
    remember();
    picker.close();
    loadTemplate(o);
    $('words').focus({preventScroll:true});
    $('words').select();
  }
  function appendChoices() {
    const start=list.childElementCount;
    for (const o of matches.slice(start,start+48)) {
      const btn=document.createElement('button'), img=new Image();
      img.loading='lazy';img.alt='';img.src=o.thumb;
      btn.append(img,document.createTextNode(o.title));
      btn.onclick=()=>pickTemplate(o);
      list.append(btn);
    }
    $('pickMore').hidden=list.childElementCount>=matches.length;
  }
  function findChoices() {
    matches=stickers.filter(matchSearch(query.value));
    $('pickCount').textContent=matches.length+' 张';
    $('pickEmpty').hidden=matches.length>0;
    list.replaceChildren();
    $('pickScroll').scrollTop=0;
    appendChoices();
  }
  $('pick').onclick=()=>{
    query.value='';
    picker.showModal();
    findChoices();
    if (matchMedia('(pointer:fine)').matches) query.focus();
  };
  $('closePicker').onclick=()=>picker.close();
  $('pickReset').onclick=()=>{query.value='';findChoices();query.focus()};
  query.oninput=findChoices;
  query.onkeydown=e=>{
    if (e.key==='Enter' && !e.isComposing && e.keyCode!==229) {
      e.preventDefault();
      if (matches.length===1) pickTemplate(matches[0]);
      else query.blur();
    }
  };
  $('pickMore').onclick=appendChoices;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && picker.open) appendChoices();
    },{root:$('pickScroll'),rootMargin:'300px'}).observe($('pickMore'));
  }
  $('edit').onclick=()=>start(visible[current]);
  $('create').onclick=()=>start(null);
  $('exit').onclick=()=>studio.close();
  $('finish').onclick=()=>{
    paint();
    if($('finish').disabled)return;
    const url=canvas.toDataURL('image/png');
    const caption=model.layers.filter(l=>l.text?.trim()).map(l=>l.text.trim()).join(' ')
      .replace(/[\\/:*?"<>|\r\n]+/g,' ').trim().slice(0,80);
    const original=stickers[model.source-1];
    $('getResult').download=(original ? original.code+' ' : '')+(caption || original?.label || '我的AI娘表情')+'.png';
    $('result').src=$('getResult').href=url;
    $('exported').showModal();
  };
  $('done').onclick=$('resume').onclick=()=>$('exported').close();
  const editId=new URLSearchParams(location.search).get('edit');
  if(editId==='blank')start(null);
  else if(editId){
    const target=stickers.find(o=>o.id===Number(editId));
    if(target)start(target);
  }
})();
