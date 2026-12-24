// Órdenes de fumigación: se envían como texto con un código, sin servidor.
(function(){
const KEY='vergerOrders', VARS=['PAU','JERSEY','LOBO','MC','SP','CORT','EMP','SUN','GALA','ALL'];
const FIELDS=[['orchard','Huerta','Orchard'],['date','Fecha de aplicación','Application date','date'],['operator','Trabajador asignado','Assigned worker'],['author','Elaboró la orden','Order prepared by'],['block','Bloque a tratar','Block to treat'],['tractor','Tractor','Tractor'],['sprinkler','Modelo de aspersor','Sprayer model'],['calibration','Calibración y chorros','Calibration and nozzles','area'],['water','Fuente de agua','Water source'],['notes','Instrucciones','Instructions','area']];
const t=(es,en)=>appLanguage==='es'?es:en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}};
const store=l=>{try{localStorage.setItem(KEY,JSON.stringify(l));return true}catch(e){alert(t('No se pudo guardar la orden.','Could not save the order.'));return false}};
let view={name:'list'};
const panel=document.createElement('section');panel.id='ordersPanel';panel.className='panel hidden no-print';
document.querySelector('main').insertBefore(panel,$('paper'));
const navBtn=document.createElement('button');navBtn.id='ordersBtn';navBtn.onclick=()=>show({name:'list'});
document.querySelector('nav').insertBefore(navBtn,$('langToggle'));

const lines=o=>{const out=[];FIELDS.forEach(([k,es,en])=>{if(o[k])out.push([t(es,en),o[k]])});if((o.variety||[]).length)out.push([t('Variedades','Varieties'),o.variety.join(', ')]);(o.products||[]).forEach((p,i)=>{if(p.name||p.mix||p.qty)out.push([t('Producto ','Product ')+(i+1),[p.name,p.mix&&t('mezcla en tanque: ','tank mix: ')+p.mix,p.qty&&t('por hectárea: ','per hectare: ')+p.qty].filter(Boolean).join(' · ')])});return out};
const encode=o=>'VT1:'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
function decode(text){const m=String(text).match(/VT1:([A-Za-z0-9+/=]+)/);if(!m)return null;try{const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))));if(!d||typeof d!=='object'||!d.id||!d.orchard)return null;const o={id:String(d.id)};FIELDS.forEach(([k])=>o[k]=String(d[k]??''));o.variety=(Array.isArray(d.variety)?d.variety:[]).filter(v=>VARS.includes(v));o.products=[0,1,2,3,4].map(i=>{const p=(d.products||[])[i]||{};return{name:String(p.name??''),mix:String(p.mix??''),qty:String(p.qty??'')}});return o}catch(e){return null}}
const message=o=>t('ORDEN DE FUMIGACIÓN','SPRAY ORDER')+' - Verger Thompson\n\n'+lines(o).map(([a,b])=>a+': '+b).join('\n')+'\n\n'+t('Para abrirla en la app: copia TODO este mensaje, entra a Órdenes y toca “Recibir orden”.','To open it in the app: copy this WHOLE message, go to Orders and tap “Receive order”.')+'\n\n'+encode(o);

function show(v){view=v;$('formPanel').classList.add('hidden');$('savedPanel').classList.add('hidden');panel.classList.remove('hidden');render();window.scrollTo(0,0)}
function button(label,fn,secondary){const b=document.createElement('button');b.type='button';b.textContent=label;if(secondary)b.className='secondary';b.onclick=fn;return b}
function bar(...buttons){const d=document.createElement('div');d.className='actions';d.append(...buttons);panel.appendChild(d);return d}
const back=()=>button(t('Volver a órdenes','Back to orders'),()=>show({name:'list'}),true);

function render(){
 navBtn.textContent=t('Órdenes','Orders');
 if(view.name==='list'){
  panel.innerHTML='<h2>'+t('Órdenes de fumigación','Spray orders')+'</h2>';
  bar(button(t('＋ Elaborar orden','＋ Create order'),()=>show({name:'edit',order:{id:'o'+Date.now(),date:today(),variety:[],products:[]}})),button(t('Recibir orden','Receive order'),()=>show({name:'receive'}),true));
  const list=load();if(!list.length)panel.insertAdjacentHTML('beforeend','<p class="muted">'+t('Todavía no hay órdenes.','There are no orders yet.')+'</p>');
  list.forEach(o=>{const d=document.createElement('div');d.className='report';d.innerHTML='<div><strong>'+esc(o.orchard)+'</strong><small>'+esc(o.date)+' · '+esc(o.operator||t('Sin trabajador asignado','No worker assigned'))+'</small></div>';d.appendChild(button(t('Abrir','Open'),()=>show({name:'detail',order:o})));panel.appendChild(d)});
 }else if(view.name==='receive'){
  panel.innerHTML='<h2>'+t('Recibir orden','Receive order')+'</h2><label class="field">'+t('Pega aquí el mensaje completo','Paste the whole message here')+'<textarea id="orderPaste" rows="8"></textarea></label>';
  bar(button(t('Abrir orden','Open order'),()=>{const o=decode($('orderPaste').value);if(!o){alert(t('No encontré una orden completa. Copia todo el mensaje e inténtalo de nuevo.','No complete order found. Copy the whole message and try again.'));return}if(store([o,...load().filter(x=>x.id!==o.id)]))show({name:'detail',order:o})}),back());
 }else if(view.name==='edit'){
  const o=view.order;
  panel.innerHTML='<h2>'+t('Elaborar orden','Create order')+'</h2><div class="grid">'+FIELDS.map(([k,es,en,type])=>'<label class="field'+(type==='area'?' full':'')+'">'+t(es,en)+(type==='area'?'<textarea id="or-'+k+'">'+esc(o[k])+'</textarea>':'<input id="or-'+k+'" type="'+(type||'text')+'" value="'+esc(o[k])+'">')+'</label>').join('')+'</div><div class="field" style="margin-top:12px">'+t('Variedades','Varieties')+'<div class="checks">'+VARS.map(v=>'<label><input type="checkbox" name="or-variety" value="'+v+'"'+((o.variety||[]).includes(v)?' checked':'')+'> '+v+'</label>').join('')+'</div></div>'+[0,1,2,3,4].map(i=>{const p=(o.products||[])[i]||{};return '<h2 style="margin:16px 0 8px">'+t('Producto ','Product ')+(i+1)+'</h2><div class="grid">'+[['name','Nombre','Name'],['mix','Mezcla en tanque','Tank mix'],['qty','Cantidad por hectárea','Quantity per hectare']].map(([k,es,en])=>'<label class="field">'+t(es,en)+'<input id="or-'+k+i+'" value="'+esc(p[k])+'"></label>').join('')+'</div>'}).join('');
  bar(button(t('Guardar orden','Save order'),()=>{const n={id:o.id};FIELDS.forEach(([k])=>n[k]=$('or-'+k).value.trim());if(!n.orchard){alert(t('Escribe el nombre de la huerta.','Enter the orchard name.'));$('or-orchard').focus();return}n.variety=[...document.querySelectorAll('input[name="or-variety"]:checked')].map(x=>x.value);n.products=[0,1,2,3,4].map(i=>({name:$('or-name'+i).value.trim(),mix:$('or-mix'+i).value.trim(),qty:$('or-qty'+i).value.trim()}));window.rememberValues?.(n);if(store([n,...load().filter(x=>x.id!==n.id)]))show({name:'detail',order:n})}),back());
 }else{
  const o=view.order;
  panel.innerHTML='<h2>'+t('Orden de fumigación','Spray order')+'</h2>'+lines(o).map(([a,b])=>'<p style="margin:0 0 10px;white-space:pre-wrap"><b>'+esc(a)+':</b> '+esc(b)+'</p>').join('');
  bar(button(t('Crear reporte con esta orden','Start report from this order'),()=>toReport(o)));
  bar(button(t('Enviar por WhatsApp','Send by WhatsApp'),()=>window.open('https://wa.me/?text='+encodeURIComponent(message(o)),'_blank')),button(t('Compartir','Share'),async()=>{const text=message(o);try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);alert(t('Orden copiada.','Order copied.'))}}catch(e){}},true));
  bar(button(t('Editar','Edit'),()=>show({name:'edit',order:o}),true),button(t('Borrar','Delete'),()=>{if(confirm(t('¿Borrar esta orden?','Delete this order?'))){store(load().filter(x=>x.id!==o.id));show({name:'list'})}},true),back());
 }
}
function toReport(o){
 newReport();
 const set=(id,v)=>$(id).value=v||'';
 ['orchard','operator','block','tractor','sprinkler','calibration','water'].forEach(k=>set(k,o[k]));
 (o.products||[]).forEach((p,i)=>{set('p'+(i+1),p.name);set('mix'+(i+1),p.mix);set('qty'+(i+1),p.qty)});
 document.querySelectorAll('input[name="variety"]').forEach(x=>x.checked=(o.variety||[]).includes(x.value));
}
const wrap=(name,after)=>{const f=window[name];window[name]=function(...a){const r=f.apply(this,a);after();return r}};
['newReport','showForm','showSaved'].forEach(n=>wrap(n,()=>panel.classList.add('hidden')));
wrap('applyLanguage',()=>{if(view.name==='edit'||view.name==='receive'){navBtn.textContent=t('Órdenes','Orders')}else render()});
render();
})();
