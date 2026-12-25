
import { getProducts } from "@/lib/products";
export const dynamic="force-dynamic";
const xml=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
export async function GET(request:Request) {
  const origin=process.env.APP_URL || new URL(request.url).origin;
  const products=await getProducts();
  const items=products.map(p=>"<item><title>"+xml(p.name)+"</title><description>"+xml(p.price+" FCFA · "+p.fit)+"</description><link>"+xml(new URL("/#collection",origin).toString())+"</link><guid isPermaLink=\"false\">"+xml(p.id)+"</guid></item>").join("");
  return new Response("<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Zambia Store</title><link>"+xml(origin)+"</link><description>Catalogue Zambia Store</description>"+items+"</channel></rss>",{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}});
}
