// Los reportes se comparten como archivo .rpt, que esta app puede volver a abrir.
(function(){
const t=(es,en)=>appLanguage==='es'?es:en;
async function sendRpt(){
  if(!$('operator').value.trim()){$('operator').focus();alert(t('Escribe el nombre del operador.','Enter the operator name.'));return}
  const o=values();currentId=o.id;
  const file=new File([JSON.stringify({app:'Verger Thompson',type:'report',version:1,report:o})],safeFilename(o)+'.rpt',{type:'application/octet-stream'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
  }
  const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  alert(t('Se descargó '+file.name+'. Adjúntalo como documento en WhatsApp o en tu correo.','Downloaded '+file.name+'. Attach it as a document in WhatsApp or email.'));
}
window.shareReport=sendRpt;

const input=document.createElement('input');input.type='file';input.id='rptFile';input.className='hidden';document.querySelector('nav').appendChild(input);
input.onchange=()=>{const file=input.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{
  try{const d=JSON.parse(reader.result),r=d.report;if(d.type!=='report'||!r||!r.id||typeof r.operator!=='string')throw 0;
    const o={id:String(r.id)};ids.forEach(k=>o[k]=String(r[k]??''));['weather','variety'].forEach(k=>o[k]=Array.isArray(r[k])?r[k]:[]);
    applyValues(o);showForm();window.scrollTo(0,0);alert(t('Reporte abierto. Toca “Guardar reporte” para conservarlo.','Report opened. Tap “Save report” to keep it.'));
  }catch(e){alert(t('Este archivo no es un reporte .rpt válido de Verger Thompson.','This file is not a valid Verger Thompson .rpt report.'))}
  input.value='';};reader.readAsText(file)};
const btn=document.createElement('button');btn.id='openRpt';btn.onclick=()=>{toggleMenu();input.click()};$('menuPop').appendChild(btn);
const label=()=>btn.textContent=t('Abrir reporte .rpt','Open .rpt report');
const apply=window.applyLanguage;window.applyLanguage=function(){apply();label()};label();
})();
