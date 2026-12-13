import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeShopping} from './search.mjs';
import {createHybridSearch} from './hybrid.mjs';
import {lookupFoodBarcode} from './catalog.mjs';
test('unknown shipping is not zero and installments excluded',()=>{
 const rows=normalizeShopping([{title:'A',extracted_price:10},{title:'B',extracted_price:20,delivery:'Free shipping'},{title:'C',extracted_price:2,price:'$2/mo'}]);
 assert.equal(rows.length,2);assert.equal(rows[0].title,'B');assert.equal(rows[1].subtotal,null);assert.equal(rows[1].tax,null);
});
test('cache and concurrent deduplication',async()=>{
 let calls=0;const search=createHybridSearch([{name:'test',enabled:true,cacheAllowed:true,search:async()=>{calls++;return [{title:'A'}]}}]);
 await Promise.all([search({query:'A'}),search({query:'A'})]);assert.equal(calls,1);assert.equal((await search({query:'A'})).cached,true);
});
test('provider failure preserves other results',async()=>{
 const search=createHybridSearch([{name:'bad',enabled:true,search:async()=>{throw Error()}},{name:'good',enabled:true,search:async()=>[{title:'A'}]}]);
 const r=await search({query:'A'});assert.equal(r.items.length,1);assert.equal(r.sources[0].status,'unavailable');
});
test('catalog exact barcode and no fabricated price',async()=>{
 const r=await lookupFoodBarcode('123456789012',async()=>({ok:true,json:async()=>({status:1,product:{code:'123456789012',product_name:'Example'}})}));
 assert.equal(r[0].barcodeMatched,true);assert.equal(r[0].price,null);
 assert.deepEqual(await lookupFoodBarcode('not a barcode'),[]);
});
