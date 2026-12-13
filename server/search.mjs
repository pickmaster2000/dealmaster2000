// Server-only module. Never publish API credentials in frontend code.
export function normalizeShopping(rows) {
 return rows.filter(r=>Number.isFinite(r.extracted_price)&&r.extracted_price>=0&&!r.installment&&!/\/mo\b|per month/i.test(r.price||'')).map(r=>{
 const delivery=String(r.delivery||'');
 const m=delivery.match(/^\$(\d+(?:\.\d{2})?) (?:shipping|delivery)$/i);
 const shipping=/^free (?:shipping|delivery)$/i.test(delivery)?0:m?Number(m[1]):null;
 return {title:r.title,merchant:r.source,price:r.extracted_price,shipping,delivery,subtotal:shipping===null?null:Math.round((r.extracted_price+shipping)*100)/100,tax:null,condition:r.second_hand_condition||'Unknown',rating:r.rating??null,reviews:r.reviews??null,url:r.product_link||r.link||null,matchVerified:false,shippingVerified:false};
 }).sort((a,b)=>(a.subtotal??Infinity)-(b.subtotal??Infinity)||a.price-b.price);
}
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('Provider HTTP '+r.status);const data=await r.json();if(data.error)throw new Error('Provider returned an error');return data}
export async function searchShopping(query,key){if(!key)throw new Error('Shopping provider not configured');const p=new URLSearchParams({engine:'google_shopping',q:query,gl:'us',hl:'en',api_key:key});const d=await json('https://serpapi.com/search.json?'+p);return normalizeShopping(d.shopping_results||[])}
export async function searchVideos(query,key){if(!key)throw new Error('Video provider not configured');const p=new URLSearchParams({part:'snippet',type:'video',q:query+' independent review comparison',maxResults:'8',key});const d=await json('https://www.googleapis.com/youtube/v3/search?'+p);return (d.items||[]).filter(v=>v.id?.videoId).map(v=>({title:v.snippet.title,channel:v.snippet.channelTitle,published:v.snippet.publishedAt,url:'https://www.youtube.com/watch?v='+v.id.videoId,contentAnalyzed:false}))}
