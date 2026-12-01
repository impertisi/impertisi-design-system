'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const COOKIE = '__Host-impertisi-ds';
const TTL = 14 * 24 * 60 * 60;
const LOGIN = "<!doctype html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Impertisi · Design System</title><style>\n:root{color-scheme:light dark;--bg:#F0F5F9;--surface:#fff;--text:#214F66;--muted:#667781;--line:#DFE6E9;--brand:#00759C;--error:#BD3434} @media(prefers-color-scheme:dark){:root{--bg:#0D1316;--surface:#1D272C;--text:#E9EEF0;--muted:#A0B2BC;--line:#28353B;--error:#FF9999}} *{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--text);font:500 14px/1.5 \"Plus Jakarta Sans\",system-ui,sans-serif}.card{width:min(100%,380px);border:1px solid var(--line);background:var(--surface);padding:32px 24px;border-radius:20px;box-shadow:0 12px 40px #00283d12}.brand{text-align:center}.brand svg{display:block;margin:0 auto 16px}.brand h1{font-size:21px;letter-spacing:-.02em;margin:0}.brand p{margin:8px 0 28px;color:var(--muted);font-size:13px}label{display:block;font-weight:650;margin:0 0 7px}.field{display:flex;align-items:center;border:1px solid var(--line);border-radius:12px;overflow:hidden}.field:focus-within{outline:2px solid #00759C;outline-offset:2px}input{min-width:0;width:100%;height:46px;padding:0 12px;border:0;background:transparent;color:inherit;font:inherit;outline:none;font-size:16px}button{font:650 13px/1.4 inherit;cursor:pointer}.show{border:0;background:none;color:var(--muted);padding:12px}.enter{width:100%;margin-top:16px;min-height:46px;border:0;border-radius:12px;background:var(--brand);color:#fff;font-size:14px;font-weight:650}.error{color:var(--error);font-size:13px}.foot{text-align:center;margin:22px 0 0;color:var(--muted);font-size:11px}</style></head><body><main class=\"card\"><div class=\"brand\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"950 5380 2000 2860\" width=\"54\" height=\"76\" aria-label=\"Impertisi\" role=\"img\" fill=\"#00759C\"><path d=\"M1985.75 5977.16c8.14,15.78 31.95,43.54 42.99,57.75 13.87,17.85 26.89,34.87 42.13,54.95 28.12,37.06 55.58,73.76 83.71,113.95 161.39,230.58 337.52,544.46 341.66,840.66 2.49,178.19 -58.23,309.61 -184.49,407.66 -35.55,27.61 -80.85,50.94 -130.2,67.47 -110.75,37.08 -230.47,40.84 -348.63,12.68 -80.39,-19.16 -201.15,-76.54 -259.07,-133.47 -33.38,-32.82 -63.99,-61.34 -92.33,-105.28 -26.24,-40.66 -47.69,-80.6 -65.73,-131.89 -35.66,-101.39 -44.46,-234.51 -26.23,-351.67 33.2,-213.33 131.82,-402.05 230.65,-557.04 24.93,-39.12 56.12,-80.56 82.85,-114.8l45.04 -55.32c31.27,-41.74 80.67,-90.83 115.83,-130.52 30.68,-34.63 89.51,-91.51 120.98,-122.26 34.34,-33.55 64.45,-65.45 97.24,-100.42 14.54,-15.51 44.08,-34.39 18.4,-61.48l-213.19 -227.87c-8.84,-9.89 -11.17,-16.74 -28.44,-18.37 -6.87,10.18 -5.58,10.29 -14.08,18.69l-105.07 120.02c-6.85,8.12 -6.77,9.15 -15.35,18.03 -57.61,59.61 -264.7,340.01 -316,416.78 -134.97,201.97 -263.92,413.68 -349.16,675.75 -92.42,284.18 -119.02,590.26 25.79,845.58 19.67,34.67 54.01,86.61 79.94,114.77 17.54,19.04 42.93,48.76 62.39,65.21 139.95,118.29 273.16,191.56 476.18,226.15 311.87,53.13 611.64,-17.94 828.29,-159.34 56.33,-36.77 95.2,-72.3 141.54,-116.89 21.88,-21.05 40.45,-39.92 60.17,-67.43 300.46,-419.22 156.84,-853.37 -65.01,-1256.74 -29.71,-54.01 -65.66,-107.99 -98.37,-160.06 -32.06,-51.05 -68.42,-100.99 -104.82,-150.61l-84.65 -106.95c-8.42,-11.08 -20.73,-25.15 -29.5,-34.27 -28.15,-29.26 -19.42,-32.25 -43.68,-53.71 -21.47,-19 -47.48,-69.53 -75.15,-82.69 -22.85,11.42 -47.86,42.41 -65.12,59.26 -23.46,22.91 -37.97,41.16 -59.16,62.49 -22.89,23.04 -112.08,95.08 -122.35,121.23z\"/><path d=\"M1014.23 7447.71c-7.82,148.29 75.39,344.46 169,460.26 48.15,59.57 60.77,68.34 115.67,115.71 183.36,158.24 463.16,221.48 760.21,202.71 262.12,-16.56 502.25,-151.11 634.88,-282.42 157.16,-155.59 260.32,-416.86 233.73,-645.95 -0.89,-7.64 -2.45,-16 -3.49,-22.84 -9.66,8.29 -10.41,22.66 -13.75,39.94 -16.91,87.47 -48.28,178.56 -97.66,252.1 -58.72,87.47 -68.44,95.46 -136.22,164.67 -67.91,69.36 -218.73,156.14 -309.71,192.07 -219.25,86.57 -452.77,109.78 -685.9,61.09 -169.23,-35.35 -344.02,-115.14 -467.41,-234.92 -79.59,-77.27 -118.18,-127.97 -166.28,-235.06 -5.32,-11.84 -9.86,-22.25 -14.78,-33.96 -2.39,-5.71 -4.73,-11.35 -7.14,-17.05 -0.34,-0.82 -3.39,-7.57 -3.98,-8.47 -5.14,-7.9 0.38,-1.97 -7.17,-7.88z\"/></svg><h1>Design System</h1><p>Biblioteca oficial da Impertisi</p></div>{{ERROR}}<form action=\"/login\" method=\"post\"><label for=\"password\">Senha de acesso</label><div class=\"field\"><input id=\"password\" type=\"password\" name=\"password\" autocomplete=\"current-password\" maxlength=\"256\" required><button class=\"show\" type=\"button\" aria-controls=\"password\" aria-pressed=\"false\" id=\"toggle\">Mostrar</button></div><button class=\"enter\" type=\"submit\">Entrar</button></form><p class=\"foot\">Acesso restrito · Impertisi</p></main><script>document.getElementById('toggle').addEventListener('click',function(){var p=document.getElementById('password');var show=p.type==='password';p.type=show?'text':'password';this.textContent=show?'Ocultar':'Mostrar';this.setAttribute('aria-pressed',String(show));});</script></body></html>";
const logout = '<div style="display:flex;justify-content:flex-end;padding:5px 16px;background:#00759C"><form method="post" action="/logout" style="margin:0"><button style="border:0;background:transparent;color:white;font:600 12px system-ui;cursor:pointer;padding:6px" type="submit">Sair</button></form></div>';
function digest(v) { return crypto.createHash('sha256').update(v).digest(); }
function sign(value, secret) { return crypto.createHmac('sha256', secret).update('impertisi-ds/session/v1:'+value).digest('base64url'); }
function issue(secret) {
  const data = String(Math.floor(Date.now()/1000)+TTL)+'.'+crypto.randomBytes(24).toString('base64url');
  return data+'.'+sign(data, secret);
}
function equal(a,b) { return crypto.timingSafeEqual(digest(a),digest(b)); }
function authenticated(req, secret) {
  const token=(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if(!token || !/^\d{10,12}\.[A-Za-z0-9_-]{32}\.[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const [exp,nonce,mac]=token.split('.');
  const now=Math.floor(Date.now()/1000);
  return Number(exp)>now && Number(exp)<=now+TTL && equal(mac,sign(exp+'.'+nonce,secret));
}
function cookie(value,age){return COOKIE+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict';}
function headers(res) {
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('CDN-Cache-Control','no-store');
  res.setHeader('Vercel-CDN-Cache-Control','no-store');
  res.setHeader('Vary','Cookie');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  // Preserve Origin for same-origin HTML form POSTs, without leaking referrers externally.
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
}
function send(res,code,body,type='text/html; charset=utf-8'){res.statusCode=code;res.setHeader('Content-Type',type);res.end(body);}
function redirect(res,loc){res.statusCode=303;res.setHeader('Location',loc);res.end();}
function sameOrigin(req) {
  try { const origin=new URL(req.headers.origin);return origin.protocol==='https:' && origin.host===req.headers.host && req.headers['sec-fetch-site']!=='cross-site'; } catch { return false; }
}
function login(res,status,error=''){send(res,status,LOGIN.replace('{{ERROR}}',error?'<p class="error" role="alert">'+error+'</p>':''));}
function getPassword(req) {
  const b=req.body;
  if(typeof b==='string' && b.length<=4096) return new URLSearchParams(b).get('password');
  if(b && typeof b==='object' && !Buffer.isBuffer(b)) return b.password;
  return null;
}
module.exports=function handler(req,res) {
  headers(res);
  // No default password. Missing configuration fails closed.
  const accessPassword=process.env.DS_ACCESS_PASSWORD;
  const signingKey=process.env.DS_SESSION_KEY;
  if(typeof accessPassword!=='string'||accessPassword.length<8||accessPassword.length>256||typeof signingKey!=='string'||! /^[A-Za-z0-9_-]{43}$/.test(signingKey)||Buffer.from(signingKey,'base64url').length!==32)return send(res,503,'Acesso ainda não configurado.','text/plain; charset=utf-8');
  // Domain-separated derivation: rotating either setting revokes existing sessions.
  const secret=crypto.createHmac('sha256',Buffer.from(signingKey,'base64url')).update('impertisi-ds/password/v2:').update(accessPassword).digest();
  const view=req.query?.view;
  if(!['home','components','login','logout','missing'].includes(view))return send(res,404,'Não encontrado.','text/plain; charset=utf-8');
  const signed=authenticated(req,secret);
  if(view==='login'){
    if(req.method==='GET')return signed?redirect(res,'/'):login(res,200);
    if(req.method!=='POST')return send(res,405,'Método não permitido.','text/plain; charset=utf-8');
    if(!sameOrigin(req))return send(res,403,'Acesso negado.','text/plain; charset=utf-8');
    if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/x-www-form-urlencoded'))return send(res,415,'Formato não permitido.','text/plain; charset=utf-8');
    const password=getPassword(req);
    if(typeof password!=='string'||password.length>256||!equal(password,accessPassword))return login(res,401,'Senha incorreta.');
    res.setHeader('Set-Cookie',cookie(issue(secret),TTL));return redirect(res,'/');
  }
  if(view==='logout'){
    if(req.method!=='POST'||!sameOrigin(req))return send(res,403,'Acesso negado.','text/plain; charset=utf-8');
    res.setHeader('Set-Cookie',cookie('',0));return redirect(res,'/login');
  }
  if(!signed)return redirect(res,'/login');
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,'Método não permitido.','text/plain; charset=utf-8');
  if(view==='missing')return send(res,404,'Não encontrado.','text/plain; charset=utf-8');
  try {
    if(view==='components')return redirect(res,'/#componentes');
    const file='index.html';
    const html=fs.readFileSync(path.join(process.cwd(),file),'utf8').replace(/<body(?:\s[^>]*)?>/i,m=>m+logout);
    return send(res,200,req.method==='HEAD'?'':html);
  }catch{return send(res,503,'Biblioteca temporariamente indisponível.','text/plain; charset=utf-8');}
};
