(function(root,factory){const c=typeof module==="object"&&module.exports?require("./contract.js"):root.InstructionsContract;const api=factory(c);if(typeof module==="object"&&module.exports)module.exports=api;else api.mountAll(root.document,root);})(globalThis,function(C){
"use strict";
const devices=Object.freeze({kitchen:"kitchen_appliance",bikes:"bike_component",guitar:"guitar_equipment"});
// Reviewed deployment configuration only. No user/URL/DOM/storage-derived destination.
// Enable only after verifying the exact loopback receiver independently.
const RECEIVER=null;
const VERIFIED_LOCAL="http://127.0.0.1:8873/";
function targetFor(value){return value===VERIFIED_LOCAL?value:null;}
function create(source,fields,options={}){
 if(!Object.hasOwn(devices,source))throw Error("INVALID_SOURCE");
 const query={deviceType:devices[source]};
 if(fields.deviceType!==devices[source])throw Error("INVALID_DEVICE");
 for(const k of ["manufacturer","model","topic"]){if(typeof fields[k]!=="string")throw Error("INVALID_QUERY_TEXT");if(fields[k].trim())query[k]=fields[k];}
 return C.makeRequest({source,intent:query.topic?"ask-topic":"find-manual",query,requestId:options.requestId,createdAt:options.createdAt});
}
function destination(request,configured){const base=targetFor(configured);return base?base+C.encodeFragment(request):null;}
function mount(host,win,configured=RECEIVER){
 if(!host||host.dataset.connectorMounted==="1")return false;
 const source=host.dataset.instructionsSender;
 if(!Object.hasOwn(devices,source)||!C||win.document.documentElement.classList.contains("origin-blocked"))return false;
 const d=win.document;host.dataset.connectorMounted="1";
 const form=host.querySelector("form"),preview=host.querySelector("[data-preview]"),status=host.querySelector("[data-status]"),review=host.querySelector("[data-review]"),save=host.querySelector("[data-save]"),open=host.querySelector("[data-open]"),reset=host.querySelector("[data-reset]"),copy=host.querySelector("[data-copy]"),jsonBox=host.querySelector("[data-json]"),dest=host.querySelector("[data-dest]");
 let pending=null;
 function sync(){save.disabled=!pending||!review.checked;copy.disabled=save.disabled;open.disabled=save.disabled||!destination(pending,configured);}
 function clear(){pending=null;review.checked=false;review.disabled=true;preview.hidden=true;jsonBox.textContent="";status.textContent="";sync();}
 clear();
 const fixed=targetFor(configured);
 dest.textContent=fixed?"Skonfigurowany odbiornik TEST: "+fixed:"Odbiornik nie jest skonfigurowany. Pobierz JSON i otwórz go ręcznie w Moje Instrukcje TEST.";
 form.addEventListener("input",clear);
 form.addEventListener("submit",event=>{event.preventDefault();clear();try{
   pending=create(source,{deviceType:devices[source],manufacturer:form.elements.namedItem("manufacturer").value,model:form.elements.namedItem("model").value,topic:form.elements.namedItem("topic").value});
   jsonBox.textContent=C.serialize(pending);preview.hidden=false;review.disabled=false;status.textContent="Sprawdź dokładnie zakres zapytania. Nie zawiera ono plików ani danych pobranych z tej aplikacji.";
 }catch(err){status.textContent=err.message==="POSSIBLE_PRIVATE_DATA"?"Wykryto możliwe prywatne dane. Usuń adres, numer seryjny, identyfikator lub link.":"Uzupełnij markę, model lub temat (bez znaków specjalnych i danych osobowych).";}sync();});
 review.addEventListener("change",sync);
 function checked(){return pending&&review.checked?C.serialize(pending):null;}
 save.addEventListener("click",()=>{const text=checked();if(!text)return;let url;try{
 const blob=new win.Blob([text+"\n"],{type:"application/json"});url=win.URL.createObjectURL(blob);const a=d.createElement("a");a.href=url;a.download="zapytanie-instrukcje-v1.json";a.rel="noopener noreferrer";a.click();status.textContent="Przygotowano JSON. Zapis zależy od przeglądarki.";
 }catch(_){status.textContent="Pobranie niedostępne. Skopiuj jawne zapytanie.";}finally{if(url)win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);}});
 copy.addEventListener("click",async()=>{const text=checked();if(!text)return;try{await win.navigator.clipboard.writeText(text);status.textContent="Skopiowano wyłącznie zapytanie.";}catch(_){status.textContent="Kopiowanie niedostępne. Zaznacz jawny JSON lub pobierz plik.";}});
 open.addEventListener("click",()=>{if(!checked())return;const href=destination(pending,configured);if(!href)return;const a=d.createElement("a");a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.referrerPolicy="no-referrer";a.click();status.textContent="Polecenie otwarcia odbiornika przekazane przeglądarce. Odbiornik wymaga osobnego potwierdzenia zapytania.";});
 reset.addEventListener("click",()=>{form.reset();clear();});
 return true;
}
function mountAll(d,win){if(!d)return;for(const h of d.querySelectorAll("[data-instructions-sender]"))mount(h,win);}
return Object.freeze({create,destination,mount,mountAll,targetFor,VERIFIED_LOCAL});
});
