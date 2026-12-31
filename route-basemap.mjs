// Local geometry -> optional online vector basemap. No location tracking, remote GPX upload,
// analytics, API keys, auto-prefetch, or network access before deliberate consent.
const MAP_STYLE='https://tiles.openfreemap.org/styles/liberty';
const MAP_NOTICE='Podkład online pobiera kafelki z OpenFreeMap; dostawca może poznać obszar mapy, adres IP, czas żądania i domenę tej witryny. Ślad GPS pozostaje na urządzeniu, bez przesyłania pliku lub współrzędnych trasy. Włącz tylko, jeśli chcesz ujawnić obszar oglądanej mapy.';
let activeOnlineRouteMap=null,mapCSS=null,loader=null;
export function routeMapRequest(url){const u=new URL(url);if(u.protocol!=='https:'||u.host!=='tiles.openfreemap.org'||u.username||u.password)throw Error('Zablokowano niedozwolone źródło mapy.');return {url:u.href,credentials:'omit',referrerPolicy:'strict-origin'};}
export function routeMapGeometry(segments){
 if(!Array.isArray(segments)||!segments.length)throw Error('Brak lokalnego śladu.');let n=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 const features=segments.map(seg=>{if(!Array.isArray(seg)||seg.length<2)throw Error('Nieprawidłowy odcinek.');return {type:'Feature',properties:{},geometry:{type:'LineString',coordinates:seg.map(p=>{if(++n>100000||!Array.isArray(p)||typeof p[0]!=='number'||typeof p[1]!=='number'||!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[0])>85.05112878||Math.abs(p[1])>180)throw Error('Trasa poza zakresem podkładu online; pozostań przy schemacie lokalnym.');minX=Math.min(minX,p[1]);maxX=Math.max(maxX,p[1]);minY=Math.min(minY,p[0]);maxY=Math.max(maxY,p[0]);return [p[1],p[0]];})}}});
 if(maxX-minX>180)throw Error('Trasa przecina południk 180° lub obejmuje zbyt duży obszar. Dostępny schemat lokalny.');
 return {geojson:{type:'FeatureCollection',features},bounds:[[minX,minY],[maxX,maxY]]};
}
export function closeOnlineRouteMap(){const s=activeOnlineRouteMap;if(s){activeOnlineRouteMap=null;s.close('Podkład online wyłączony. Dostępny schemat lokalny.');}}
async function loadRouteMapLibrary(){
 if(!mapCSS){mapCSS=new Promise((resolve,reject)=>{const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./vendor/maplibre-gl.css?v=f93fe18e5d97ae02',document.baseURI).href;const timeout=setTimeout(()=>fail(),10000);const fail=()=>{clearTimeout(timeout);link.onload=link.onerror=null;link.remove();mapCSS=null;reject(Error('Nie udało się załadować lokalnej biblioteki mapy.'))};link.onload=()=>{clearTimeout(timeout);resolve()};link.onerror=fail;document.head.append(link);});}
 if(!loader)loader=import('./vendor/maplibre-gl.mjs?v=f99eb3be858d8282b').then(lib=>{lib.setWorkerUrl(new URL('./vendor/maplibre-gl-worker.mjs?v=e3fcb6ebf12f6192',document.baseURI).href);return lib;}).catch(e=>{loader=null;throw e;});
 const result=await Promise.all([loader,mapCSS]);return result[0];
}
function routeMapNode(tag,text='',cls=''){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function routeMapCredit(){const p=routeMapNode('p','Mapy: ','route-map-credit');for(const [name,url] of [['OpenFreeMap','https://openfreemap.org/'],['© OpenMapTiles','https://openmaptiles.org/'],['© OpenStreetMap','https://www.openstreetmap.org/copyright']]){const a=routeMapNode('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a,routeMapNode('span',' · '));}return p;}
export function createOnlineRouteMapControl({getSegments,getHighlight=()=>null,loadLibrary=loadRouteMapLibrary,isConnected=null,confirmConsent=()=>globalThis.confirm?.(MAP_NOTICE)===true}={}){
 const wrapper=routeMapNode('section','','route-map-control'),btn=routeMapNode('button','Pokaż mapę online (bezpłatny podkład)','secondary'),info=routeMapNode('p','Opcjonalnie. Schemat lokalny działa bez Internetu. '+MAP_NOTICE,'muted'),message=routeMapNode('p','','muted'),surface=routeMapNode('div','','route-online-surface');btn.type='button';message.setAttribute('role','status');surface.hidden=true;surface.setAttribute('aria-label','Interaktywny podkład mapy online');wrapper.append(btn,info,message,surface,routeMapCredit());
 let ticket=0,map=null,starting=false,loaded=false,timer=null;
 const live=()=>isConnected?isConnected():wrapper.isConnected;
 function reset(text=''){++ticket;starting=false;loaded=false;clearTimeout(timer);timer=null;try{map?.remove();}catch{}map=null;surface.replaceChildren();surface.hidden=true;btn.disabled=false;btn.textContent='Pokaż mapę online (bezpłatny podkład)';message.textContent=text;}
 function shut(text=''){if(activeOnlineRouteMap===session)activeOnlineRouteMap=null;reset(text);}
 const session={close:reset};
 function current(){const base=routeMapGeometry(getSegments());const hi=getHighlight();return {base,selected:hi?routeMapGeometry(hi).geojson:null};}
 function draw(fit=false){if(!map||!loaded)return;const {base,selected}=current();map.getSource('local-route')?.setData(base.geojson);map.getSource('local-selected')?.setData(selected??{type:'FeatureCollection',features:[]});if(fit)map.fitBounds(base.bounds,{padding:30,duration:0,maxZoom:16});}
 async function start(){if(starting||map){shut('Wyłączono podkład mapy online.');return;}
  try{current();}catch(e){message.textContent=e.message;return;}
  if(!confirmConsent())return;
  closeOnlineRouteMap();activeOnlineRouteMap=session;const run=++ticket;starting=true;btn.textContent='Wyłącz podkład';surface.hidden=false;message.textContent='Ładowanie mapy online…';
  timer=setTimeout(()=>{if(ticket===run)shut('Podkład online niedostępny. Nadal możesz używać lokalnego schematu i zachować GPX.');},15000);
  try{const lib=await loadLibrary();if(ticket!==run||!live()){if(ticket===run)shut();return;}
   const {base}=current();map=new lib.Map({container:surface,style:MAP_STYLE,bounds:base.bounds,fitBoundsOptions:{padding:30,maxZoom:16},maxZoom:19,transformRequest:routeMapRequest,attributionControl:true,cancelPendingTileRequestsWhileZooming:true});starting=false;
   const failure=()=>{if(ticket===run)shut('Mapa online niedostępna (sieć, WebGL lub źródło). Lokalny ślad pozostaje dostępny.');};
   map.on('error',failure);map.once('load',()=>{if(ticket!==run||!live()){if(ticket===run)shut();return;}try{clearTimeout(timer);timer=null;loaded=true;map.addSource('local-route',{type:'geojson',data:base.geojson});map.addLayer({id:'local-route-base',type:'line',source:'local-route',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#ee7623','line-width':4}});map.addSource('local-selected',{type:'geojson',data:{type:'FeatureCollection',features:[]}});map.addLayer({id:'local-route-selected',type:'line',source:'local-selected',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#c9003e','line-width':6}});draw(true);message.textContent='Mapę podkładową pobierasz online. Ślad pozostaje lokalny.';}catch{failure()}});
  }catch{if(ticket===run)shut('Nie udało się otworzyć podkładu online. Dostępny schemat lokalny.');}
 }
 btn.onclick=start;
 return {element:wrapper,close:()=>shut(),update:()=>{try{draw(false)}catch(e){shut(e.message)}},isOpen:()=>!!map||starting};
}
