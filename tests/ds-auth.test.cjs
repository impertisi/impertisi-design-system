const test=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/ds.js');
const secret='test-only-'+ 'a'.repeat(32);
function call(view,method='GET',opts={}){
 const headers={'host':'ds.test','origin':'https://ds.test','content-type':'application/x-www-form-urlencoded',...opts.headers};
 const r={statusCode:0,headers:{},body:'',setHeader(k,v){this.headers[k]=v},end(b){this.body=b||''}};
 handler({method,query:{view},headers,body:opts.body},r);return r;
}
test('server fails closed without secret',()=>{delete process.env.DS_ACCESS_SECRET;assert.equal(call('home').statusCode,503);process.env.DS_ACCESS_SECRET=secret;});
test('both galleries require login',()=>{for(const v of ['home','components','missing']){const r=call(v);assert.equal(r.statusCode,303);assert.equal(r.headers.Location,'/login');assert.match(r.headers['Cache-Control'],/no-store/);}});
test('invalid password and cross-origin blocked',()=>{assert.equal(call('login','POST',{body:{password:'wrong'}}).statusCode,401);assert.equal(call('login','POST',{headers:{origin:'https://other.test'},body:{password:secret}}).statusCode,403);});
test('session signs and authenticates both galleries, logout clears cookie',()=>{const r=call('login','POST',{body:{password:secret}});assert.equal(r.statusCode,303);const set=r.headers['Set-Cookie'];assert.match(set,/HttpOnly; Secure; SameSite=Strict/);const cookie=set.split(';')[0];for(const v of ['home','components']){const p=call(v,'GET',{headers:{cookie}});assert.equal(p.statusCode,200);assert.match(p.body,/action="\/logout"/);}assert.equal(call('home','GET',{headers:{cookie:cookie+'x'}}).statusCode,303);assert.match(call('logout','POST',{headers:{cookie}}).headers['Set-Cookie'],/Max-Age=0/);});
test('unknown view cannot serve a file',()=>{assert.equal(call('../README.md').statusCode,404);});
