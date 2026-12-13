// Model tokens are evidence, not proof of identical variant or condition.
export function modelEvidence(title,model){
 const norm=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const m=norm(model);
 if(m.length<4||!/[0-9]/.test(m))return 'unknown';
 const tokens=String(title??'').toUpperCase().match(/[A-Z0-9]+(?:[-/][A-Z0-9]+)*/g)||[];
 return tokens.some(t=>norm(t)===m)?'model-token-match':'unconfirmed';
}
export function rankOffers(items,{model='',budget=null}={}){
 const cents=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?Math.round(v*100):null;
 return items.filter(x=>x.kind!=='catalog'&&cents(x.price)!==null).map(x=>{
 const price=cents(x.price),shipping=cents(x.shipping),tax=cents(x.tax);
 const discount=x.couponVerified===true?cents(x.discount):0;
 const complete=shipping!==null&&tax!==null&&discount!==null;
 const total=complete?price+shipping+tax-discount:null;
 const validTotal=total!==null&&total>=0?total/100:null;
 return {...x,modelEvidence:modelEvidence(x.title,model),deliveredTotal:validTotal,budgetStatus:budget===null||validTotal===null?'unknown':validTotal<=budget?'within':'over',matchVerified:false};
 }).sort((a,b)=>(a.deliveredTotal??Infinity)-(b.deliveredTotal??Infinity)||a.price-b.price);
}
