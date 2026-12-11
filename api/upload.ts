import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
export default async function handler(request: Request) {
 if(request.method!=="POST") return new Response("Method not allowed",{status:405});
 try {
  const body=(await request.json()) as HandleUploadBody;
  const result=await handleUpload({
   body,request,
   onBeforeGenerateToken:async(pathname)=>{
    if(!pathname.startsWith("applications/")||pathname.length>220) throw new Error("Invalid upload path");
    return {allowedContentTypes:["application/pdf","image/jpeg","image/png","image/webp","application/zip","application/x-zip-compressed"],maximumSizeInBytes:20*1024*1024,addRandomSuffix:true,tokenPayload:JSON.stringify({purpose:"professional-application"})};
   },
   onUploadCompleted:async()=>{}
  });
  return Response.json(result);
 }catch(error){return Response.json({error:error instanceof Error?error.message:"Upload failed"},{status:400});}
}