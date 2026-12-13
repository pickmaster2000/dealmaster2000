// Server-side orchestration. Providers must be explicitly configured and permitted to cache.
export function createHybridSearch(providers,{ttl=300000,maxEntries=200}={}){
 const cache=new Map(),pending=new Map();
 return async function search({query,zip='',budget=null}){
  query=String(query||'').trim();if(!query||query.length>300)throw new Error('Invalid query');
  if(zip&&!/^\d{5}$/.test(zip))throw new Error('Invalid ZIP');
  const key=JSON.stringify([query,zip,budget]);const hit=cache.get(key);
  if(hit&&Date.now()-hit.time<ttl)return {...hit.data,cached:true};
  if(pending.has(key))return pending.get(key);
  const work=(async()=>{
   const enabled=providers.filter(p=>p.enabled);
   const settled=await Promise.allSettled(enabled.map(async p=>({provider:p.name,cacheAllowed:p.cacheAllowed===true,items:await p.search({query,zip,budget})})));
   const sources=settled.map((r,i)=>({provider:enabled[i].name,status:r.status==='fulfilled'?'ok':'unavailable'}));
   const items=settled.flatMap(r=>r.status==='fulfilled'?r.value.items.map(item=>({...item,provider:r.value.provider})):[]);
   const data={items,sources,retrievedAt:new Date().toISOString(),cached:false,exactMatchVerified:false};
   if(items.length&&settled.every(r=>r.status==='fulfilled'&&r.value.cacheAllowed)){cache.delete(key);cache.set(key,{time:Date.now(),data});while(cache.size>maxEntries)cache.delete(cache.keys().next().value)}
   return data;
  })();pending.set(key,work);try{return await work}finally{pending.delete(key)}
 };
}
