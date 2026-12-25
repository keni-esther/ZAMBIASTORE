
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { sizes } from "../../src/lib/catalog";
const db = new PrismaClient();
const root = process.cwd();
const contentFiles: Record<string,string> = {
  colors: "src/lib/commercial-colors.json", blog: "src/lib/blog-data.json", designs: "src/lib/design-data.json"
};
const fits = ["classic","oversize","polo","hoodie","jacket","dress"];
const statuses = ["OPEN","IN_PROGRESS","RESOLVED"];
function send(res: ServerResponse, code: number, data: unknown) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}
async function body(req: IncomingMessage): Promise<Record<string,any>> {
  let text=""; for await (const chunk of req) { text+=chunk; if(text.length>1000000) throw Error("Données trop volumineuses."); }
  return JSON.parse(text || "{}");
}
function validText(v: unknown, max=200): v is string { return typeof v==="string" && v.trim().length>0 && v.length<=max; }
function integer(v: unknown, min=0): v is number { return typeof v==="number" && Number.isInteger(v) && v>=min && v<=2147483647; }
async function content() {
  return Object.fromEntries(await Promise.all(Object.entries(contentFiles).map(async ([key,file])=>[key,JSON.parse(await readFile(resolve(root,file),"utf8"))])));
}
async function handle(req: IncomingMessage,res:ServerResponse) {
  const url=new URL(req.url??"/","http://127.0.0.1:3101"), path=url.pathname, method=req.method;
  if(method==="GET" && ["/","/app.js","/style.css","/workshop"].includes(path)) {
    const file=path==="/"?"tools/admin/index.html":path==="/app.js"?"tools/admin/app.js":path==="/style.css"?"tools/admin/style.css":"tools/atelier-admin.html";
    const mime=path==="/app.js"?"text/javascript":path==="/style.css"?"text/css":"text/html";
    res.writeHead(200,{"Content-Type":mime+"; charset=utf-8"});res.end(await readFile(resolve(root,file)));return;
  }
  if(method==="GET" && path==="/api/overview") {
    const [products,orders,paid,open,studies,prospects]=await Promise.all([
      db.product.count({where:{archived:false}}),db.order.count(),db.order.aggregate({where:{paymentMethod:{in:["CARD","MOBILE_MONEY"]},status:{in:["PAID","PAID_REVIEW","SHIPPED","DELIVERED"]}},_sum:{total:true}}),
      db.supportRequest.count({where:{status:{not:"RESOLVED"}}}),db.consumerStudy.groupBy({by:["motivation"],_count:{_all:true}}),
      db.prospect.count({where:{convertedAt:null}})
    ]);
    return send(res,200,{products,orders,revenue:paid._sum.total??0,open,studies,prospects});
  }
  if(method==="GET" && path==="/api/products") return send(res,200,await db.product.findMany({include:{variants:true},orderBy:{createdAt:"desc"}}));
  if((method==="POST"||method==="PATCH") && path==="/api/products") {
    const x=await body(req);
    if(!validText(x.name,100)||!fits.includes(x.fit)||!integer(x.price,1)||!integer(x.stock)) throw Error("Produit invalide.");
    const data={name:x.name.trim(),price:x.price,stock:x.stock,fit:x.fit,archived:x.archived===true};
    if(method==="POST") {
      const id=randomUUID();return send(res,201,await db.product.create({data:{id,slug:"piece-"+id,...data}}));
    }
    if(!validText(x.id,80)) throw Error("Produit manquant.");
    const current=await db.product.findUnique({where:{id:x.id},include:{variants:true}});
    if(!current) throw Error("Produit introuvable.");
    if(current.variants.length) data.stock=current.variants.reduce((n,v)=>n+v.stock,0);
    return send(res,200,await db.product.update({where:{id:x.id},data}));
  }
  if(method==="POST" && path==="/api/variants") {
    const x=await body(req), palette=await content();
    if(!validText(x.productId,80)||!sizes.some(s=>s===x.size)||!palette.colors.some((c:any)=>c.name===x.color)||!integer(x.stock)) throw Error("Variante invalide.");
    const result=await db.$transaction(async tx=>{
      const variant=await tx.productVariant.upsert({where:{productId_size_color:{productId:x.productId,size:x.size,color:x.color}},create:{productId:x.productId,size:x.size,color:x.color,stock:x.stock},update:{stock:x.stock}});
      const sum=await tx.productVariant.aggregate({where:{productId:x.productId},_sum:{stock:true}});
      await tx.product.update({where:{id:x.productId},data:{stock:sum._sum.stock??0}});return variant;
    });return send(res,200,result);
  }
  if(method==="GET" && path==="/api/orders") return send(res,200,await db.order.findMany({include:{items:{include:{product:{select:{name:true}}}}},orderBy:{createdAt:"desc"},take:200}));
  if(method==="PATCH" && path==="/api/orders") {
    const x=await body(req);if(!validText(x.id,80)||!["SHIPPED","DELIVERED"].includes(x.status)) throw Error("Étape invalide.");
    const from=x.status==="SHIPPED"?["PAID","PENDING_DELIVERY"]:["SHIPPED"];
    const changed=await db.order.updateMany({where:{id:x.id,status:{in:from}},data:{status:x.status}});
    if(!changed.count) throw Error("Cette commande ne peut pas passer à cette étape.");
    return send(res,200,{ok:true});
  }
  if(method==="GET" && path==="/api/support") return send(res,200,await db.supportRequest.findMany({orderBy:{createdAt:"desc"},take:200}));
  if(method==="PATCH" && path==="/api/support") {
    const x=await body(req);if(!validText(x.id,80)||!statuses.includes(x.status)) throw Error("Statut invalide.");
    return send(res,200,await db.supportRequest.update({where:{id:x.id},data:{status:x.status}}));
  }
  if(method==="GET" && path==="/api/payments") return send(res,200,await db.order.findMany({where:{paymentMethod:{in:["CARD","MOBILE_MONEY"]}},select:{id:true,total:true,status:true,paymentMethod:true,createdAt:true},orderBy:{createdAt:"desc"},take:200}));
  if(method==="GET" && path==="/api/content") return send(res,200,await content());
  if(method==="PUT" && path==="/api/content") {
    const x=await body(req);if(!Object.hasOwn(contentFiles,x.key)) throw Error("Contenu inconnu.");
    validateContent(x.key,x.data);
    if(x.key==="colors") {
      const old=(await content()).colors;
      if(old.some((c:any,i:number)=>c.name!==x.data[i].name) && await db.productVariant.count()) throw Error("Des variantes utilisent ces noms. Conservez les noms existants.");
    }
    await writeFile(resolve(root,contentFiles[x.key]),JSON.stringify(x.data,null,2)+"\n","utf8");return send(res,200,{ok:true});
  }
  send(res,404,{error:"Page introuvable."});
}
function validateContent(key:string,data:any) {
  if(!Array.isArray(data)||!data.length) throw Error("Liste invalide.");
  if(key==="colors" && (data.length!==4||data.some(x=>!validText(x.name,40)||!/^#[0-9a-f]{6}$/i.test(x.hex))||new Set(data.map(x=>x.name.toLowerCase())).size!==4)) throw Error("Couleurs invalides.");
  if(key==="blog" && data.some(x=>!validText(x.id,80)||!validText(x.category,50)||!validText(x.title,150)||!validText(x.excerpt,300)||!Array.isArray(x.paragraphs)||!x.paragraphs.length||x.paragraphs.some((p:unknown)=>!validText(p,4000)))) throw Error("Article invalide.");
  if(key==="designs" && data.some(x=>!validText(x.id,80)||!validText(x.name,100)||!/^#[0-9a-f]{6}$/i.test(x.ink)||!integer(x.shape)||x.shape>5)) throw Error("Motif invalide.");
  if(key!=="colors" && new Set(data.map(x=>x.id)).size!==data.length) throw Error("Identifiants en double.");
}
const server=createServer((req,res)=>{void handle(req,res).catch(e=>send(res,400,{error:e instanceof Error?e.message:"Opération impossible."}));});
server.listen(3101,"127.0.0.1",()=>console.log("Administration locale : http://127.0.0.1:3101"));
process.on("SIGINT",()=>{server.close();void db.$disconnect();});
