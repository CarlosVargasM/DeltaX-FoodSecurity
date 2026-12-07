import test from 'node:test';
import assert from 'node:assert/strict';
import {indicators,queryUrl,fetchSeries} from '../national-series.mjs';
const indicator=indicators[0][0],options={country:'Perú',indicator,start:2020,end:2022};
test('preserves reported zeros and missing years',async()=>{
 const r=await fetchSeries(options,async()=>({ok:true,json:async()=>[{page:1,pages:1,lastupdated:'2026-01-01'},[{countryiso3code:'PER',indicator:{id:indicator},date:'2020',value:0},{countryiso3code:'PER',indicator:{id:indicator},date:'2022',value:10}]]}));
 assert.deepEqual(r.rows.map(x=>x.value),[0,null,10]);assert.equal(r.country,'Perú');
});
test('rejects wrong country, invalid year and failed response',async()=>{
 assert.throws(()=>queryUrl('Perú',indicator,2022,2020),/Intervalo/);
 await assert.rejects(()=>fetchSeries(options,async()=>({ok:false,status:503})),/503/);
 await assert.rejects(()=>fetchSeries(options,async()=>({ok:true,json:async()=>[{page:1,pages:1},[{countryiso3code:'SLV',indicator:{id:indicator},date:'2020',value:5}]]})),/Registro inesperado/);
});
