const bounds=(n,min,max)=>Math.max(min,Math.min(max,n));
const original=[19.6,19.3,19.7,20.1,21.5,23.4,24.2,25.7,25.3,24.5,23,22.7,22.8,21.1,20.5,19.2];
export function summarize(samples,{start,end,resolution}){
  const raw=samples.slice(start,end+1),groups=[];
  for(let i=0;i<raw.length;i+=resolution){
    const group=raw.slice(i,i+resolution);
    groups.push({start:start+i,end:start+i+group.length-1,mean:group.reduce((sum,v)=>sum+v,0)/group.length});
  }
  return {count:raw.length,min:Math.min(...raw),max:Math.max(...raw),mean:raw.reduce((s,n)=>s+n,0)/raw.length,groups};
}
const frame=`<defs>
  <linearGradient id="frame" x2="0" y2="1"><stop stop-color="#faaf74"/><stop offset=".15" stop-color="#884128"/><stop offset=".52" stop-color="#3d1c17"/><stop offset=".85" stop-color="#af5f38"/><stop offset="1" stop-color="#361610"/></linearGradient>
  <linearGradient id="ceramic" x2=".4" y2="1"><stop stop-color="#f6d6a0"/><stop offset=".4" stop-color="#bd753d"/><stop offset="1" stop-color="#652e28"/></linearGradient>
  <linearGradient id="opened" x2=".33" y2="1"><stop stop-color="#fff39d"/><stop offset=".3" stop-color="#ed8b46"/><stop offset=".8" stop-color="#96382c"/><stop offset="1" stop-color="#532419"/></linearGradient>
  <radialGradient id="chamber"><stop stop-color="#61372a"/><stop offset="1" stop-color="#1b1010"/></radialGradient>
  <pattern id="grains" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 1h.5M5 3h1M2 7h3" stroke="#e4a075" opacity=".26"/></pattern></defs>
  <path d="M27 14H693L712 34V224L689 248H32L8 223V37Z" fill="url(#frame)" stroke="#da9871"/>
  <path d="M34 25H687L699 39V216L682 235H38L21 218V43Z" fill="url(#grains)" stroke="#431d15" stroke-width="2"/>
  <path d="M72 42H648L674 69V198L647 219H73L47 195V68Z" fill="url(#chamber)" stroke="#edac79"/>
  <path d="M84 51H636L660 75V190L637 207H84L59 189V76Z" fill="none" stroke="#a16d4d" opacity=".8"/>
  <g fill="#4b2a24" stroke="#e39a63"><circle cx="34" cy="49" r="6"/><circle cx="686" cy="49" r="6"/><circle cx="34" cy="207" r="6"/><circle cx="686" cy="207" r="6"/></g>
  <path d="M30 49h8m644 0h8M30 207h8m644 0h8" stroke="#e5a473"/>
  <path d="M68 85h588M68 109h588M68 133h588M68 157h588M68 181h588" fill="none" stroke="#976548" stroke-dasharray="2 6" opacity=".49"/>`;
const markup=`<style>
:host{display:block;color:#f7e3ce;--edge:#825137;font:inherit}
*{box-sizing:border-box}svg{display:block;width:100%;height:auto;touch-action:pan-y;user-select:none;cursor:crosshair;overflow:visible}
.vane{transform:translateY(var(--lift));transition:transform 240ms cubic-bezier(.18,.78,.28,1.24);transition-delay:var(--delay)}
.strip{fill:url(#ceramic);stroke:#eac093;stroke-width:.7}.etch{stroke:#573026;opacity:.7;fill:none}.heat{fill:#fff295;opacity:0;transition:opacity 220ms 120ms}.is-open .strip{fill:url(#opened)} .is-open .heat{opacity:.44}.is-open .vane{transform:translateY(calc(var(--lift) - 8px))}
.group-guide{fill:none;stroke:#ffe1af;stroke-width:1.3;stroke-dasharray:3 2;opacity:.8;pointer-events:none}.shine{stroke:#ffd59c;stroke-width:1.6;opacity:.3;transition:opacity 260ms 160ms}.draft .shine{opacity:.72}
.stop{fill:#ffcf84;stroke:#371714;stroke-width:2}.graticule{fill:#e0a87a;font:11px ui-monospace,monospace}
fieldset{margin:.8rem 0;padding:.8rem;display:flex;flex-wrap:wrap;gap:.85rem;border:1px solid var(--edge);border-radius:.55rem}
legend{padding:0 .4rem}.input{display:grid;gap:.25rem;flex:1 1 7rem}select{font:inherit;background:#38201c;color:#ffe9c5;padding:.55rem;border:1px solid #b78460;border-radius:.35rem;min-height:44px}
:focus-visible{outline:3px solid #ffd188;outline-offset:3px}.read{line-height:1.6;margin:.7rem 0}.read strong{color:#ffe29e}details{padding:.5rem 0}summary{cursor:pointer;min-height:32px}
table{border-collapse:collapse;width:100%;margin-top:.75rem;font-variant-numeric:tabular-nums}td,th{text-align:left;border-bottom:1px solid var(--edge);padding:.35rem}
@media(prefers-reduced-motion:reduce){.vane,.heat,.shine{transition:none}}
</style>
<svg viewBox="0 0 720 260" role="img" aria-label="Radiant shutter plot. Native controls below provide all selection operations.">${frame}<g class="marks"></g><g class="group-guides" aria-hidden="true"></g><g class="edges"><path class="shine" d=""/><circle class="stop first" cy="200" r="5"/><circle class="stop last" cy="200" r="5"/></g></svg>
<fieldset><legend>Sample aperture</legend><label class="input">First reading<select class="start"></select></label><label class="input">Last reading<select class="end"></select></label><label class="input">Visible resolution<select class="resolution"><option value="1">Every reading</option><option value="2">2 per shutter</option><option value="3">3 per shutter</option><option value="4">4 per shutter</option></select></label></fieldset>
<p class="read" aria-live="polite"></p><details><summary>Read grouped values</summary><table><thead><tr><th>Samples</th><th>Mean</th></tr></thead><tbody></tbody></table></details>`;
export class ApertureSampler extends HTMLElement{
  #samples=[...original];#current={start:2,end:11,resolution:1};#drag=null;#dom;
  constructor(){
    super();const root=this.attachShadow({mode:'open'});root.innerHTML=markup;
    const q=s=>root.querySelector(s);
    this.#dom={root,svg:q('svg'),marks:q('.marks'),guides:q('.group-guides'),edges:q('.edges'),start:q('.start'),end:q('.end'),resolution:q('.resolution'),read:q('.read'),body:q('tbody')};
    for(const key of ['start','end','resolution'])this.#dom[key].addEventListener('change',()=>{
      const next={...this.#current,[key]:Number(this.#dom[key].value)};
      if(key==='start'&&next.start>next.end)next.end=next.start;
      if(key==='end'&&next.end<next.start)next.start=next.end;
      this.#set(next,true);
    });
    const {svg}=this.#dom;
    svg.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||this.#drag)return;
      const at=this.#index(e);this.#drag={id:e.pointerId,at,last:at};
      svg.setPointerCapture(e.pointerId);this.#paint();
    });
    svg.addEventListener('pointermove',e=>{
      if(this.#drag?.id!==e.pointerId)return;const next=this.#index(e);
      if(next===this.#drag.last)return;this.#drag.last=next;this.#paint();this.#emit('thermal-preview',this.#draft());
    });
    svg.addEventListener('pointerup',e=>{
      if(this.#drag?.id!==e.pointerId)return;this.#drag.last=this.#index(e);const next=this.#draft();
      this.#clear();this.#set(next,true);
    });
    for(const type of ['pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(this.#drag?.id===e.pointerId)this.#cancel();});
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#cancel();}});
  }
  connectedCallback(){this.#options();this.#paint();this.ownerDocument.addEventListener('keydown',this.#escape);}
  disconnectedCallback(){this.ownerDocument.removeEventListener('keydown',this.#escape);this.#clear();}
  #escape=e=>{if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#cancel();}};
  get samples(){return this.#samples.slice();}
  set samples(data){
    if(!Array.isArray(data)||data.length<2||data.length>32||!data.every(n=>Number.isFinite(n)&&n>=-100&&n<=150))throw new RangeError('Expected 2–32 numeric readings from −100 to 150.');
    this.#clear();this.#samples=data.slice();
    this.#current={start:0,end:data.length-1,resolution:this.#current.resolution};this.#options();this.#paint();
  }
  get window(){return {...this.#current};}
  set window(value){
    if(Object.keys(value??{}).some(k=>!['start','end','resolution'].includes(k)))throw new TypeError('Unknown window key');
    this.#clear();this.#set({...this.#current,...value},false);
  }
  get statistics(){return summarize(this.#samples,this.#current);}
  #emit(type,value){
    this.dispatchEvent(new CustomEvent(type,{bubbles:true,composed:true,detail:{window:{...value},statistics:summarize(this.#samples,value)}}));
  }
  #set(next,emit){
    if(![next.start,next.end,next.resolution].every(Number.isInteger)||next.start<0||next.end>=this.#samples.length||next.start>next.end||next.resolution<1||next.resolution>4)throw new RangeError('Expected ordered valid indexes and resolution from 1 to 4.');
    const changed=Object.keys(next).some(k=>this.#current[k]!==next[k]);this.#current=next;this.#paint();if(changed&&emit)this.#emit('thermal-window',next);
  }
  #options(){
    const rows=this.#samples.map((n,i)=>'<option value="'+i+'">#'+(i+1)+' · '+n.toFixed(1)+'°C</option>').join('');
    this.#dom.start.innerHTML=rows;this.#dom.end.innerHTML=rows;
    const low=Math.min(...this.#samples),span=Math.max(2,Math.max(...this.#samples)-low),slot=584/this.#samples.length;
    this.#dom.marks.innerHTML=this.#samples.map((value,i)=>{
      const x=68+slot*i+2,w=slot-4,y=159-67*(value-low)/span;
      return `<g transform="translate(${x} 0)"><g class="vane" style="--lift:${(y-125).toFixed(2)}px;--delay:${(i%5)*18}ms">
      <path d="M3 119H${w-3}L${w} 124V177H0V124Z" class="strip"/><path class="etch" d="M2 133h${w-4}m-${w-4} 5h${w-4}m-${w-4} 24h${w-4}m-${w-4} 4h${w-4}"/>
      <path d="M2 127h${w-4}v4H2Z" class="heat"/></g><path d="M${w/2} 194v-6" stroke="#d49564"/>
      ${(i===0||i===this.#samples.length-1||i%4===3)?`<text class="graticule" x="${w/2}" y="211" text-anchor="middle">${i+1}</text>`:''}</g>`;
    }).join('');
  }
  #index(e){
    const rect=this.#dom.svg.getBoundingClientRect();return bounds(Math.floor(((e.clientX-rect.left)*720/rect.width-68)*this.#samples.length/584),0,this.#samples.length-1);
  }
  #draft(){const {at,last}=this.#drag;return {...this.#current,start:Math.min(at,last),end:Math.max(at,last)};}
  #clear(){
    if(!this.#drag)return;const {id}=this.#drag;this.#drag=null;if(this.#dom.svg.hasPointerCapture(id))this.#dom.svg.releasePointerCapture(id);
  }
  #cancel(){this.#clear();this.#paint();this.#emit('thermal-cancel',this.#current);}
  #paint(){
    const {start,end,resolution}=this.#drag?this.#draft():this.#current,d=this.#dom,slot=584/this.#samples.length;
    d.resolution.value=resolution;
    d.svg.classList.toggle('draft',!!this.#drag);
    [...d.marks.children].forEach((el,i)=>el.classList.toggle('is-open',i>=start&&i<=end));
    const left=68+slot*(start+.5),right=68+slot*(end+.5);
    d.edges.querySelector('.first').setAttribute('cx',left);d.edges.querySelector('.last').setAttribute('cx',right);
    d.edges.querySelector('path').setAttribute('d',`M${left} 200H${right}`);
    const stats=summarize(this.#samples,{start,end,resolution}),bottom=Math.min(...this.#samples),span=Math.max(2,Math.max(...this.#samples)-bottom);
    d.guides.innerHTML=resolution===1?'':stats.groups.map(group=>{
      const x=68+slot*group.start+2,right=68+slot*(group.end+1)-2,y=178-67*(group.mean-bottom)/span;
      return `<path class="group-guide" d="M${x} ${y-4}v4H${right}v-4"/>`;
    }).join('');
    if(this.#drag)return;
    d.start.value=start;d.end.value=end;
    const s=stats,f=v=>v.toFixed(1)+'°C';
    d.read.textContent=`${s.count} readings · ${f(s.min)} low · ${f(s.max)} high · ${f(s.mean)} mean`;
    d.body.innerHTML=s.groups.map(g=>`<tr><td>${g.start+1}–${g.end+1}</td><td>${f(g.mean)}</td></tr>`).join('');
  }
}
if(!customElements.get('thermal-aperture-sampler'))customElements.define('thermal-aperture-sampler',ApertureSampler);
