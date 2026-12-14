import { createHmac, randomUUID } from "node:crypto";
const esc=(value:unknown)=>String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
const signedFile=(pathname:string,base:string,secret:string,filename:string)=>{
 const payload=Buffer.from(JSON.stringify({pathname,filename,exp:Date.now()+7*24*60*60*1000})).toString("base64url");
 const sig=createHmac("sha256",secret).update(payload).digest("base64url");
 return base+"/api/file?token="+payload+"."+sig;
};
export async function POST(request:Request){
 if(request.method!=="POST") return new Response("Method not allowed",{status:405});
 try{
  const data=await request.json() as any;
  if(data.websiteTrap) return Response.json({ok:true});
  if(!data.name||!data.email||!data.location||!data.title||!Array.isArray(data.services)||!data.services.length) return Response.json({error:"Please complete the required application details."},{status:400});
  const recipient=process.env.APPLICATION_RECIPIENT_EMAIL,apiKey=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL,secret=process.env.FILE_LINK_SECRET;
  if(!recipient||!apiKey||!from||!secret) return Response.json({error:"The application inbox is not configured yet. Your answers have not been sent. Please contact Reevizit directly for now."},{status:503});
  const base="https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL||"");
  const fileLinks=(Array.isArray(data.files)?data.files:[]).map((f:any)=>({name:esc(f.name),url:signedFile(String(f.pathname||""),base,secret,String(f.name||"application-file"))}));
  const serviceRows=data.services.map((id:string)=>{
   const d=data.details?.[id]||{};
   return '<section style="padding:16px 0;border-bottom:1px solid #ddd"><h3>'+esc(id)+'</h3><p><b>Deliverables:</b> '+esc(d.deliverables)+'</p><p><b>Approach:</b> '+esc(d.approach)+'</p><p><b>Price:</b> '+esc(d.currency)+' '+esc(d.price)+' ('+esc(d.model)+')</p><p><b>Turnaround:</b> '+esc(d.turnaround)+'</p><p><b>Included:</b> '+esc(d.includes)+'</p><p><b>Excluded:</b> '+esc(d.excludes)+'</p><p><b>Revisions:</b> '+esc(d.revisions)+'</p><p><b>Rush:</b> '+esc(d.rush)+'</p><p><b>Client dependencies:</b> '+esc(d.dependencies)+'</p><p><b>Portfolio:</b> '+esc(d.portfolio)+'</p></section>';
  }).join("");
  const fields=[["Name",data.name],["Email",data.email],["Phone",data.phone],["Location",data.location],["Professional title",data.title],["Experience",data.experience],["Website",data.website],["LinkedIn",data.linkedin],["Strengths",data.strengths],["Project role",data.role],["Availability",data.availability],["Capacity",data.capacity],["Timezone",data.timezone],["Engagement",data.engagement],["Other notes",data.notes]];
  const profile=fields.map(([k,v])=>'<p><b>'+esc(k)+':</b> '+esc(v)+'</p>').join("");
  const attachments=fileLinks.length?'<h3>Portfolio attachments</h3>'+fileLinks.map((f:any)=>'<p><a href="'+f.url+'">'+f.name+'</a></p>').join(""):'<p>No attachments.</p>';
  const emailHtml='<div style="font-family:Arial,sans-serif;color:#171815;max-width:760px;margin:auto"><h1>New Reevizit professional application</h1><p>Submitted '+esc(data.submittedAt||new Date().toISOString())+'</p><h2>Professional profile</h2>'+profile+'<h2>Selected services & terms</h2>'+serviceRows+attachments+'</div>';
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({from,to:[recipient],reply_to:data.email,subject:"Professional application — "+data.name,html:emailHtml}),signal:AbortSignal.timeout(15000)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) return Response.json({error:result.message||"Email delivery failed. Please try again."},{status:502});
  return Response.json({ok:true,id:result.id||randomUUID()});
 }catch(error){console.error("Application submission failed",error);return Response.json({error:"We couldn't submit your application. Please try again."},{status:500});}
}