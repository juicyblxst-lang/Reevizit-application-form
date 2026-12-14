import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { upload } from '@vercel/blob/client';

type Service = { id:string; name:string; group:string; description:string };
type FileRecord = { pathname:string; name:string; size:number; type:string };
type Detail = { approach:string; deliverables:string; price:string; currency:string; model:string; includes:string; excludes:string; turnaround:string; rush:string; revisions:string; dependencies:string; portfolio:string };
type FormState = {
  name:string; email:string; phone:string; location:string; title:string; experience:string; website:string; linkedin:string;
  services:string[]; details:Record<string,Detail>; strengths:string; role:string; availability:string; capacity:string; timezone:string; engagement:string; notes:string; files:FileRecord[]; websiteTrap:string;
};
const services:Service[] = [
{id:'brand-strategy',name:'Brand strategy & positioning',group:'Creative & Brand',description:'Research, positioning, brand foundations and messaging.'},
{id:'logo',name:'Logo design',group:'Creative & Brand',description:'Logo concepts, marks, responsive variations and exports.'},
{id:'visual-identity',name:'Visual identity & brand guidelines',group:'Creative & Brand',description:'A cohesive visual system and practical usage guidance.'},
{id:'graphic-design',name:'Graphic design & marketing collateral',group:'Creative & Brand',description:'Campaign assets, print and digital communication materials.'},
{id:'ad-creative',name:'Advertising creative',group:'Creative & Brand',description:'Creative concepts and assets for paid or organic campaigns.'},
{id:'packaging',name:'Packaging design',group:'Creative & Brand',description:'Packaging concepts, layouts and production-ready artwork.'},
{id:'uiux',name:'UI/UX & product design',group:'Creative & Brand',description:'Research, user flows, wireframes and interface systems.'},
{id:'pitch-deck',name:'Presentation & pitch deck design',group:'Creative & Brand',description:'Investor, sales and executive presentations.'},
{id:'video',name:'Video production & editing',group:'Creative & Brand',description:'Production, editing, post-production and short-form content.'},
{id:'motion',name:'Motion design, animation & 3D',group:'Creative & Brand',description:'Motion graphics, animation, explainers and 3D visuals.'},
{id:'website',name:'Website design & development',group:'Technology',description:'Business websites, landing pages and CMS-powered sites.'},
{id:'web-app',name:'Web application development',group:'Technology',description:'Custom browser-based products and platforms.'},
{id:'mobile-app',name:'Mobile application development',group:'Technology',description:'iOS, Android and cross-platform mobile applications.'},
{id:'software',name:'Custom software development',group:'Technology',description:'Internal tools, platforms and bespoke software.'},
{id:'ecommerce',name:'E-commerce development',group:'Technology',description:'Online stores, catalogues, checkout and integrations.'},
{id:'ai',name:'AI solutions & integration',group:'Technology',description:'AI assistants, agents, model integration and applied AI.'},
{id:'automation',name:'Business process automation',group:'Technology',description:'Workflow automation and system integrations.'},
{id:'fintech',name:'Fintech & payment solutions',group:'Technology',description:'Payment flows, financial products and fintech infrastructure.'},
{id:'analytics',name:'Data analytics & BI dashboards',group:'Technology',description:'Data pipelines, reporting, analytics and dashboards.'},
{id:'cloud',name:'Cloud infrastructure & DevOps',group:'Technology',description:'Cloud architecture, deployment, reliability and operations.'}
];
const emptyDetail:Detail={approach:'',deliverables:'',price:'',currency:'USD',model:'project',includes:'',excludes:'',turnaround:'',rush:'',revisions:'',dependencies:'',portfolio:''};
const initial:FormState={name:'',email:'',phone:'',location:'',title:'',experience:'',website:'',linkedin:'',services:[],details:{},strengths:'',role:'',availability:'',capacity:'',timezone:'',engagement:'',notes:'',files:[],websiteTrap:''};
const steps=['Profile','Services','Your work','Availability','Review'];
const experienceOptions=['Less than 1 year','1–2 years','3–5 years','6–9 years','10+ years'];
const currencies=['USD','NGN','GBP','EUR','CAD','AUD','GHS','KES','ZAR','Other'];
const pricingModels=[['project','Fixed project fee'],['starting','Starting at / from'],['hourly','Hourly'],['daily','Daily'],['weekly','Weekly'],['retainer','Monthly retainer'],['custom','Depends on scope / custom quote']];
const availabilityOptions=['Available immediately','Available within 2 weeks','Available within a month','Limited availability','Not available now, open to future work'];
const capacityOptions=['One project at a time','2–3 concurrent projects','4–5 concurrent projects','Flexible depending on scope','Part-time / occasional only'];
const engagementOptions=['Fixed-scope projects','Hourly / daily engagements','Ongoing retainers','Open to any suitable engagement'];
const cleanUrl=(value:string)=>value.trim() ? (/^https?:\/\//i.test(value.trim())?value.trim():'https://'+value.trim()) : '';
export default function App(){
 const [form,setForm]=useState<FormState>(initial),[step,setStep]=useState(0),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[uploadProgress,setUploadProgress]=useState(0),[done,setDone]=useState(false),[error,setError]=useState('');
 const selected=useMemo(()=>services.filter(s=>form.services.includes(s.id)),[form.services]);
 const set=<K extends keyof FormState>(key:K,value:FormState[K])=>setForm(p=>({...p,[key]:value}));
 const setDetail=(id:string,key:keyof Detail,value:string)=>setForm(p=>({...p,details:{...p.details,[id]:{...emptyDetail,...p.details[id],[key]:value}}}));
 const toggleService=(id:string)=>setForm(p=>({...p,services:p.services.includes(id)?p.services.filter(x=>x!==id):[...p.services,id],details:p.details[id]?p.details:{...p.details,[id]:{...emptyDetail}}}));
 const validation=()=>{
  if(step===0&&(!form.name.trim()||!/^\S+@\S+\.\S+$/.test(form.email)||!form.location.trim()||!form.title.trim()))return 'Please complete your name, email, location and professional title.';
  if(step===1&&!form.services.length)return 'Select at least one service you can confidently deliver.';
  if(step===2&&selected.some(s=>{const d=form.details[s.id]||emptyDetail;return !d.deliverables.trim()||!d.price.trim()||!d.turnaround.trim()}))return 'For every selected service, add deliverables, pricing and a typical turnaround.';
  if(step===3&&(!form.availability||!form.capacity))return 'Please add your availability and current capacity.';
  return '';
 };
 const next=()=>{const message=validation();if(message){setError(message);return;}setError('');setStep(s=>Math.min(4,s+1));window.scrollTo({top:0,behavior:'smooth'});};
 const back=()=>{setError('');setStep(s=>Math.max(0,s-1));window.scrollTo({top:0,behavior:'smooth'});};
 const addFiles=async(list:FileList|null)=>{
  const files=Array.from(list||[]);if(!files.length)return;
  if(form.files.length+files.length>5){setError('You can attach up to five files.');return;}
  const allowed=['application/pdf','image/jpeg','image/png','image/webp','application/zip','application/x-zip-compressed'];
  for(const file of files){if(file.size>20*1024*1024){setError(file.name+' exceeds the 20 MB per-file limit.');return;}if(!allowed.includes(file.type)){setError('Use PDF, JPG, PNG, WEBP or ZIP files.');return;}}
  setUploading(true);setError('');
  try{
   const applicationId=crypto.randomUUID();
   const progressByFile:Record<string,number>={};
   const totalBytes=files.reduce((sum,file)=>sum+file.size,0);
   const uploaded=await Promise.all(files.map(async file=>{
    const pathname='applications/'+applicationId+'/'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');
    const result=await upload(pathname,file,{access:'private',handleUploadUrl:'/api/upload',multipart:file.size>5*1024*1024,abortSignal:AbortSignal.timeout(120000),onUploadProgress:event=>{progressByFile[file.name]=event.percentage;const completed=files.reduce((sum,item)=>sum+item.size*(progressByFile[item.name]||0)/100,0);setUploadProgress(Math.min(99,Math.round(completed/totalBytes*100)));}});
    progressByFile[file.name]=100;
    return {pathname:result.pathname,name:file.name,size:file.size,type:file.type};
   }));
   set('files',[...form.files,...uploaded]);setUploadProgress(100);
  }catch(e){setError(e instanceof Error?e.message:'One or more files could not be uploaded.');}
  finally{setUploading(false);setTimeout(()=>setUploadProgress(0),1200);}
 };
 const submit=async()=>{
  const message=validation();if(message){setError(message);setStep(0);return;}
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,website:cleanUrl(form.website),linkedin:cleanUrl(form.linkedin),submittedAt:new Date().toISOString()}),signal:AbortSignal.timeout(30000)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'We could not submit your application. Please try again.');
   setDone(true);window.scrollTo({top:0,behavior:'smooth'});
  }catch(e){setError(e instanceof Error?e.message:'Submission failed. Please try again.');}
  finally{setBusy(false);}
 };
 if(done)return <main className="success"><Brand/><div className="success-card"><div className="eyebrow">APPLICATION RECEIVED</div><h1>Good work deserves<br/>good opportunities.</h1><p>Thank you for taking the time to introduce your work to Reevizit. Your application has been received. We’ll review your experience, service scope and pricing, and reach out if there’s a strong fit.</p><span className="success-line">RE: PROFESSIONAL NETWORK</span></div><footer className="success-footer"><Brand/></footer></main>;
 return <div className="app-shell">
  <header className="topbar"><Brand/></header>
  <section className="intro"><div className="intro-copy"><h1>GOOD WORK DESERVES<br/><em>GOOD OPPORTUNITIES.</em></h1><p>Tell us what you do, how you work, and where you do your best work. We’re interested in people who care about the details.</p></div></section>
  <main className="form-wrap">
   <div className="form-heading"><div><div className="eyebrow">YOUR APPLICATION</div><h2>Let’s get to know your work.</h2></div><div className="step-count">0{step+1} <span>/ 05</span></div></div>
   <nav className="progress" aria-label="Application progress">{steps.map((name,i)=><button key={name} className={i===step?'active':i<step?'done':''} onClick={()=>{if(i<step){setStep(i);setError('');}}}><span>{String(i+1).padStart(2,'0')}</span>{name}</button>)}</nav>
   {step===0&&<section className="step-panel"><Section number="01" title="Professional profile" copy="Start with the essentials. We want to know who you are and where to see your work."/>
    <div className="fields two">
     <Field label="Full name *"><input value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Your full name" autoComplete="name"/></Field>
     <Field label="Email address *"><input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="you@example.com" autoComplete="email"/></Field>
     <Field label="Phone / WhatsApp"><input value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+234 ..."/></Field>
     <Field label="Location *"><input value={form.location} onChange={e=>set('location',e.target.value)} placeholder="City, country"/></Field>
     <Field label="Professional title *"><input value={form.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. Brand designer, full-stack developer"/></Field>
     <Field label="Years of professional experience"><select value={form.experience} onChange={e=>set('experience',e.target.value)}><option value="">Select experience</option>{experienceOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
     <Field label="Portfolio / personal website"><input value={form.website} onChange={e=>set('website',e.target.value)} placeholder="https://"/></Field>
     <Field label="LinkedIn profile"><input value={form.linkedin} onChange={e=>set('linkedin',e.target.value)} placeholder="https://linkedin.com/in/..."/></Field>
    </div>
   </section>}
   {step===1&&<section className="step-panel"><Section number="02" title="What can you deliver?" copy="Select every service you personally have the capability and experience to deliver. You’ll describe your scope and pricing separately for each one."/>
    {['Creative & Brand','Technology'].map(group=><div className="service-group" key={group}><div className="group-title">{group}<span>{services.filter(s=>s.group===group).length} SERVICE AREAS</span></div><div className="service-grid">{services.filter(s=>s.group===group).map(s=><button type="button" key={s.id} className={'service-card '+(form.services.includes(s.id)?'chosen':'')} onClick={()=>toggleService(s.id)}><span className="service-check">{form.services.includes(s.id)?'✓':'+'}</span><strong>{s.name}</strong><small>{s.description}</small></button>)}</div></div>)}
    <div className="selection-note">{form.services.length} service area{form.services.length===1?'':'s'} selected</div>
   </section>}
   {step===2&&<section className="step-panel"><Section number="03" title="Define your offer." copy="We ask these questions for each service so we can understand the actual scope, deliverables and commercial terms behind your work."/>
    {selected.length===0?<p className="empty-state">Go back and select at least one service area.</p>:selected.map((service,index)=>{const d={...emptyDetail,...form.details[service.id]};return <article className="service-detail" key={service.id}><div className="detail-head"><span>{String(index+1).padStart(2,'0')}</span><div><h4>{service.name}</h4><p>{service.description}</p></div></div><div className="fields two">
     <Field label="How do you approach this work?"><textarea rows={3} value={d.approach} onChange={e=>setDetail(service.id,'approach',e.target.value)} placeholder="Briefly describe your process, from brief to delivery."/></Field>
     <Field label="What exactly does the client receive? *"><textarea rows={3} value={d.deliverables} onChange={e=>setDetail(service.id,'deliverables',e.target.value)} placeholder="List the deliverables in your own words. Be specific about formats, quantities and handoff."/></Field>
     <Field label="Your price / starting price *"><input value={d.price} onChange={e=>setDetail(service.id,'price',e.target.value)} placeholder="e.g. 750 or 150,000"/></Field>
     <Field label="Currency"><select value={d.currency} onChange={e=>setDetail(service.id,'currency',e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></Field>
     <Field label="How do you charge?"><select value={d.model} onChange={e=>setDetail(service.id,'model',e.target.value)}>{pricingModels.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></Field>
     <Field label="Typical turnaround *"><input value={d.turnaround} onChange={e=>setDetail(service.id,'turnaround',e.target.value)} placeholder="e.g. 10–14 working days"/></Field>
     <Field label="What is included in that price?"><textarea rows={3} value={d.includes} onChange={e=>setDetail(service.id,'includes',e.target.value)} placeholder="Meetings, source files, testing, documentation, support, etc."/></Field>
     <Field label="What is excluded or charged extra?"><textarea rows={3} value={d.excludes} onChange={e=>setDetail(service.id,'excludes',e.target.value)} placeholder="Add-ons, third-party costs, extra pages, extra concepts, hosting, etc."/></Field>
     <Field label="Revisions / change policy"><textarea rows={2} value={d.revisions} onChange={e=>setDetail(service.id,'revisions',e.target.value)} placeholder="How many rounds are included? How do you handle changes?"/></Field>
     <Field label="Rush delivery"><input value={d.rush} onChange={e=>setDetail(service.id,'rush',e.target.value)} placeholder="Can you expedite? What changes in the fee?"/></Field>
     <Field label="What do you need from the client?"><textarea rows={2} value={d.dependencies} onChange={e=>setDetail(service.id,'dependencies',e.target.value)} placeholder="Content, access, assets, approvals, technical requirements..."/></Field>
     <Field label="Relevant work / case study links"><textarea rows={2} value={d.portfolio} onChange={e=>setDetail(service.id,'portfolio',e.target.value)} placeholder="Paste links to examples that demonstrate this service."/></Field>
    </div></article>})}
   </section>}
   {step===3&&<section className="step-panel"><Section number="04" title="How do you work?" copy="We work with independent professionals on a project basis. Help us understand your strengths, role and capacity."/>
    <div className="fields two">
     <Field label="What are your strongest capabilities?"><textarea rows={4} value={form.strengths} onChange={e=>set('strengths',e.target.value)} placeholder="What do you do particularly well? What kind of problems do you enjoy solving?"/></Field>
     <Field label="What role do you usually play on a project?"><textarea rows={4} value={form.role} onChange={e=>set('role',e.target.value)} placeholder="Solo specialist, lead, part of a team, subcontractor, strategic partner..."/></Field>
     <Field label="Current availability *"><select value={form.availability} onChange={e=>set('availability',e.target.value)}><option value="">Select availability</option>{availabilityOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
     <Field label="How much work can you take on? *"><select value={form.capacity} onChange={e=>set('capacity',e.target.value)}><option value="">Select capacity</option>{capacityOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
     <Field label="Time zone"><input value={form.timezone} onChange={e=>set('timezone',e.target.value)} placeholder="e.g. WAT (UTC+1)"/></Field>
     <Field label="Preferred engagement"><select value={form.engagement} onChange={e=>set('engagement',e.target.value)}><option value="">Select preference</option>{engagementOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
    </div>
    <div className="field-block"><label>Anything else we should know?</label><textarea rows={4} value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Certifications, tools, languages, specialist experience, working preferences or context you’d like us to consider."/></div>
    <div className="upload-panel"><div><div className="eyebrow">PORTFOLIO ATTACHMENTS</div><h4>Show us the work.</h4><p>Attach selected samples, case studies or a portfolio PDF. Up to five files, 20 MB each. PDF, JPG, PNG, WEBP and ZIP.</p></div><label className="upload-button">{uploading?(uploadProgress===0?'Connecting to secure storage…':'Uploading '+uploadProgress+'%…'):'＋ Add files'}<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.zip" onChange={e=>{void addFiles(e.target.files);e.currentTarget.value='';}} disabled={uploading||form.files.length>=5}/></label>
     {uploading&&<div className="upload-progress" role="status"><div style={{width:uploadProgress+'%'}}/></div>}{form.files.length>0&&<div className="file-list">{form.files.map(file=><div key={file.pathname}><span>{file.name}</span><button type="button" onClick={()=>set('files',form.files.filter(f=>f.pathname!==file.pathname))}>Remove</button></div>)}</div>}
    </div>
   </section>}
   {step===4&&<section className="step-panel"><Section number="05" title="Review your application." copy="Check the information below before sending it to the Reevizit team."/>
    <div className="review-card">
     <ReviewRow label="PROFESSIONAL" onEdit={()=>setStep(0)}><strong>{form.name}</strong><p>{form.title} · {form.location}</p><p>{form.email}{form.phone?' · '+form.phone:''}</p><p>{form.experience||'Experience not specified'}{form.website?' · '+form.website:''}</p></ReviewRow>
     <ReviewRow label="SELECTED SERVICES" onEdit={()=>setStep(1)}>{selected.map(s=>{const d={...emptyDetail,...form.details[s.id]};return <div className="review-service" key={s.id}><strong>{s.name}</strong><p>{d.currency} {d.price} · {d.model} · {d.turnaround}</p><small>{d.deliverables}</small></div>})}</ReviewRow>
     <ReviewRow label="AVAILABILITY & CAPACITY" onEdit={()=>setStep(3)}><strong>{form.availability}</strong><p>{form.capacity}{form.timezone?' · '+form.timezone:''}</p><p>{form.engagement}</p></ReviewRow>
     <ReviewRow label="ATTACHMENTS" onEdit={()=>setStep(3)}><p>{form.files.length?form.files.map(f=>f.name).join(', '):'No files attached'}</p></ReviewRow>
    </div>
    <p className="consent">By submitting, you confirm that the information is accurate and that you are applying as an independent professional. Submission does not guarantee work, employment or acceptance into the network.</p>
    <div className="honeypot"><label>Leave this field empty<input value={form.websiteTrap} onChange={e=>set('websiteTrap',e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
   </section>}
   {error&&<div className="error" role="alert">{error}</div>}
   <div className="form-actions">{step>0?<button className="back-button" onClick={back}><ArrowLeft size={15}/> Back</button>:<span className="required-note">* REQUIRED FIELDS</span>}{step<4?<button className="primary-button" onClick={next}>Continue <span>→</span></button>:<button className="primary-button" onClick={()=>void submit()} disabled={busy||uploading}>{busy?'Submitting…':'Submit application'} <span>→</span></button>}</div>
  </main>
  <footer className="site-footer"><Brand/><span>© {new Date().getFullYear()}</span></footer>
 </div>;
}
function Brand(){return <a className="brand" href="https://reevizit.vercel.app" aria-label="Reevizit home"><img src="/brand/reevizit-wordmark.svg" alt="Reevizit"/></a>}
function Section({number,title,copy}:{number:string;title:string;copy:string}){return <div className="section-intro"><span className="section-no">{number}</span><div><h3>{title}</h3><p>{copy}</p></div></div>}
function Field({label,children}:{label:string;children:React.ReactNode}){return <div className="field"><label>{label}</label>{children}</div>}
function ReviewRow({label,children,onEdit}:{label:string;children:React.ReactNode;onEdit:()=>void}){return <div className="review-row"><div><span className="review-label">{label}</span>{children}</div><button type="button" onClick={onEdit}>Edit</button></div>}
