import {copyFile,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const sha=process.env.GITHUB_SHA??execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(sha))throw new Error('Invalid source SHA');
const {version}=JSON.parse(await readFile('package.json','utf8'));
await rm('dist',{recursive:true,force:true});
await mkdir('dist/docs',{recursive:true});
for(const f of ['index.html','gallery.css','thermal-loom-ui.js','LICENSE','NOTICE.md','README.md','CONTRIBUTING.md','SECURITY.md','CHANGELOG.md','docs/ARCHITECTURE.md','docs/ACCESSIBILITY.md','llms.txt'])await copyFile(f,'dist/'+f);
for(const dir of ['aperture-sampler','gradient-comparator','band-preview']){
 await mkdir('dist/'+dir);
 for(const name of ['index.html',dir+'.js','README.md','LICENSE'])await copyFile(dir+'/'+name,'dist/'+dir+'/'+name);
}
await writeFile('dist/.nojekyll','');
await writeFile('dist/version.json',JSON.stringify({version,sha})+'\n');
