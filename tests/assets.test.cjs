const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const filenames=fs.readdirSync(root).filter(x=>/\.(js|css|html)$/.test(x));
const assets=['photos','people','delhi'].flatMap(d=>fs.readdirSync(path.join(root,d)).map(file=>({file,d})));
const text=name=>fs.readFileSync(path.join(root,name),'utf8');
test('all local scripts and stylesheets exist',()=>{
 const refs=[...text('index.html').matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(x=>x[1]).filter(x=>!x.startsWith('http'));
 assert.equal(refs.length,29);
 for (const ref of refs)assert.ok(fs.existsSync(path.join(root,ref)),ref);
});
test('all explicit local image references resolve',()=>{
 const names=new Set(assets.map(x=>x.file));
 let count=0;
 for(const f of filenames){
   for(const match of text(f).matchAll(/(?<![\w.-])([\w-]+\.(?:webp|jpg|jpeg|png))/gi)){
      assert.ok(names.has(match[1]),f+': '+match[1]);count++;
   }
 }
 assert.ok(count>50);
});
test('photo arrays resolve on gallery and homepage',()=>{
 const src=text('preview.js');
 const originals=src.match(/const files =\s*"([^"]+)"/)[1].split(' ');
 const posters=src.match(/posters =\s*"([^"]+)"/)[1].split(' ');
 for(const x of originals)assert.ok(fs.existsSync(path.join(root,'photos',x+'.jpg')),x);
 for(const x of posters)assert.ok(fs.existsSync(path.join(root,'photos',x+'.webp')),x);
 assert.match(src,/posters\[i - 13\] \+ "\.webp"/);
 assert.match(text('expansion.js'),/img:'photos\/'\+f\+'\.webp'/);
});
test('PNG assets have been converted; local media stays below 4 MB',()=>{
 assert.equal(assets.filter(x=>x.file.endsWith('.png')).length,0);
 assert.equal(assets.filter(x=>x.file.endsWith('.webp')).length,26);
 const total=assets.reduce((n,x)=>n+fs.statSync(path.join(root,x.d,x.file)).size,0);
 assert.ok(total<4000000,total+' B');
});
test('modern type, fluid width and keyboard page finder are included',()=>{
 assert.match(text('index.html'),/Plus\+Jakarta\+Sans/);
 assert.match(text('base.css'),/Plus Jakarta Sans/);
 assert.match(text('visual.css'),/min\(92%, 1180px\)/);
 assert.match(text('site.js'),/function filterMenu\(/);
 assert.match(text('index.html'),/skip-link/);
});
