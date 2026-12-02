import { DurableObject } from 'cloudflare:workers';
import '../short-share-validation.js';
const {validate,MAX_BYTES}=globalThis.ShortShareValidation;
const ORIGIN='https://kyakkou2345.github.io';
const ID=/^[A-Za-z0-9_-]{12}$/;
const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
async function body(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')) throw Error('JSON required');
  if(Number(req.headers.get('Content-Length'))>MAX_BYTES) throw Error('Too large');
  const reader=req.body?.getReader(); if(!reader) throw Error('Missing body');
  let n=0; const parts=[];
  while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>MAX_BYTES){await reader.cancel();throw Error('Too large');}parts.push(value);}
  const bytes=new Uint8Array(n);let pos=0;for(const p of parts){bytes.set(p,pos);pos+=p.length;}
  return validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
}
const hex=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const idFor=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(9)))).replace(/\+/g,'-').replace(/\//g,'_');
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const LOCAL_ORIGINS = new Set(['http://127.0.0.1:5500','http://localhost:5500','http://127.0.0.1:8767']);
export default {async fetch(req,env){
  const origin=req.headers.get('Origin');
  const response=await handleRequest(req,env);
  if(!LOCAL_ORIGINS.has(origin))return response;
  const h=new Headers(response.headers);
  h.set('Access-Control-Allow-Origin',origin);
  h.append('Vary','Origin');
  return new Response(response.body,{status:response.status,headers:h});
}};
async function handleRequest(req,env){
  const u=new URL(req.url),ip=req.headers.get('CF-Connecting-IP');
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==ORIGIN&&req.headers.get('Origin')!==u.origin&&!LOCAL_ORIGINS.has(req.headers.get('Origin'))) return json({error:'Origin not allowed'},403);
  if(req.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(u.pathname==='/api/health'&&req.method==='GET') return json({ok:true});
  const match=/^\/api\/share\/([A-Za-z0-9_-]{12})$/.exec(u.pathname);
  if(!(req.method==='POST'&&u.pathname==='/api/share')&&!(req.method==='GET'&&match))return json({error:'Not found'},404);
  if(!ip)return json({error:'Missing client address'},400);
  try{
    const limiter=req.method==='POST'?env.POST_LIMIT:env.READ_LIMIT;
    if(!(await limiter.limit({key:ip})).success)return json({error:'アクセスが多すぎます。少し待ってください。'},429);
    const db=env.SHARE_STORE.get(env.SHARE_STORE.idFromName('shares-v1'));
    if(match)return await db.fetch('https://internal/read/'+match[1]);
    let payload;try{payload=await body(req);}catch{return json({error:'共有データが不正、または64KBを超えています。'},400);}
    const day=new Date().toISOString().slice(0,10);
    const ipHash=await digest(day+'|'+ip);
    const data=canonical(payload);
    const hash=await digest(data);
    return await db.fetch('https://internal/write',{method:'POST',body:JSON.stringify({day,ipHash,data,hash})});
  }catch{return json({error:'共有サービスを利用できません。'},503);}
}
export class ShareStore extends DurableObject {
  constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS shares (id TEXT PRIMARY KEY, hash TEXT UNIQUE NOT NULL, data TEXT NOT NULL, bytes INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS quota (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(day,ip))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS totals (key TEXT PRIMARY KEY, n INTEGER NOT NULL)');
  }
  async fetch(req){
    const u=new URL(req.url),id=u.pathname.split('/').pop();
    if(req.method==='GET'&&u.pathname.startsWith('/read/')&&ID.test(id)){
      const row=this.sql.exec('SELECT data FROM shares WHERE id=?',id).toArray()[0];
      return row?new Response(row.data,{headers:{...headers,'Content-Type':'application/json; charset=utf-8'}}):json({error:'共有データが見つかりません。'},404);
    }
    if(req.method!=='POST'||u.pathname!=='/write')return json({error:'Not found'},404);
    const {day,ipHash,data,hash}=await req.json();
    const bytes=new TextEncoder().encode(data).length;
    if(bytes>MAX_BYTES)return json({error:'Too large'},400);
    return this.ctx.storage.transactionSync(()=>{
      const existing=this.sql.exec('SELECT id FROM shares WHERE hash=?',hash).toArray()[0];
      if(existing)return json({id:existing.id,reused:true});
      const ipCount=this.sql.exec('SELECT n FROM quota WHERE day=? AND ip=?',day,ipHash).toArray()[0]?.n??0;
      if(ipCount>=20)return json({error:'新規共有は1日20回までです（UTC基準）。'},429);
      const daily=this.sql.exec('SELECT n FROM quota WHERE day=? AND ip=?',day,'*').toArray()[0]?.n??0;
      if(daily>=500)return json({error:'本日の共有上限に達しました。'},429);
      const used=this.sql.exec("SELECT n FROM totals WHERE key='bytes'").toArray()[0]?.n??0;
      if(used+bytes>100*1024*1024)return json({error:'共有サービスの保存容量上限に達しました。'},503);
      let id=idFor();while(this.sql.exec('SELECT id FROM shares WHERE id=?',id).toArray().length)id=idFor();
      this.sql.exec('INSERT INTO shares VALUES(?,?,?,?)',id,hash,data,bytes);
      for(const ip of [ipHash,'*'])this.sql.exec('INSERT INTO quota VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1',day,ip);
      this.sql.exec("INSERT INTO totals VALUES('bytes',?) ON CONFLICT(key) DO UPDATE SET n=n+excluded.n",bytes);
      this.sql.exec('DELETE FROM quota WHERE day < ?',day);
      return json({id,reused:false},201);
    });
  }
}
