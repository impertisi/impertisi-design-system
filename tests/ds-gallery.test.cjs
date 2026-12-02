const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const h=fs.readFileSync('index.html','utf8');
test('all gallery scripts compile',()=>{for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);});
test('one catalogue with original and extracted demos',()=>{assert.match(h,/ds-original-grid/);assert.match(h,/function DSAdvanced/);assert.match(h,/function DSFilters/);assert.match(h,/location.hash==="#componentes"/);const d=JSON.parse(fs.readFileSync('documentation/components.json'));assert.equal(d.catalog.length,25);assert.equal(d.catalog.filter(x=>x.status==='oficial').length,17);assert.equal(JSON.parse(fs.readFileSync('manifest.json')).icons.length,91);});

test('no separate library banner or navigation link',()=>{assert.doesNotMatch(h,/<a[^>]+href="componentes\.html"/);assert.match(h,/componentes:\(0,o\.jsx\)\(l3,/);assert.match(h,/\(0,o\.jsx\)\(DSAdvanced,\{\}\)/);assert.match(h,/function DSAdvanced\(\)/);});

test('single contextual card and original simulation animation parameters',()=>{const css=fs.readFileSync('src/components/contextual-action-card.css','utf8');assert.match(css,/blur\(5\.5px\)/);assert.match(css,/\.43s cubic-bezier\(\.18,1\.4,\.38,1\)/);assert.match(css,/transition-delay:\.27s/);assert.match(css,/text-transform:uppercase!important/);assert.doesNotMatch(css,/imp-v769-os-card|imp-v772-open-os/);assert.match(css,/calc\(100% - 51px\)/);assert.match(h,/data-ds-contextual/);assert.match(h,/ContextualActionCard\.tsx/);const d=JSON.parse(fs.readFileSync('documentation/components.json'));assert.equal(d.catalog.filter(x=>x.name.startsWith('Card de ações contextuais')).length,1);});


test('advanced gallery mounts the official contextual card and handles clicks and status changes',()=>{
 const start=h.indexOf('function DSAdvanced(){'),end=h.indexOf('function DSFilters(){',start);
 assert.ok(start>=0&&end>start);
 function element(){
  const attrs=new Map(),classes=new Set(),events={},children=new Map();
  return {dataset:{},style:{},events,children,disabled:false,value:'',textContent:'',
   classList:{toggle(k,v){v?classes.add(k):classes.delete(k)},contains:k=>classes.has(k)},
   setAttribute(k,v){attrs.set(k,String(v))},getAttribute:k=>attrs.get(k),removeAttribute:k=>attrs.delete(k),
   addEventListener(k,v){events[k]=v},focus(){},closest(){return null},
   querySelector(s){if(!children.has(s))children.set(s,element());return children.get(s)},
   querySelectorAll(s){return []},replaceChildren(){}};
 }
 const sim=element();sim.dataset.dsContextual='sim';
 sim.querySelector('[data-ds-status]').value='Simulado';
 const root=element();root.querySelectorAll=s=>s==='[data-ds-contextual]'||s==='.ids-contextual'?[sim]:[];
 const host=element();host.shadowRoot=root;
 const context={T:{useRef:()=>({current:host}),useLayoutEffect:fn=>fn()},o:{jsx:()=>null},
 document:{documentElement:{dataset:{theme:'light'}}},MutationObserver:class{observe(){} disconnect(){}},ct(){}};
 vm.runInNewContext(h.slice(start,end)+'\nDSAdvanced();',context);
 for(const item of [sim]){
  const article=item.querySelector('article'),selector=item.querySelector('[data-ds-status]');
  const button=element();button.dataset.dsAction='test';article.querySelectorAll=()=>[button];
  assert.equal(typeof article.events.click,'function');
  article.events.click({target:element()});assert.equal(article.getAttribute('aria-expanded'),'true');assert.equal(button.tabIndex,0);
  article.events.click({target:element()});assert.equal(article.getAttribute('aria-expanded'),'false');assert.equal(button.tabIndex,-1);
  selector.value='Perdido';selector.onchange();
  assert.equal(article.querySelector('.imp-extra-share').dataset.dsAction,'duplicate');assert.equal(article.querySelector('.imp-v735-status').textContent,'PERDIDO');
 }
});

test('only one official contextual layout and uppercase pills',()=>{const start=h.indexOf('  root.innerHTML='),end=h.indexOf(';\n  const sync=',start);const html=JSON.parse(h.slice(start+'  root.innerHTML='.length,end));assert.equal((html.match(/data-ds-contextual="/g)||[]).length,1);assert.doesNotMatch(html,/11 · Card de ações contextuais/);assert.match(html,/class="imp-v735-status">SIMULADO/);const component=fs.readFileSync('src/components/ContextualActionCard.tsx','utf8');assert.match(component,/toLocaleUpperCase/);assert.doesNotMatch(component,/variant:"simulacoes"\|"ordens"/);});

test('contextual card uses approved library SVGs and duplicate swaps to the official icon',()=>{const mapping=JSON.parse(fs.readFileSync('src/components/contextual-action-icons.ts','utf8').match(/export const contextualIcons = (\{[\s\S]*?\}) as const/)[1]);const manifest=JSON.parse(fs.readFileSync('manifest.json'));const ids=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);for(const id of Object.values(mapping)){const entry=manifest.icons.find(x=>x.id===id);assert.ok(entry,id);assert.equal(ids[id].svg.trim(),fs.readFileSync(entry.path,'utf8').trim(),id);}const start=h.indexOf('  root.innerHTML='),end=h.indexOf(';\n  const sync=',start);const html=JSON.parse(h.slice(start+'  root.innerHTML='.length,end));const panel=html.slice(html.indexOf('<h3>10 · Card de ações contextuais</h3>'));for(const key of ['agendar','contato','abandonar','share','edit']){const svg=ids[mapping[key]].svg.trim().replace('<svg','<svg class="'+(['agendar','contato','abandonar'].includes(key)?'imp-v737-official-action-icon ':'')+'ids-contextual-icon" aria-hidden="true" focusable="false"');assert.ok(panel.includes(svg),key);}assert.match(fs.readFileSync('src/components/ContextualActionCard.tsx','utf8'),/ImpertisiIcon name=\{contextualIcons\[item.key\]\}/);});

test('universal share modal uses official icons and intercepts sharing',()=>{const start=h.indexOf('  root.innerHTML='),end=h.indexOf(';\n  const sync=',start);const html=JSON.parse(h.slice(start+'  root.innerHTML='.length,end));assert.match(html,/id="ds-share-modal"/);for(const label of ['Enviar no WhatsApp','Salvar imagem','Salvar PDF'])assert.ok(html.includes(label));assert.match(h,/b.dataset.dsAction==='share'\)\{openShare/);const card=fs.readFileSync('src/components/ContextualActionCard.tsx','utf8');assert.match(card,/if\(action==="share"\)setSharing\(true\)/);assert.match(card,/<ShareModal open=\{sharing\}/);const modal=fs.readFileSync('src/components/ShareModal.tsx','utf8');for(const id of ['social_whatsapp','imagem','PDF','fechar'])assert.ok(modal.includes('"'+id+'"'));});

test('refresh icon mirrored once and synchronized with library and gallery',()=>{const svg=fs.readFileSync('icons/optimized/atualizar.svg','utf8');assert.match(svg,/<g transform="translate\(24 0\) scale\(-1 1\)">/);const data=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);assert.equal(data.atualizar.svg,svg);assert.ok(h.includes(JSON.stringify(data.atualizar.inner).slice(1,-1)));assert.match(h,/function DSRefreshAnimation/);assert.match(fs.readFileSync('src/components/index.tsx','utf8'),/a.icon==="atualizar"\?<RefreshButton/);});
test('refresh completes one turn for fast requests and whole turns for slow or failed requests',async()=>{const code=fs.readFileSync('src/components/refresh-motion.js','utf8').replace('export async function','async function');const run=vm.runInNewContext(code+'\nrunRefreshMotion;');for(const [elapsed,turns,fail] of [[0,1,false],[600,1,false],[2300,4,false],[650,2,true]]){let params,timing,cancelled=false;const animation={currentTime:elapsed,effect:{updateTiming:v=>timing=v},finished:Promise.resolve(),cancel(){cancelled=true}};const icon={animate:(keyframes,opts)=>{params={keyframes,opts};return animation}};const promise=run(icon,()=>{if(fail)throw Error('falha');return 'ok'});if(fail)await assert.rejects(promise,/falha/);else assert.equal(await promise,'ok');assert.equal(params.keyframes[1].transform,'rotate(360deg)');assert.equal(params.opts.duration,600);assert.equal(params.opts.iterations,Infinity);assert.equal(timing.iterations,turns);assert.equal(cancelled,true)}});
test('refresh respects reduced motion',async()=>{const code=fs.readFileSync('src/components/refresh-motion.js','utf8').replace('export async function','async function');const run=vm.runInNewContext(code+'\nrunRefreshMotion;',{matchMedia:()=>({matches:true})});assert.equal(await run({animate(){throw Error('must not animate')}},()=>42),42);});

test('official resources and recovered source bundled without changing icons',()=>{const manifest=JSON.parse(fs.readFileSync('manifest.json'));assert.equal(manifest.icons.length,91);assert.equal(manifest.assets.length,10);for(const asset of manifest.assets){assert.match(fs.readFileSync(asset.path,'utf8'),/<svg/);assert.ok(h.includes(asset.path))}for(const path of manifest.assetOriginals)assert.ok(fs.existsSync(path),path);assert.match(h,/function DSDownloadAssetZip/);assert.match(h,/recursos:\(0,o.jsx\)\(DSAssets/);const crypto=require('node:crypto');for(const [path,sha] of [['assets/originals/logos.svg','73216948f6510094ec30de252a3e5cd20f6caa48'],['assets/originals/pins.svg','39ffbe750c1ac9d65fdc46ea1259fac819eb554e']]){const bytes=fs.readFileSync(path);assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha)} });
