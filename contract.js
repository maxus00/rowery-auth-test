/*
 * maxus00labs local interoperability envelope, version 1.
 * UI must obtain explicit preview/confirmation; this module has no side effects.
 */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else Object.defineProperty(root,"InstructionsContract",{value:api,writable:false,configurable:false});})(globalThis,function(){
  "use strict";
  const KIND="maxus00labs.instructions.request", VERSION=1, LIMIT_BYTES=4096;
  const SOURCES=Object.freeze(["kitchen","bikes","guitar","instructions"]);
  const INTENTS=Object.freeze(["find-manual","ask-topic"]);
  const DEVICES=Object.freeze(["kitchen_appliance","bike_component","guitar_equipment","household","other"]);
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const dateRE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  const safeObj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
  const own=(x,k)=>Object.hasOwn(x,k);
  function exact(o,required,allowed=required){return safeObj(o)&&required.every(k=>own(o,k))&&Object.keys(o).every(k=>allowed.includes(k));}
  function fail(code){throw new Error(code);}
  function publicText(x,limit){
    if(typeof x!=="string")fail("INVALID_QUERY_TEXT");
    const s=x.normalize("NFC").trim().replace(/ +/g," ");
    if(s.length<1||s.length>limit||/[<>{}\[\]\\\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/u.test(s))fail("INVALID_QUERY_TEXT");
    // Prevent typical accidental identifiers and URLs. This is intentionally conservative,
    // not a claim that arbitrary private content is automatically detected.
    if(/(?:https?:|file:|data:|www\.|[\w.+-]+@[\w.-]+|\b\d(?:[ -]?\d){8,}\b|\b(?:serial|s\/n|vin|imei|pesel|gps|numer\s+seryjny|adres|invoice|faktura)\b|\b[-+]?\d{1,3}\.\d{4,}\s*[,;]\s*[-+]?\d{1,3}\.\d{4,})/iu.test(s))fail("POSSIBLE_PRIVATE_DATA");
    return s;
  }
  function validate(v){
    if(!exact(v,["kind","version","requestId","source","target","intent","createdAt","query"]))fail("INVALID_ENVELOPE_FIELDS");
    if(v.kind!==KIND||v.version!==VERSION||v.target!=="instructions")fail("UNSUPPORTED_ENVELOPE");
    if(typeof v.requestId!=="string"||!uuid.test(v.requestId)||!SOURCES.includes(v.source)||!INTENTS.includes(v.intent))fail("INVALID_ENVELOPE_ID");
    if(typeof v.createdAt!=="string"||!dateRE.test(v.createdAt)||!Number.isFinite(Date.parse(v.createdAt))||new Date(v.createdAt).toISOString()!==v.createdAt)fail("INVALID_ENVELOPE_DATE");
    const q=v.query;
    if(!exact(q,["deviceType"],["deviceType","manufacturer","model","topic"])||!DEVICES.includes(q.deviceType))fail("INVALID_QUERY_FIELDS");
    const query={deviceType:q.deviceType};
    for(const k of ["manufacturer","model","topic"])if(own(q,k))query[k]=publicText(q[k],k==="topic"?180:80);
    if(!query.manufacturer&&!query.model&&!query.topic)fail("EMPTY_QUERY");
    if(v.intent==="ask-topic"&&!query.topic)fail("TOPIC_REQUIRED");
    return Object.freeze({kind:KIND,version:VERSION,requestId:v.requestId.toLowerCase(),source:v.source,target:"instructions",intent:v.intent,createdAt:v.createdAt,query:Object.freeze(query)});
  }
  function makeRequest({source="instructions",intent="find-manual",query,requestId=globalThis.crypto?.randomUUID?.(),createdAt=new Date().toISOString()}={}){return validate({kind:KIND,version:VERSION,requestId,source,target:"instructions",intent,createdAt,query});}
  const encoder=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true});
  // Envelopes in v1 use canonical JSON. This avoids duplicate keys, hidden alternate forms
  // and inconsistent parser behavior. Whitespace at ends is tolerated; inner whitespace is not.
  function serialize(v){return JSON.stringify(validate(v));}
  function parse(text){
    if(typeof text!=="string"||encoder.encode(text).length>LIMIT_BYTES)fail("ENVELOPE_TOO_LARGE");
    let parsed;try{parsed=JSON.parse(text);}catch(_){fail("INVALID_JSON");}
    const canonical=serialize(parsed);
    if(text.trim()!==canonical)fail("NON_CANONICAL_ENVELOPE");
    return validate(parsed);
  }
  function b64url(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");}
  function fromB64(s){if(typeof s!=="string"||s.length>Math.ceil(LIMIT_BYTES*4/3)||!/^[A-Za-z0-9_-]+$/.test(s)||s.length%4===1)fail("INVALID_FRAGMENT");let bytes;try{bytes=Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));}catch(_){fail("INVALID_FRAGMENT");}if(b64url(bytes)!==s)fail("NON_CANONICAL_FRAGMENT");return bytes;}
  function encodeFragment(v){return "#request="+b64url(encoder.encode(serialize(v)));}
  function parseFragment(hash){
    if(typeof hash!=="string"||!hash.startsWith("#request=")||hash.length>Math.ceil(LIMIT_BYTES*4/3)+9)fail("INVALID_FRAGMENT");
    let text;try{text=decoder.decode(fromB64(hash.slice(9)));}catch(_){fail("INVALID_FRAGMENT");}
    const v=parse(text);if(encodeFragment(v)!==hash)fail("NON_CANONICAL_FRAGMENT");return v;
  }
  return Object.freeze({KIND,VERSION,LIMIT_BYTES,SOURCES,INTENTS,DEVICES,validate,makeRequest,serialize,parse,encodeFragment,parseFragment,publicText});
});
