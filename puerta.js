// Pide la contraseña y descifra el contenido en el propio celular. La contraseña no se envía a ningún lado.
(()=>{
const $=i=>document.getElementById(i),sub=crypto.subtle,te=new TextEncoder();
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad/.test(navigator.userAgent);
$('ins').textContent=app?'':ios?'Primero instalala: en Safari tocá Compartir y “Agregar a inicio”. Después abrila desde el ícono y poné la contraseña ahí.':'Conviene instalarla primero: en el menú de Chrome, “Agregar a la pantalla principal” y después “Instalar”.';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__bip=e;if($('inst'))$('inst').hidden=false});
$('inst').onclick=async()=>{const e=window.__bip;window.__bip=null;$('inst').hidden=true;await e.prompt()};
window.__reg=navigator.serviceWorker?.register('sw.js',{updateViaCache:'none'}).catch(()=>null);
const db=f=>new Promise((ok,no)=>{const o=indexedDB.open('grandinetti-puerta',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('k','readwrite'),q=f(t.objectStore('k'));t.oncomplete=()=>{o.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
// archivo: "GRA1" | sal 16 | iv 12 | cifrado AES-256-GCM
let buf;const leer=async u=>{const r=await fetch(u);if(!r.ok)throw Error('red');return new Uint8Array(await r.arrayBuffer())};
const bajar=async()=>buf=buf||await leer('app.enc');
const abrir=(b,k)=>sub.decrypt({name:'AES-GCM',iv:b.slice(20,32),additionalData:b.slice(0,20)},k,b.slice(32));
const derivar=async(c,b)=>sub.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(4,20),iterations:600000},await sub.importKey('raw',te.encode(c),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
function mostrar(z,k){const d=JSON.parse(new TextDecoder().decode(z));
  const pedazo=async f=>abrir(await leer(f),k);
  window.GR={dibujo:d.dibujo,geo:d.geo,boveda:d.boveda,leer:pedazo,cancion:async()=>new Blob([await pedazo(d.cancion)],{type:'audio/mp4'})};
  const s=document.createElement('style');s.textContent=d.css;document.head.append(s);
  document.body.innerHTML=d.html;const j=document.createElement('script');j.textContent=d.js;document.body.append(j)}
const pedir=m=>{$('msg').textContent=m||'';$('f').hidden=false};
$('f').onsubmit=async e=>{e.preventDefault();const c=$('c').value.trim().toLowerCase().replace(/[\s\u2010-\u2015-]+/g,'-');$('b').disabled=true;$('msg').textContent='Abriendo…';
  let k,z,b;try{b=await bajar()}catch{$('b').disabled=false;return pedir('No se pudo descargar. Revisá la conexión y probá otra vez.')}
  try{k=await derivar(c,b);z=await abrir(b,k)}catch{$('b').disabled=false;pedir('Esa contraseña no es. Fijate y probá otra vez.');$('c').select();return}
  try{await db(s=>s.put(k,'k'))}catch{}
  mostrar(z,k)};
(async()=>{if(!sub)return void($('msg').textContent='Abrí el link que empieza con https.');
  let k,b,z;try{k=await db(s=>s.get('k'))}catch{}
  if(!k)return pedir();
  try{b=await bajar()}catch{return pedir('No se pudo cargar. Conectate una vez y volvé a abrir la app.')}
  try{z=await abrir(b,k)}catch{return pedir('Escribí la contraseña otra vez.')}
  mostrar(z,k)})();
})();
