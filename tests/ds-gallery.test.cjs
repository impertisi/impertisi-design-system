const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const h=fs.readFileSync('index.html','utf8');
test('all gallery scripts compile',()=>{for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);});
test('one catalogue with original and extracted demos',()=>{assert.match(h,/ds-original-grid/);assert.match(h,/function DSAdvanced/);assert.match(h,/function DSFilters/);assert.match(h,/\["#componentes","#recursos"\]\.includes\(location\.hash\)/);const d=JSON.parse(fs.readFileSync('documentation/components.json'));assert.equal(d.catalog.length,26);assert.equal(d.catalog.filter(x=>x.status==='oficial').length,18);assert.equal(JSON.parse(fs.readFileSync('manifest.json')).icons.length,171);});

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

test('official resources and recovered source bundled without changing icons',()=>{const manifest=JSON.parse(fs.readFileSync('manifest.json'));assert.equal(manifest.icons.length,171);assert.equal(manifest.assets.length,18);for(const asset of manifest.assets){assert.match(fs.readFileSync(asset.path,'utf8'),/<svg/);assert.ok(h.includes(asset.path))}for(const path of manifest.assetOriginals)assert.ok(fs.existsSync(path),path);assert.match(h,/function DSDownloadAssetZip/);assert.match(h,/recursos:\(0,o.jsx\)\(DSAssets/);const crypto=require('node:crypto');for(const [path,sha] of [['assets/originals/logos.svg','73216948f6510094ec30de252a3e5cd20f6caa48'],['assets/originals/pins.svg','39ffbe750c1ac9d65fdc46ea1259fac819eb554e']]){const bytes=fs.readFileSync(path);assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),sha)} });

test('downloaded resource ZIP includes exact archived bytes and all entries',async()=>{const begin=h.indexOf('const DSAssetFiles='),end=h.indexOf('function DSAssets(){',begin);let zip;const ctx={TextEncoder,Uint8Array,DataView,Blob,URL:{createObjectURL:b=>{zip=b;return 'blob:demo'},revokeObjectURL(){}},document:{createElement:()=>({click(){}})},setTimeout(){}};vm.runInNewContext(h.slice(begin,end)+'\nDSDownloadAssetZip();',ctx);const bytes=Buffer.from(await zip.arrayBuffer());let pos=0,count=0;while(bytes.readUInt32LE(pos)===0x04034b50){const len=bytes.readUInt32LE(pos+18),nameLen=bytes.readUInt16LE(pos+26),extra=bytes.readUInt16LE(pos+28),name=bytes.subarray(pos+30,pos+30+nameLen).toString(),start=pos+30+nameLen+extra;assert.deepEqual(bytes.subarray(start,start+len),fs.readFileSync(name),name);pos=start+len;count++;}assert.equal(bytes.readUInt32LE(pos),0x02014b50);assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50);assert.equal(bytes.readUInt16LE(bytes.length-12),count);assert.equal(count,28);});

test('new commercial conditions and eligibility icons preserve source geometry and sync gallery',()=>{const m=JSON.parse(fs.readFileSync('manifest.json'));const icons=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);const start=h.indexOf('var he=[')+'var he='.length,end=h.indexOf(';var o=bn(jc())',start),gallery=JSON.parse(h.slice(start,end));assert.equal(gallery.length,171);for(const id of ['condicoes_comerciais','elegibilidade']){const a=m.icons.find(x=>x.id===id),b=gallery.find(x=>x.id===id);assert.equal(a.cat,'Gestão');assert.equal(b.svg,fs.readFileSync(a.path,'utf8'));assert.equal(icons[id].svg,b.svg);assert.match(fs.readFileSync('icons/originals/'+a.file,'utf8'),/stroke-width="42.33"/);assert.match(b.svg,/stroke-width="1.5"/);}});

test('payment artwork retains exact original group geometry and colors',()=>{const crypto=require('node:crypto'),m=JSON.parse(fs.readFileSync('manifest.json'));const raw=fs.readFileSync('assets/originals/cartoes.svg');assert.equal(crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),'cb9b5f56968679ac0eea181ee8fc7cbaf76ee0f3');const source=raw.toString('utf8').replace(/\r\n/g,'\n');const payment=m.assets.filter(a=>a.category==='Formas de pagamento');assert.equal(payment.length,8);for(const asset of payment){const svg=fs.readFileSync(asset.path,'utf8');const group=svg.match(/<g id="_\d+">[\s\S]*<\/g>/)[0];assert.ok(source.includes(group),asset.id);assert.equal(svg.match(/<defs>[\s\S]*?<\/defs>/)[0],source.match(/<defs>[\s\S]*?<\/defs>/)[0]);}assert.match(h,/"Ilustrações do Equipe","Formas de pagamento"\]\.map/);});

test('official WhatsApp update preserves solid handset and exact source paths',()=>{const original=fs.readFileSync('icons/originals/social_whatsapp.svg','utf8');const svg=fs.readFileSync('icons/optimized/social_whatsapp.svg','utf8');assert.match(original,/M6037\.98 13019\.46/);assert.match(original,/M5913\.69 13360\.18/);assert.match(svg,/<path fill="currentColor" stroke="none" fill-rule="evenodd"/);assert.match(svg,/stroke-width="1.5"/);const icons=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);assert.equal(icons.social_whatsapp.svg,svg);const start=h.indexOf('var he=[')+'var he='.length,end=h.indexOf(';var o=bn(jc())',start);const gallery=JSON.parse(h.slice(start,end));assert.equal(gallery.find(x=>x.id==='social_whatsapp').svg,svg);const hs=h.indexOf('  root.innerHTML='),he=h.indexOf(';\n  const sync=',hs);const panel=JSON.parse(h.slice(hs+'  root.innerHTML='.length,he));assert.ok(panel.includes(icons.social_whatsapp.inner));assert.ok(!h.includes('M8.58498 7.21152'));assert.equal(gallery.length,171);});

test('PDF update preserves filled lettering and synchronizes gallery and share modal',()=>{const original=fs.readFileSync('icons/originals/PDF.svg','utf8');const svg=fs.readFileSync('icons/optimized/PDF.svg','utf8');assert.match(original,/M5533\.1 5715\.5/);assert.match(original,/M5591\.88 5990\.37/);assert.match(svg,/<path fill="currentColor" stroke="none" fill-rule="nonzero"/);assert.match(svg,/stroke-width="1.5"/);const icons=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);assert.equal(icons.PDF.svg,svg);const start=h.indexOf('var he=[')+'var he='.length,end=h.indexOf(';var o=bn(jc())',start);const gallery=JSON.parse(h.slice(start,end));assert.equal(gallery.find(x=>x.id==='PDF').svg,svg);const hs=h.indexOf('  root.innerHTML='),he=h.indexOf(';\n  const sync=',hs);const panel=JSON.parse(h.slice(hs+'  root.innerHTML='.length,he));assert.ok(panel.includes(icons.PDF.inner));assert.ok(!h.includes('M6.995 3.493'));assert.equal(gallery.length,171);});

test('V3.4.1 official compact layered submenu is synchronized with the catalogue and gallery',()=>{
 const d=JSON.parse(fs.readFileSync('documentation/components.json'));
 assert.equal(d.version,'3.4.1');
 assert.equal(d.catalog.filter(x=>x.name==='Header com submenu segmentado'&&x.status==='oficial').length,1);
 const ts=fs.readFileSync('src/components/index.tsx','utf8'),css=fs.readFileSync('src/components/components.css','utf8');
 assert.match(ts,/export function LayeredSubmenu/);
 assert.ok(ts.includes('aria-pressed={option.id===value}'));
 assert.ok(ts.includes('onClick={()=>onChange(option.id)}'));
 assert.ok(ts.includes('{submenu&&submenu.options.length>0&&<LayeredSubmenu {...submenu}/>}'));
 assert.match(css,/\.ids-layered-submenu-host\{height:38px/);
 assert.match(css,/\.ids-layered-submenu\{[^}]*height:32px[^}]*background:#00658A[^}]*border-radius:8px/);
 assert.match(css,/\.ids-layered-submenu>button\{[^}]*height:26px[^}]*border-radius:5px/);
 assert.match(css,/\.ids-layered-submenu>button\[aria-pressed=true\]\{background:#007FA6;color:#fff;font-weight:600\}/);
 assert.match(css,/\.ids-layered-submenu>button:focus-visible/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.ids-ui \.ids-layered-submenu>button\{transition:none\}/);
 const demo=h.match(/<div data-ds-submenu-demo[\s\S]*?<\/div>/)[0];
 assert.equal((demo.match(/aria-pressed="true"/g)||[]).length,1);
 for(const label of ['Clientes','Equipes','Parceiros'])assert.ok(demo.includes('>'+label+'</button>'),label);
 assert.ok(demo.includes("active?'#007FA6':'transparent'"));
});
test('both approved PIN icons are synchronized across manifest, registry and gallery',()=>{
 const m=JSON.parse(fs.readFileSync('manifest.json'));
 const registry=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);
 const start=h.indexOf('var he=[')+'var he='.length,end=h.indexOf(';var o=bn(jc())',start),gallery=JSON.parse(h.slice(start,end));
 for(const id of ['pin-on','pin-off']){
  const a=m.icons.find(x=>x.id===id);assert.ok(a,id);
  assert.equal(a.cat,'Gestão');
  const svg=fs.readFileSync(a.path,'utf8');
  assert.equal(registry[id].svg,svg);
  assert.equal(gallery.find(x=>x.id===id).svg,svg);
 }
 assert.equal(new Set(m.icons.map(x=>x.id)).size,171);
});

test('ATT3 synchronizes all four icons',()=>{const m=JSON.parse(fs.readFileSync('manifest.json'));const data=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);const gallery=JSON.parse(h.slice(h.indexOf('var he=[')+7,h.indexOf(';var o=bn(jc())')));for(const id of ['PDF','CSV','extrato','pix2']){const icon=m.icons.find(x=>x.id===id);const svg=fs.readFileSync(icon.path,'utf8');assert.equal(data[id].svg,svg);assert.equal(gallery.find(x=>x.id===id).svg,svg);assert.ok(svg.includes(data[id].inner))}});


test('V3.4.4 product icons sync and preserve category relationships',()=>{
 const manifest=JSON.parse(fs.readFileSync('manifest.json'));const registry=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);const gallery=JSON.parse(h.slice(h.indexOf('var he=[')+7,h.indexOf(';var o=bn(jc())')));
 const products=manifest.icons.filter(i=>i.kind==='product'||i.kind==='variation'||i.kind==='size');assert.equal(products.length,71);assert.equal(products.filter(i=>i.kind==='product').length,31);assert.equal(products.filter(i=>i.kind==='variation').length,37);assert.equal(products.filter(i=>i.kind==='size').length,3);assert.equal(new Set(manifest.icons.map(i=>i.id)).size,171);
 for(const i of products){const svg=fs.readFileSync(i.path,'utf8');assert.equal(registry[i.id].svg,svg);assert.equal(gallery.find(x=>x.id===i.id).svg,svg);assert.ok(svg.includes('viewBox="0 0 24 24"'));assert.ok(svg.includes('currentColor'));assert.ok(!svg.includes('<text'));assert.ok(fs.existsSync('icons/originals/'+i.file));if(i.kind==='variation')assert.ok(products.some(p=>p.kind==='product'&&p.id===i.parent),i.id);}
 for(const id of ['sofa_comum','poltrona_comum','poltrona_ornamental','cadeira_comum','cadeira_ornamental']) assert.ok(products.some(i=>i.id===id));
 for(const path of ['documentation/originals/icones-calculadora-principais.svg','documentation/originals/icones-calculadora-variacoes.svg']) assert.ok(fs.existsSync(path));
});

test('V3.4.5 product coordinates and numeric stroke fallbacks are renderer independent',()=> {
 const m=JSON.parse(fs.readFileSync('manifest.json'));assert.equal(m.version,'3.4.8');
 const gallery=JSON.parse(h.slice(h.indexOf('var he=[')+7,h.indexOf(';var o=bn(jc())')));
 for(const p of m.icons.filter(i=>i.kind)){
  const svg=fs.readFileSync(p.path,'utf8');
  assert.doesNotMatch(svg,/transform="|stroke-width:calc\(/);
  assert.match(svg,/currentColor/);
  const entry=gallery.find(i=>i.id===p.id);
  assert.deepEqual(entry.productStrokeWidths,Array.from(svg.matchAll(/stroke-width:var\(--ds-product-stroke-\d+, ([\d.]+)\)/g),m=>Number(m[1])));
  for(const v of entry.productStrokeWidths)assert.ok(Number.isFinite(v)&&v>0&&v<2);
 }
});

test('V3.4.6 payment method icons are synchronized with official SVGs',()=>{
 const manifest=JSON.parse(fs.readFileSync('manifest.json'));
 const data=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);
 const gallery=JSON.parse(h.slice(h.indexOf('var he=[')+7,h.indexOf(';var o=bn(jc())')));
 for(const id of ['dinheiro','transferencia']){
  const item=manifest.icons.find(x=>x.id===id);assert.equal(item.cat,'Financeiro');
  const svg=fs.readFileSync(item.path,'utf8');assert.equal(data[id].svg,svg);assert.equal(gallery.find(x=>x.id===id).svg,svg);assert.ok(svg.includes(data[id].inner));assert.match(svg,/stroke-width="1.5"/);assert.match(svg,/currentColor/);assert.doesNotMatch(svg,/transform=/);
 }
 assert.ok(fs.existsSync('documentation/originals/att5.svg'));
});

test('V3.4.7 card artwork syncs while Pix uses pix2',()=>{const data=JSON.parse(fs.readFileSync('src/icons.data.ts','utf8').match(/export const icons = (\{[\s\S]*\}) as const;/)[1]);const gallery=JSON.parse(h.slice(h.indexOf('var he=[')+7,h.indexOf(';var o=bn(jc())')));for(const id of ['pagamentos','pix2']){assert.equal(data[id].svg,fs.readFileSync('icons/optimized/'+id+'.svg','utf8'));assert.equal(gallery.find(x=>x.id===id).svg,data[id].svg)}assert.match(data.pagamentos.svg,/<line/);assert.match(fs.readFileSync('icons/originals/pagamentos.svg','utf8'),/M4579.18 1824.25/);});

 test('V3.4.8 dropdown rule',()=>{const m=JSON.parse(fs.readFileSync('manifest.json'));assert.equal(m.layout.gestao.dropdown.maxVisibleOptions,6);assert.match(h,/id="gestao-listas-suspensas"/);assert.match(h,/\.ids-six-options::-webkit-scrollbar/);assert.match(h,/max-height: min\(238px, 40dvh\)/);});
