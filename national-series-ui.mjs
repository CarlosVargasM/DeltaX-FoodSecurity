import {indicators,fetchSeries} from './national-series.mjs';
import {encodeCsv} from './csv.mjs';
const $=id=>document.getElementById(id);
let result=null,revision=0;
for(const [id,label] of indicators){const o=document.createElement('option');o.value=id;o.textContent=label;$('wdi-indicator').append(o);}
function reset(){revision++;result=null;$('wdi-rows').replaceChildren();$('wdi-export').disabled=true;$('wdi-status').textContent='';}
for(const id of ['country','wdi-indicator','wdi-start','wdi-end'])$(id).addEventListener('change',reset);
$('wdi-query').addEventListener('click',async()=>{
 reset();const token=revision;$('wdi-query').disabled=true;$('wdi-status').textContent='Consultando Banco Mundial…';
 try{
 const data=await fetchSeries({country:$('country').value,indicator:$('wdi-indicator').value,start:Number($('wdi-start').value),end:Number($('wdi-end').value)});
 if(token!==revision)return;result=data;
 for(const r of data.rows){const tr=document.createElement('tr');for(const v of [r.year,r.value===null?'Sin dato':r.value.toLocaleString('es',{maximumFractionDigits:4}),data.unit]){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('wdi-rows').append(tr);}
 $('wdi-status').textContent=data.country+' · '+data.rows.filter(r=>r.value!==null).length+' años publicados · Fuente WDI · Actualización de la fuente: '+(data.updated??'no informada')+'. Datos nacionales; no se extrapolan a parcelas.';
 $('wdi-export').disabled=false;
 }catch(e){if(token===revision)$('wdi-status').textContent='Consulta no completada: '+e.message;}
 finally{$('wdi-query').disabled=false;}
});
$('wdi-export').addEventListener('click',()=>{if(!result)return;const d=result;const csv=encodeCsv([['pais','indicador','codigo','anio','valor','unidad','fuente','actualizacion','recuperado_utc','consultas'],...d.rows.map(r=>[d.country,d.label,d.indicator,r.year,r.value??'',d.unit,d.source,d.updated??'',d.retrievedAt,d.queries.join(' | ')])]);const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='DeltaX-WDI-'+d.indicator+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
