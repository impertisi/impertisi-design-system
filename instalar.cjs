const fs=require('node:fs'),p=require('node:path');
const src=__dirname;const roots=process.argv.slice(2);if(!roots.length){console.error('Informe os caminhos dos apps.');process.exit(1)}
const files=['index.html','componentes.html','manifest.json','DESIGN-SYSTEM.md','AGENTS.md','README.md','icons','assets','tokens','src','documentation'];
function walk(base,rel){const full=p.join(base,rel);return fs.statSync(full).isDirectory()?fs.readdirSync(full).flatMap(n=>walk(base,p.join(rel,n))):[rel]}
const paths=files.flatMap(f=>walk(src,f));
const plan=roots.map(r=>{r=p.resolve(r);if(!fs.existsSync(p.join(r,'package.json')))throw Error('Projeto Node não encontrado: '+r);return p.join(r,'design-system')});
for(const dest of plan)for(const rel of paths){const a=p.join(src,rel),b=p.join(dest,rel);if(fs.existsSync(b)&&!fs.readFileSync(a).equals(fs.readFileSync(b)))throw Error('Arquivo diferente existente, nenhuma cópia iniciada: '+b)}
for(const dest of plan){for(const rel of paths){const a=p.join(src,rel),b=p.join(dest,rel);fs.mkdirSync(p.dirname(b),{recursive:true});fs.copyFileSync(a,b)}console.log('Biblioteca disponível: '+dest)}
