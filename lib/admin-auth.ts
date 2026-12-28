import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
const COOKIE="am_admin_session"; const encoder=new TextEncoder();
const toBase64Url=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const fromBase64Url=(v:string)=>Uint8Array.from(atob(v.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-v.length%4)%4)),c=>c.charCodeAt(0));
async function secret(){const {env}=getCloudflareContext();const v=(env as unknown as {ADMIN_PASSWORD?:string}).ADMIN_PASSWORD;if(!v)throw new Error("ADMIN_PASSWORD secret is not configured");return v;}
async function sign(value:string,keyValue:string){const key=await crypto.subtle.importKey("raw",encoder.encode(keyValue),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(value)));}
function equal(a:Uint8Array,b:Uint8Array){let d=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)d|=(a[i]??0)^(b[i]??0);return d===0;}
export async function verifyPassword(candidate:string){const s=await secret();return equal(await sign(candidate,s),await sign(s,s));}
export async function createSession(){const s=await secret();const p=toBase64Url(encoder.encode(JSON.stringify({exp:Date.now()+8*60*60*1000,nonce:crypto.randomUUID()})));return p+"."+toBase64Url(await sign(p,s));}
export async function hasAdminSession(req:NextRequest){try{const token=req.cookies.get(COOKIE)?.value;if(!token)return false;const [p,sig,extra]=token.split(".");if(!p||!sig||extra)return false;const s=await secret();if(!equal(await sign(p,s),fromBase64Url(sig)))return false;const data=JSON.parse(new TextDecoder().decode(fromBase64Url(p)));return Number.isFinite(data.exp)&&data.exp>Date.now();}catch{return false;}}
export function setSessionCookie(r:NextResponse,t:string){r.cookies.set(COOKIE,t,{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:8*60*60});}
export function clearSessionCookie(r:NextResponse){r.cookies.set(COOKIE,"",{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:0});}
export function sameOrigin(req:NextRequest){const o=req.headers.get("origin");return !o||new URL(o).host===req.nextUrl.host;}
