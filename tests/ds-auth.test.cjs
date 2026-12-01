const test=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/ds.js');
const secret='test-1234';
const key=Buffer.alloc(32,17).toString('base64url');
process.env.DS_SESSION_KEY=key;
process.env.DS_ACCESS_PASSWORD=secret;
function call(view,method='GET',opts={}){
 const headers={'host':'ds.test','origin':'https://ds.test','content-type':'application/x-www-form-urlencoded',...opts.headers};
 const r={statusCode:0,headers:{},body:'',setHeader(k,v){this.headers[k]=v},end(b){this.body=b||''}};
 handler({method,query:{view},headers,body:opts.body},r);return r;
}
test('server fails closed without secret',()=>{delete process.env.DS_ACCESS_PASSWORD;assert.equal(call('home').statusCode,503);process.env.DS_ACCESS_PASSWORD=secret;});
test('both galleries require login',()=>{for(const v of ['home','components','missing']){const r=call(v);assert.equal(r.statusCode,303);assert.equal(r.headers.Location,'/login');assert.match(r.headers['Cache-Control'],/no-store/);}});
test('invalid password and cross-origin blocked',()=>{assert.equal(call('login','POST',{body:{password:'wrong'}}).statusCode,401);assert.equal(call('login','POST',{headers:{origin:'https://other.test'},body:{password:secret}}).statusCode,403);});
test('session signs and authenticates both galleries, logout clears cookie',()=>{const r=call('login','POST',{body:{password:secret}});assert.equal(r.statusCode,303);const set=r.headers['Set-Cookie'];assert.match(set,/HttpOnly; Secure; SameSite=Strict/);const cookie=set.split(';')[0];const p=call('home','GET',{headers:{cookie}});assert.equal(p.statusCode,200);assert.match(p.body,/action="\/logout"/);const legacy=call('components','GET',{headers:{cookie}});assert.equal(legacy.statusCode,303);assert.equal(legacy.headers.Location,'/#componentes');assert.equal(call('home','GET',{headers:{cookie:cookie+'x'}}).statusCode,303);assert.match(call('logout','POST',{headers:{cookie}}).headers['Set-Cookie'],/Max-Age=0/);});
test('unknown view cannot serve a file',()=>{assert.equal(call('../README.md').statusCode,404);});

test('requires independent 32-byte key and minimum 8-character password',()=>{delete process.env.DS_SESSION_KEY;assert.equal(call('login').statusCode,503);process.env.DS_SESSION_KEY='too-short';assert.equal(call('home').statusCode,503);process.env.DS_SESSION_KEY=key;process.env.DS_ACCESS_PASSWORD='1234567';assert.equal(call('login').statusCode,503);process.env.DS_ACCESS_PASSWORD=secret;assert.equal(call('login').statusCode,200);});
test('password rotation invalidates signed session and 8-character password is accepted',()=>{process.env.DS_ACCESS_PASSWORD='abcd1234';const r=call('login','POST',{body:{password:'abcd1234'}});assert.equal(r.statusCode,303);const cookie=r.headers['Set-Cookie'].split(';')[0];assert.equal(call('home','GET',{headers:{cookie}}).statusCode,200);process.env.DS_ACCESS_PASSWORD=secret;assert.equal(call('home','GET',{headers:{cookie}}).statusCode,303);});
test('session key rotation invalidates signed session',()=>{const r=call('login','POST',{body:{password:secret}});const cookie=r.headers['Set-Cookie'].split(';')[0];process.env.DS_SESSION_KEY=Buffer.alloc(32,18).toString('base64url');assert.equal(call('home','GET',{headers:{cookie}}).statusCode,303);process.env.DS_SESSION_KEY=key;});

test('login form retains same-origin Origin and rejects null origin',()=>{const r=call('login');assert.equal(r.statusCode,200);assert.equal(r.headers['Referrer-Policy'],'same-origin');assert.equal(call('login','POST',{headers:{origin:'null'},body:{password:secret}}).statusCode,403);assert.equal(call('login','POST',{body:{password:secret}}).statusCode,303);});
