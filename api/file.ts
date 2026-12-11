import { createHmac, timingSafeEqual } from "node:crypto";
import { get } from "@vercel/blob";
export default async function handler(request:Request) {
 if(request.method!=="GET") return new Response("Method not allowed",{status:405});
 try {
  const token=new URL(request.url).searchParams.get("token")||"";
  const [payload,sig]=token.split(".");
  const secret=process.env.FILE_LINK_SECRET;
  if(!payload||!sig||!secret) return new Response("Invalid link",{status:401});
  const expected=createHmac("sha256",secret).update(payload).digest("base64url");
  const a=Buffer.from(sig),b=Buffer.from(expected);
  if(a.length!==b.length||!timingSafeEqual(a,b)) return new Response("Invalid link",{status:401});
  const data=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
  if(!data.pathname?.startsWith("applications/")||data.exp<Date.now()) return new Response("Link expired",{status:403});
  const result=await get(data.pathname,{access:"private"});
  if(!result||result.statusCode!==200||!result.stream) return new Response("File not found",{status:404});
  return new Response(result.stream,{headers:{"Content-Type":result.blob.contentType||"application/octet-stream","Content-Disposition":result.blob.contentDisposition||'attachment; filename="application-file"',"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}});
 }catch{return new Response("Unable to retrieve file",{status:500});}
}