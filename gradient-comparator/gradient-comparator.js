export function compareReadings(inside,outside){
  if (![inside,outside].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=-60&&n<=80&&Math.abs(n*10-Math.round(n*10))<1e-7))throw new RangeError('Expected −60 to 80 in tenths of a degree.');
  const tenths=Math.round(inside*10)-Math.round(outside*10);
  return {inside,outside,difference:tenths/10,warmer:tenths>0?'inside':tenths<0?'outside':'equal'};
}
const artwork=`<svg viewBox="0 0 680 276" aria-hidden="true">
<defs><linearGradient id="body" x2="0" y2="1"><stop stop-color="#704b39"/><stop offset=".34" stop-color="#3a2725"/><stop offset=".7" stop-color="#593027"/><stop offset="1" stop-color="#321d1d"/></linearGradient>
<linearGradient id="bronze" x2="0" y2="1"><stop stop-color="#fcd8a0"/><stop offset=".26" stop-color="#ac623a"/><stop offset=".49" stop-color="#421f1e"/><stop offset=".73" stop-color="#bc8255"/><stop offset="1" stop-color="#592e23"/></linearGradient>
<linearGradient id="pink"><stop stop-color="#71332b"/><stop offset=".48" stop-color="#ef9b67"/><stop offset=".55" stop-color="#ffd7a8"/><stop offset="1" stop-color="#77342b"/></linearGradient>
<linearGradient id="cool"><stop stop-color="#485c59"/><stop offset=".48" stop-color="#a9d0bd"/><stop offset=".55" stop-color="#cfeadb"/><stop offset="1" stop-color="#305251"/></linearGradient>
<pattern id="etch" width="10" height="7" patternUnits="userSpaceOnUse"><path d="M0 1h8M3 5h4" stroke="#f8c798" opacity=".18"/></pattern></defs>
<path d="M30 12H650L671 31V249L645 269H36L9 248V33Z" fill="url(#bronze)" stroke="#d09d78"/>
<path d="M42 26H638L657 43V239L633 256H46L23 238V45Z" fill="url(#body)" stroke="#281410" stroke-width="2"/>
<path d="M42 26H638L657 43V239L633 256H46L23 238V45Z" fill="url(#etch)"/>
<path d="M69 223h542m-500 7h458m-412 8h366" stroke="#d5946b" opacity=".55"/>
<g class="columns">${[[-1,170,'pink'],[1,510,'cool']].map(([sign,x,paint])=>`<g transform="translate(${x} 0)"><path d="M-51 40H51L61 52V203L49 215H-50L-61 203V52Z" fill="#281b1c" stroke="#bf875e"/>
<path d="M-35 52h70v149h-70z" fill="#1a1213" stroke="#74523e"/>
<path class="${sign<0?'inside':'outside'}" d="M-31 58h62v140h-62Z" fill="url(#${paint})"/>
<path d="M-35 65h7m-7 18h11m-11 18h7m-7 18h11m-11 18h7m-7 18h11m-11 18h7m-7 18h11M35 65h-7m7 18H24m11 18h-7m7 18H24m11 18h-7m7 18H24m11 18h-7m7 18H24" stroke="#d8a179"/>
<path d="M-8 60C-19 89 -4 92 -13 119S-9 161 -15 190m24-130C17 95 5 103 15 129s-1 46 1 62" fill="none" stroke="#f8e2c0" opacity=".28"/></g>`).join('')}</g>
<circle cx="340" cy="125" r="72" fill="#231619" stroke="#dfa577"/><circle cx="340" cy="125" r="62" fill="url(#etch)" stroke="#81543b"/>
<path d="M286 140q54 -100 108 0M297 152q43 -80 86 0" stroke="#d09c6a" fill="none" stroke-dasharray="2 5"/>
<g class="arm"><path d="M274 121h132l4 4-4 4H274l-4-4Z" fill="url(#bronze)" stroke="#ffd8a6"/><path d="M281 120v10m118-10v10" stroke="#47231e"/></g>
<circle cx="340" cy="125" r="13" fill="url(#bronze)" stroke="#f1b888"/><path d="M334 125h12" stroke="#42231c" stroke-width="2"/></svg>`;
const template=`<style>
:host{display:block;color:#fde7cc}*{box-sizing:border-box}svg{display:block;width:100%;height:auto}.inside,.outside{transform-origin:50% 198px;transition:transform 380ms cubic-bezier(.24,.86,.35,1);transform:scaleY(var(--until,.5))}.outside{transition-delay:58ms}.arm{transform-origin:340px 125px;transform:rotate(var(--angle,0deg));transition:transform 440ms 110ms cubic-bezier(.26,.7,.24,1.27)}
form{display:flex;align-items:end;flex-wrap:wrap;gap:.65rem;margin-top:1rem}label{display:grid;gap:.25rem;flex:1 1 8rem}input,button{font:inherit;color:#ffe4b6;background:#402329;border:1px solid #b28361;border-radius:.45rem;padding:.6rem;min-height:44px;max-width:100%}button{cursor:pointer}*:focus-visible{outline:3px solid #ffe4b0;outline-offset:2px}p{line-height:1.5}#summary{font-weight:650}#summary:empty{display:none}
@media(prefers-reduced-motion:reduce){.inside,.outside,.arm{transition:none}}
</style>${artwork}<form><label>Indoor °C<input class="indoor" type="number" min="-60" max="80" step=".1" required></label><label>Outdoor °C<input class="outdoor" type="number" min="-60" max="80" step=".1" required></label><button class="swap" type="button">Swap readings</button></form><p id="summary" aria-live="polite"></p>`;
export class GradientComparator extends HTMLElement{
 #state=compareReadings(23.8,19.6);#root;#in;#out;
 constructor(){
  super();this.#root=this.attachShadow({mode:'open'});this.#root.innerHTML=template;this.#in=this.#root.querySelector('.indoor');this.#out=this.#root.querySelector('.outdoor');
  const show=()=>{if(!this.#in.validity.valid||!this.#out.validity.valid){this.#root.querySelector('#summary').textContent='Enter both readings between −60 and 80 °C in tenths.';return;}this.#apply(this.#in.valueAsNumber,this.#out.valueAsNumber,true,false);};
  this.#root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();show();});
  this.#in.addEventListener('input',show);this.#out.addEventListener('input',show);
  this.#root.querySelector('.swap').addEventListener('click',()=>this.#apply(this.#state.outside,this.#state.inside,true,true));
 }
 connectedCallback(){this.#render(true);}
 get readings(){return {...this.#state};}
 set readings(value){this.#apply(value.inside,value.outside,false,true);}
 #apply(inside,outside,emit,fields){
  const next=compareReadings(inside,outside);const changed=inside!==this.#state.inside||outside!==this.#state.outside;this.#state=next;this.#render(fields);
  if(emit&&changed)this.dispatchEvent(new CustomEvent('thermal-compare',{bubbles:true,composed:true,detail:this.readings}));
 }
 #render(fields){
   const {inside,outside,difference,warmer}=this.#state;
   if(fields){this.#in.value=inside;this.#out.value=outside;}
   for(const [key,n] of Object.entries({inside,outside}))this.#root.querySelector('.'+key).style.setProperty('--until',String(.05+.95*(n+60)/140));
   this.#root.querySelector('.arm').style.setProperty('--angle',Math.max(-29,Math.min(29,difference*1.8))+'deg');
   this.#root.querySelector('#summary').textContent=warmer==='equal'?'Readings match · 0.0 °C difference.':(warmer==='inside'?'Indoor':'Outdoor')+' is '+Math.abs(difference).toFixed(1)+' °C warmer.';
 }
}
if(!customElements.get('thermal-gradient-comparator'))customElements.define('thermal-gradient-comparator',GradientComparator);
