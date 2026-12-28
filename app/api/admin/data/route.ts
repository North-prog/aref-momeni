import { NextRequest,NextResponse } from "next/server";
import { hasAdminSession,sameOrigin } from "@/lib/admin-auth";
import { readStore,storeKV,defaultSettings } from "@/lib/store";
import type { Product,Collection } from "@/types";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(req:NextRequest){if(!(await hasAdminSession(req)))return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await readStore());}
export async function PUT(req:NextRequest){
 if(!(await hasAdminSession(req)))return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const raw=await req.text();if(raw.length>4_500_000)return NextResponse.json({error:"Payload too large. Resize images before upload."},{status:413});
  const body=JSON.parse(raw) as {products:Product[];collections:Collection[];settings:typeof defaultSettings};
  if(!Array.isArray(body.products)||!Array.isArray(body.collections)||!body.settings)return NextResponse.json({error:"Invalid store data"},{status:400});
  if(body.products.length>300||body.collections.length>50)return NextResponse.json({error:"Too many records"},{status:400});
  for(const p of body.products){if(!p||typeof p.id!=="string"||typeof p.name!=="string"||typeof p.price!=="number"||!Array.isArray(p.images)||p.images.length!==2||!Array.isArray(p.sizes))return NextResponse.json({error:"Invalid product"},{status:400});if(p.images.some(v=>typeof v!=="string"||v.length>3_000_000))return NextResponse.json({error:"Invalid or oversized image"},{status:400});}
  if(!["USD","EUR","IRR","IRT"].includes(body.settings.currency)||!["en","fa"].includes(body.settings.language))return NextResponse.json({error:"Invalid store settings"},{status:400});
  const kv=storeKV();await Promise.all([kv.put("store:products",JSON.stringify(body.products)),kv.put("store:collections",JSON.stringify(body.collections)),kv.put("store:settings",JSON.stringify({...defaultSettings,...body.settings}))]);
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Could not save store data"},{status:400});}
}
