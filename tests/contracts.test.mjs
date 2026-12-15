import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
globalThis.HTMLElement=class {};
const tags=new Map();
globalThis.customElements={get:n=>tags.get(n),define:(n,c)=>tags.set(n,c)};
const {summarize,compareReadings,replayBand}=await import('../thermal-loom-ui.js');
const slugs=['aperture-sampler','gradient-comparator','band-preview'];
test('umbrella and standalone relative routes agree and declare no runtime dependencies',async()=>{
 assert.deepEqual([...tags.keys()],slugs.map(x=>'thermal-'+x));
 for(const slug of slugs){
  const read=(name)=>readFile(slug+'/'+name,'utf8');
  assert.match(await read('index.html'),new RegExp('<thermal-'+slug+'>'));
  assert.match(await read('index.html'),new RegExp('src="./'+slug+'.js"'));
  const pkg=JSON.parse(await read('package.json'));
  assert.equal(pkg.exports,'./'+slug+'.js');assert.equal(pkg.dependencies,undefined);
 }
});
test('grouping retains short trailing groups and raw statistics',()=>{
 assert.deepEqual(summarize([1,2,3,9,8],{start:1,end:4,resolution:3}),{count:4,min:2,max:9,mean:5.5,groups:[{start:1,end:3,mean:14/3},{start:4,end:4,mean:8}]});
 for(let end=1;end<20;end++)for(let resolution=1;resolution<=4;resolution++){
  const s=summarize(Array.from({length:end+1},(_,i)=>i),{start:1,end,resolution});
  assert.equal(s.groups.at(-1).end,end);assert.equal(s.mean,(end+1)/2);assert.equal(s.count,end);
 }
});
test('signed difference is computed in exact tenths and validates inputs',()=>{
 assert.deepEqual(compareReadings(23.8,19.6),{inside:23.8,outside:19.6,difference:4.2,warmer:'inside'});
 assert.equal(compareReadings(19.6,23.8).difference,-4.2);
 assert.equal(compareReadings(-3.1,-3.1).warmer,'equal');
 assert.throws(()=>compareReadings(Infinity,0),RangeError);assert.throws(()=>compareReadings(.11,0),RangeError);
});
test('hysteresis keeps latched readings until the margin, including opposite crossings',()=>{
 assert.deepEqual(replayBand([19,17.9,18.4,18.8,24.1,23.7,17.3,19.1],{low:18,high:24,margin:.8}).map(x=>x.state),['quiet','cold','cold','quiet','warm','warm','cold','quiet']);
 assert.deepEqual(replayBand([.4,.3,.2,.1],{low:.1,high:.3,margin:.1}).map(x=>x.state),['warm','warm','quiet','quiet']);
 assert.throws(()=>replayBand([21],{low:18,high:24,margin:3.1}),RangeError);
});
