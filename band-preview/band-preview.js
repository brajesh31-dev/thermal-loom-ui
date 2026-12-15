const simulated=[19.7,18.4,17.9,18.2,18.9,19.4,22.1,24.4,24.1,23.4,17.1,19.2];
const tenths=n=>Number.isFinite(n)&&n>=-60&&n<=80&&Math.abs(n*10-Math.round(n*10))<1e-7;
export function replayBand(samples,{low,high,margin}){
 if(!tenths(low)||!tenths(high)||!tenths(margin)||low>=high||margin<0||Math.round(margin*10)*2>Math.round(high*10)-Math.round(low*10))throw new RangeError('Band must be ordered; margin must be 0 to half the width in tenths.');
 if(!Array.isArray(samples)||samples.length<1||samples.length>48||!samples.every(tenths))throw new RangeError('Expected 1–48 finite readings in tenths from −60 to 80.');
 const l=Math.round(low*10),h=Math.round(high*10),m=Math.round(margin*10);
 let state='quiet';
 return samples.map((n,index)=>{
   const t=Math.round(n*10),before=state;
   if(t<l)state='cold'; else if(t>h)state='warm';
   else if(state==='cold'&&t>=l+m||state==='warm'&&t<=h-m)state='quiet';
   return {index,reading:n,state,changed:before!==state};
 });
}
const artwork=`<svg viewBox="0 0 680 241" aria-hidden="true"><defs>
<linearGradient id="plaque" x2="0" y2="1"><stop stop-color="#e2b78c"/><stop offset=".17" stop-color="#885743"/><stop offset=".43" stop-color="#432a27"/><stop offset=".82" stop-color="#a87051"/><stop offset="1" stop-color="#6e4335"/></linearGradient>
<radialGradient id="lamp"><stop stop-color="#fff0be"/><stop offset=".38" stop-color="#fcc278"/><stop offset="1" stop-color="#b34e3d"/></radialGradient>
<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#f1bf9a" opacity=".29"/></pattern></defs>
<path d="M29 12h622l19 19v179l-19 19H29L10 210V31Z" fill="url(#plaque)" stroke="#dbaa7f"/>
<path d="M41 24h598l18 16v160l-18 17H41l-18-17V40Z" fill="#362021" stroke="#6d3c34"/>
<path d="M41 24h598l18 16v160l-18 17H41l-18-17V40Z" fill="url(#dots)"/>
<path d="M44 124h592m-557-5h522m-486 11h450" stroke="#c9906e" opacity=".57"/>
${[['cold',135,'BELOW'],['quiet',340,'IN BAND'],['warm',545,'ABOVE']].map(([key,x,title])=>`<g class="marker ${key}" transform="translate(${x} 117)">
<path d="M0 -76L66 -37V39L0 77L-66 39V-37Z" fill="#3a2224" stroke="#f1bb8b"/>
<path d="M0 -68L58 -33V34L0 68L-58 34V-33Z" fill="#221719" stroke="#855142"/>
<circle r="40" fill="url(#lamp)" class="lamp"/>
<path d="M-34 -21Q-8 -36 17 -33m-30 53Q10 29 29 14" class="shine" fill="none" stroke="#fff1b5" stroke-width="2"/>
<g class="upper"><path d="M-54 -32 0 -64 54 -32V-3H-54Z" fill="url(#plaque)" stroke="#be875e"/><path d="M-48 -14H48M-41 -22H41" stroke="#462322"/></g>
<g class="lower"><path d="M-54 4H54V32L0 64L-54 32Z" fill="url(#plaque)" stroke="#be875e"/><path d="M-48 14H48M-41 22H41" stroke="#462322"/></g>
<text y="94" text-anchor="middle">${title}</text></g>`).join('')}</svg>`;
const style=`<style>
:host{display:block;color:#ffe6cf}*{box-sizing:border-box}svg{display:block;width:100%;height:auto}text{fill:#f4bf95;font:12px ui-monospace,monospace;letter-spacing:.16em}.upper,.lower{transform-box:view-box;transition:transform 230ms cubic-bezier(.20,.75,.45,1.13)}.on .upper{transform:translateY(-11px)}.on .lower{transform:translateY(11px);transition-delay:50ms}.lamp,.shine{opacity:.18;transition:opacity 260ms}.on .lamp{opacity:1;transition-delay:90ms}.on .shine{opacity:.88;transition-delay:170ms}
fieldset{border:1px solid #855742;padding:.75rem;display:flex;gap:.7rem;flex-wrap:wrap;border-radius:.5rem;margin:.7rem 0}legend{padding:0 .35rem}label{display:grid;gap:.2rem;flex:1 1 6.7rem}input,button{font:inherit;color:#ffe1b6;background:#402429;border:1px solid #b38264;padding:.5rem;border-radius:.45rem;min-height:44px;max-width:100%}button{cursor:pointer}.steppers{display:flex;gap:.6rem;flex-wrap:wrap}button:disabled{opacity:.6;cursor:default}:focus-visible{outline:3px solid #ffd5a1;outline-offset:3px}.ledger{display:flex;flex-wrap:wrap;list-style:none;padding:0;gap:.4rem}.ledger button{font-size:.75rem;min-width:44px}.ledger button[aria-current=true]{background:#f4b77b;color:#2f1b20}.read{min-height:3em}
@media(prefers-reduced-motion:reduce){.upper,.lower,.lamp,.shine{transition:none}}
</style>`;
export class BandPreview extends HTMLElement{
 #samples=[...simulated];#band={low:18,high:24,margin:.8};#index=0;#trace=[];#root;
 constructor(){
  super();const root=this.attachShadow({mode:'open'});this.#root=root;
  root.innerHTML=`${style}${artwork}<fieldset><legend>Preview thresholds (°C)</legend>
  <label>Lower threshold<input class="low" type="number" min="-60" max="80" step=".1" required></label><label>Upper threshold<input class="high" type="number" min="-60" max="80" step=".1" required></label><label>Reset margin<input class="margin" type="number" min="0" max="70" step=".1" required></label></fieldset>
  <p class="status" role="status"></p><div class="steppers"><button type="button" class="previous">Previous sample</button><button type="button" class="next">Next sample</button></div>
  <ol class="ledger" aria-label="Sample positions"></ol><p class="read" aria-live="polite"></p>`;
  for(const key of ['low','high','margin'])root.querySelector('.'+key).addEventListener('input',()=>{
   try{const band=Object.fromEntries(['low','high','margin'].map(k=>[k,root.querySelector('.'+k).valueAsNumber]));this.#set(band,false);this.#emit();}
   catch(error){root.querySelector('.status').textContent=error.message;}
  });
  root.querySelector('.previous').addEventListener('click',()=>this.#go(this.#index-1));
  root.querySelector('.next').addEventListener('click',()=>this.#go(this.#index+1));
  root.querySelector('.ledger').addEventListener('click',e=>{const btn=e.target.closest('button[data-index]');if(btn)this.#go(Number(btn.dataset.index));});
 }
 connectedCallback(){this.#set(this.#band,true);}
 get band(){return {...this.#band};}
 set band(value){this.#set({...this.#band,...value},true);}
 get samples(){return this.#samples.slice();}
 set samples(value){
  const trace=replayBand(value,this.#band);this.#samples=value.slice();this.#trace=trace;this.#index=0;this.#draw(true);
 }
 get position(){return this.#index;}
 set position(value){if(!Number.isInteger(value)||value<0||value>=this.#samples.length)throw new RangeError('Position does not exist');this.#index=value;this.#draw(false);}
 get timeline(){return this.#trace.map(entry=>({...entry}));}
 #go(index){if(index===this.#index)return;this.position=index;this.#emit();}
 #emit(){this.dispatchEvent(new CustomEvent('thermal-band',{bubbles:true,composed:true,detail:{...this.#trace[this.#index],band:this.band}}));}
 #set(band,fields){
  const trace=replayBand(this.#samples,band);this.#band=band;this.#trace=trace;
  if(fields)for(const key of ['low','high','margin'])this.#root.querySelector('.'+key).value=band[key];
  this.#root.querySelector('.status').textContent='';
  this.#draw(true);
 }
 #draw(rebuild){
  const root=this.#root,item=this.#trace[this.#index];if(!item)return;
  const words={cold:'Below band',quiet:'In band',warm:'Above band'};
  root.querySelectorAll('.marker').forEach(el=>el.classList.toggle('on',el.classList.contains(item.state)));
  const ledger=root.querySelector('.ledger');
  if(rebuild)ledger.innerHTML=this.#trace.map(e=>`<li><button data-index="${e.index}" type="button" aria-label="Sample ${e.index+1}: ${words[e.state]}">${e.index+1}</button></li>`).join('');
  ledger.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-current',String(i===this.#index)));
  root.querySelector('.previous').disabled=this.#index===0;root.querySelector('.next').disabled=this.#index===this.#samples.length-1;
  root.querySelector('.read').textContent=`Sample ${this.#index+1} of ${this.#samples.length} · ${item.reading.toFixed(1)} °C · ${words[item.state]}${item.changed?' · state changed':''}. Simulation only; no notification is sent.`;
 }
}
if(!customElements.get('thermal-band-preview'))customElements.define('thermal-band-preview',BandPreview);
