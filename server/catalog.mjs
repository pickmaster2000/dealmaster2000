// Open Food Facts public API: food identification only, not retailer offers.
// Respect attribution and rate limits; do not infer prices from catalog data.
export async function lookupFoodBarcode(query,fetcher=fetch){
 const code=String(query).trim();
 if(!/^\d{8}$|^\d{12,14}$/.test(code))return [];
 const response=await fetcher('https://world.openfoodfacts.org/api/v2/product/'+code+'?fields=code,product_name,brands,quantity',{headers:{'User-Agent':'DealMaster2000/0.2 (https://github.com/pickmaster2000/dealmaster2000)'},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('Catalog HTTP '+response.status);
 const data=await response.json();
 if(data.status!==1||!data.product||String(data.product.code)!==code)return [];
 const p=data.product;
 return [{kind:'catalog',title:p.product_name||'Unnamed food product',brand:p.brands||null,quantity:p.quantity||null,barcode:code,url:'https://world.openfoodfacts.org/product/'+code,price:null,shipping:null,tax:null,coupon:null,matchVerified:false,barcodeMatched:true,attribution:'Open Food Facts (ODbL)'}];
}
