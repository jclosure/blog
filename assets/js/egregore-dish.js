// A directed ring of seats. A pulse is handed on, never copied.
// Edges stay put as their occupants change. No replacement can create a pulse.
(function () {
  'use strict';
  const count = 24, tau = 2 * Math.PI, cx = 300, cy = 297, radius = 223;
  const teal = '#66e2d5', fire = '#ff975b', paper = '#fff1d2';
  // Reduce the digits as they arrive. Even a jump larger than MAX_SAFE_INTEGER
  // has an exact landing place on this ring.
  function landing(input) {
    if (!/^\d+$/.test(input) || !/[1-9]/.test(input)) return null;
    let offset = 0;
    for (const digit of input) offset = (offset * 10 + Number(digit)) % count;
    return offset;
  }
  function start(stride) {
    const step = stride % count;
    let a=count, b=step;
    while (b) [a,b] = [b,a%b];
    return {step, spacing:a, period:count/a, current:0, visited:new Set([0]), changed:new Set(), passes:0, active:true, replacing:false};
  }
  function pass(s) {
    if (!s.active) return;
    const from = s.current;
    s.current = (from + s.step) % count;
    s.passes++;
    s.visited.add(s.current);
    if (s.replacing) {
      s.changed.add(from);
      if (s.changed.size === s.period) s.replacing = false;
    }
  }
  function point(i, r = radius) {
    const a = tau * i / count;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)].map(x=>+x.toFixed(2));
  }
  function circle([x,y],r,fill,stroke='none',w=1,opacity=1) {
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+opacity+'"/>';
  }
  function segment(p,q,col,w,alpha) {
    return '<path d="M'+p+' L'+q+'" stroke="'+col+'" stroke-width="'+w+'" opacity="'+alpha+'"/>';
  }
  function label(y,t,z,c,ls=0){
    return '<text x="300" y="'+y+'" fill="'+c+'" font-size="'+z+'" letter-spacing="'+ls+'" font-family="Arial,Helvetica,sans-serif" font-weight="600" text-anchor="middle">'+t+'</text>';
  }
  function stage(s) {
    const c=[cx,cy];
    let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 594" width="600" height="594" role="img" aria-label="A ring with 24 people. A pulse travels clockwise in jumps of '+s.step+' places." style="display:block;width:100%;height:auto"><defs><radialGradient id="ig-water"><stop stop-color="#091525"/><stop offset=".64" stop-color="#103640"/><stop offset=".87" stop-color="#09242f"/><stop offset="1" stop-color="#06111e"/></radialGradient><radialGradient id="ig-sun"><stop stop-color="#ffeaab" stop-opacity=".9"/><stop offset=".28" stop-color="#fc9b42" stop-opacity=".52"/><stop offset="1" stop-color="#ff622d" stop-opacity="0"/></radialGradient></defs>';
    a+=circle(c,282,'url(#ig-water)','#39616b',1.5);
    for(const r of [83,92,104,196,205,244,268,275])a+=circle(c,r,'none','#5097a2',1,.28);
    for(let k=0;k<240;k++)a+=segment(point(k/10,266),point(k/10,k%10?271:277),teal,k%10?1:2,k%10?.37:.84);
    // Fine lines are decorative texture in the dish. Only chords carry signals.
    for(let i=0;i<540;i++)a+=circle(point(i*9.16718,102+(i*43.1)%158),.4+(i%5)*.20,i%6?teal:fire,'none',0,.12+(i%7)*.045);
    for(let i=0;i<count;i+=s.spacing){
      const p=point(i),q=point(i+s.step),lit=s.visited.has(i),current=i===s.current&&s.active;
      const col=current?fire:teal;
      if(s.step===0){
        a+=circle(p,23,'none',col,2,.85);
        continue;
      }
      a+=segment(p,q,col,current?10:6,current?.16:.05);
      a+=segment(p,q,col,current?3.8:2.6,current?1:lit?.87:.54);
    }
    for(let i=0;i<count;i++){
      const p=point(i), changed=s.changed.has(i), current=i===s.current, seen=s.visited.has(i);
      const col=current?(s.active?fire:'#c18790'):changed?paper:seen?teal:i%s.spacing===0?'#65bcb7':'#466672';
      if(current)a+=circle(p,34,'url(#ig-sun)');
      a+=circle(p,15,'#081a27',col,current?3.4:1.8);
      if(changed)a+='<path d="M0 -9L9 0L0 9L-9 0Z" fill="'+col+'" transform="translate('+p+')"/>';
      else a+=circle(p,seen?7.3:4,col);
      if (i%3===0) {
        const [x,y]=point(i,253);
        a+='<text x="'+x+'" y="'+(y+6)+'" font-size="16" font-family="Arial,sans-serif" fill="#bddcd7" text-anchor="middle">'+(i||24)+'</text>';
      }
    }
    // Long chords need the center of the dish. Their counts stay in the caption.
    if(Math.min(s.step,count-s.step)<9){
      a+=circle(c,91,'#071725','#3d737b',1.25);
      const preview=s.active&&!s.passes;
      const amount=preview?s.period:s.changed.size||s.visited.size;
      a+=label(268,preview?'R O U T E':s.active?'P U L S E':'S T O P P E D',16,s.active?fire:paper)+label(328,amount+' / 24',40,paper)+label(359,preview?'in reach':s.changed.size?'replaced':'reached',21,teal);
    }
    const [x,y]=point(s.current);
    a+='<g data-spark="" transform="translate('+x+' '+y+')" opacity="'+(s.active?1:0)+'">'+circle([0,0],22,'url(#ig-sun)')+circle([0,0],6,paper)+'</g></svg>';
    return a;
  }
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports={start,pass,stage,landing};
    return;
  }
  const root=document.getElementById('ig-dish');
  if(!root)return;
  const pick = key=>root.querySelector('[data-'+key+']');
  const plot=pick('plot'), caption=pick('caption'), mode=pick('jump'), replace=pick('replace'), play=pick('play'), cut=pick('cut'), step=pick('step');
  const range=pick('range'), exact=pick('exact'), reach=pick('reach');
  if(!range || !exact || !reach)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  let state=start(5), running=false, spark, frame, begin=null;
  function paint(){
    plot.innerHTML=stage(state);
    spark=pick('spark');
    mode.textContent=state.step===6?'Try 5':'Try 6';
    play.textContent=!state.active?'Restart':running?'Pause':'Run';
    replace.disabled=state.replacing;
    cut.disabled=step.disabled=!state.active;
    let t=state.passes+(state.passes===1?' pass':' passes')+' · ';
    if(!state.active)t+='One reply withheld. No signal remains.';
    else if(state.replacing)t+=state.changed.size+' replaced. Each sender leaves after passing the pulse.';
    else if(!state.passes)t=state.step?'The lines show the whole route. Press Run to follow one loop.':'A whole number of turns lands on the same seat.';
    else if(state.current===0 && state.changed.size===count)t+='All 24 people are new. The pulse survived.';
    else if(state.current===0 && state.changed.size)t+='Every seat on this route has a newcomer.';
    else if(state.current===0)t+='Back at the start. '+state.visited.size+' of 24 reached.';
    else t+=state.visited.size+' of 24 reached, including the first.';
    caption.textContent=t;
  }
  function tick(now){
    if(!running)return;
    if(begin===null)begin=now;
    const f=Math.min(1,(now-begin)/(reduce.matches?760:460));
    if(f>=1){
      pass(state);
      if(state.current===0)running=false;
      paint();begin=now;
    } else if(!reduce.matches){
      const a=point(state.current),b=point(state.current+state.step);
      const t=f*f*(3-2*f);
      spark.setAttribute('transform','translate('+a.map((v,i)=>v+(b[i]-v)*t)+')');
    }
    if(running)frame=requestAnimationFrame(tick);
  }
  function run(on){
    cancelAnimationFrame(frame);
    running=on;begin=null;paint();
    if(on)frame=requestAnimationFrame(tick);
  }
  let selected='5';
  function select(input, autoplay=false){
    const offset=landing(input);
    const invalid=offset===null;
    exact.setAttribute('aria-invalid',String(invalid));
    if(invalid){
      run(false);
      reach.textContent='Enter a positive whole number.';
      play.disabled=step.disabled=cut.disabled=replace.disabled=true;
      return;
    }
    selected=input.replace(/^0+/,'');
    state=start(offset);
    // Multiples of 24 are entered by hand. Show zero net movement on the slider.
    range.min=offset?'1':'0';
    range.value=String(offset);
    range.setAttribute('aria-valuetext',offset+' places clockwise');
    play.disabled=false;
    const note=offset && selected!==String(offset)?'Same route as '+offset+'. ':'';
    const n=state.period;
    reach.textContent=note+n+' of 24 minds · '+n+(n===1?' pass':' passes')+' to return';
    run(autoplay);
  }
  function preset(value, autoplay=false){
    exact.value=String(value);
    select(exact.value, autoplay);
  }
  range.oninput=()=>preset(range.value==='0'?24:range.value);
  exact.oninput=()=>select(exact.value.trim());
  exact.onblur=()=>{
    if(landing(exact.value.trim())===null)preset(selected);
    else exact.value=selected;
  };
  exact.onkeydown=e=>{if(e.key==='Enter')exact.blur();};
  play.onclick=()=>{if(!state.active)state=start(state.step);run(!running);};
  step.onclick=()=>{pass(state);run(false);};
  replace.onclick=()=>{state=start(state.step);state.replacing=true;run(true);};
  mode.onclick=()=>preset(state.step===6?5:6,true);
  cut.onclick=()=>{state.active=false;state.replacing=false;run(false);};
  pick('reset').onclick=()=>preset(selected);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)run(false);});
  preset(5);pick('controls').hidden=false;
})();
