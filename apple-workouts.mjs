/**
 * Candidate local-only import of Apple Health cycling workout summaries.
 * No storage, upload, network, decompression or use of unrelated Health Records.
 * A bounded XML document is required. The exporter is not a versioned Apple API.
 */
export const MAX_APPLE_XML_BYTES = 8_000_000;
const MAX_WORKOUTS = 2_000;
const DISTANCE_CYCLING = "HKQuantityTypeIdentifierDistanceCycling";
const CYCLING = "HKWorkoutActivityTypeCycling";
function fail(msg){throw Error(msg)}
function direct(el,name){return Array.from(el?.children??[]).filter(n=>n.localName===name)}
function number(v){return typeof v==="string"&&/^\d+(?:\.\d+)?$/.test(v.trim())?Number(v):NaN}
function unitValue(value,unit,table){const n=number(value),factor=Object.hasOwn(table,unit)?table[unit]:null;return Number.isFinite(n)&&n>=0&&factor!==null?n*factor:null}
function timestamp(v){
  if(typeof v!=="string")return null;
  // Apple export commonly uses "2026-01-02 12:00:00 +0100". Accept only explicit zone.
  const t=v.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(\.\d{1,3})? ?(Z|[+-]\d{2}:?\d{2})$/);
  if(!t)return null;
  const local=new Date(t[1]+"T"+t[2]+"Z");
  if(!Number.isFinite(+local)||local.toISOString().slice(0,19)!==t[1]+"T"+t[2])return null;
  const iso=t[1]+"T"+t[2]+(t[3]??"")+t[4].replace(/^([+-]\d{2})(\d{2})$/,"$1:$2");
  const parsed=Date.parse(iso);
  return Number.isFinite(parsed)?parsed:null;
}
export function normalizeHealthXML(xml){
  if(typeof xml!=="string"||xml.length>MAX_APPLE_XML_BYTES||new TextEncoder().encode(xml).byteLength>MAX_APPLE_XML_BYTES)fail("Plik XML jest za duży. Wybierz eksport pojedynczej jazdy GPX/TCX albo wpisz podsumowanie z Fitness.");
  if(/<!ENTITY\b/i.test(xml))fail("Niedozwolona deklaracja encji XML.");
  // Standard Apple export may include an internal HealthData DTD.
  // Never send that declaration to DOMParser; reject external or foreign DTDs.
  const occurrences=[...xml.matchAll(/<!DOCTYPE\b/gi)];
  if(occurrences.length===0)return xml;
  if(occurrences.length!==1)fail("Niedozwolona deklaracja XML.");
  const pos=occurrences[0].index;
  const opening=xml.slice(pos).match(/^<!DOCTYPE\s+HealthData\s*\[/);
  if(!opening||!/^\s*(?:<\?xml[^?]*\?>\s*)?$/.test(xml.slice(0,pos)))fail("Nieobsługiwana deklaracja XML.");
  let quote="",close=-1;
  for(let i=pos+opening[0].length;i<xml.length&&i<pos+100_000;i++){
    const c=xml[i];
    if(quote){if(c===quote)quote="";continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==="]"&&/^\]\s*>/.test(xml.slice(i,i+12))){close=i+xml.slice(i,i+12).match(/^\]\s*>/)[0].length;break;}
    if(c==="[")fail("Nieobsługiwana deklaracja zagnieżdżona.");
  }
  if(close<0||/\b(?:SYSTEM|PUBLIC)\b|<!ENTITY\b|%\s*[A-Za-z]/i.test(xml.slice(pos,close)))fail("Niedozwolona deklaracja XML.");
  return xml.slice(0,pos)+xml.slice(close);
}
const KM=Object.freeze({m:1/1000,km:1,mi:1.609344});
const MIN=Object.freeze({s:1/60,sec:1/60,min:1,h:60,hr:60});
function workoutDistance(w){
  const stats=direct(w,"WorkoutStatistics").filter(n=>n.getAttribute("type")===DISTANCE_CYCLING);
  if(stats.length===1)return unitValue(stats[0].getAttribute("sum"),stats[0].getAttribute("unit"),KM);
  if(stats.length>1)return null; // ambiguous duplicate totals: do not sum
  return unitValue(w.getAttribute("totalDistance"),w.getAttribute("totalDistanceUnit"),KM);
}
export function parseAppleWorkoutsXML(xml,{Parser=globalThis.DOMParser,limit=200,since=null,until=null}={}){
  if(!Number.isSafeInteger(limit)||limit<1||limit>200)fail("Limit podglądu: 1–200 jazd.");
  const startFilter=since===null?-Infinity:timestamp(since),endFilter=until===null?Infinity:timestamp(until);
  if(startFilter===null||endFilter===null||startFilter>endFilter)fail("Nieprawidłowy zakres dat.");
  if(typeof Parser!=="function")fail("Brak lokalnego parsera XML.");
  const clean=normalizeHealthXML(xml);
  const doc=new Parser().parseFromString(clean,"application/xml");
  const root=doc.documentElement;
  if(doc.getElementsByTagNameNS("*","parsererror").length||root?.localName!=="HealthData"||root.namespaceURI)fail("To nie jest obsługiwany eksport XML Apple Health.");
  const rows=[]; let cycling=0,skipped=0,seen=0;
  for(const w of root.children){
    if(w.localName!=="Workout"||w.namespaceURI)continue;
    if(++seen>MAX_WORKOUTS)fail("Eksport zawiera za dużo treningów (limit 2000). Wybierz mniejszy eksport albo wpisz podsumowanie ręcznie.");
    if(w.getAttribute("workoutActivityType")!==CYCLING)continue;
    cycling++;
    const start=timestamp(w.getAttribute("startDate")),end=timestamp(w.getAttribute("endDate"));
    const km=workoutDistance(w);
    const duration=unitValue(w.getAttribute("duration"),w.getAttribute("durationUnit"),MIN);
    if(start===null||end===null||end<=start||km===null||km<=0||km>2000||Math.round(km*100)===0||duration!==null&&(duration>10080||duration>(end-start)/60000+2)){skipped++;continue;}
    if(start<startFilter||start>endFilter)continue;
    rows.push({source:"Apple Health / Trening",device:"",title:"Trening rowerowy",started:new Date(start).toISOString(),km:Number(km.toFixed(2)),minutes:duration===null?null:Number(duration.toFixed(1)),externalRef:"Apple Health XML",note:""});
  }
  rows.sort((a,b)=>b.started.localeCompare(a.started));
  return {rows:rows.slice(0,limit),matched:rows.length,cycling,skipped,truncated:rows.length>limit};
}
export async function readAppleWorkoutsFile(file,options){
  if(!file||!Number.isFinite(file.size)||file.size<=0||file.size>MAX_APPLE_XML_BYTES||!String(file.name).toLowerCase().endsWith(".xml"))fail("Wybierz pojedynczy XML Apple Health do 8 MB (bez ZIP). Większych archiwów nie odczytujemy.");
  return parseAppleWorkoutsXML(await file.text(),options);
}
