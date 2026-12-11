import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, CloudUpload, FileText, Plus, Trash2 } from 'lucide-react';

type Service = { name: string; description: string; startingPrice: string; currency: string };
type FormState = {
  fullName: string; email: string; phone: string; location: string; portfolio: string; linkedin: string;
  about: string; years: string; services: Service[]; process: string; availability: string;
  rateType: string; rate: string; terms: string; files: File[];
};
const initial: FormState = {
  fullName:'', email:'', phone:'', location:'', portfolio:'', linkedin:'', about:'', years:'',
  services:[{name:'',description:'',startingPrice:'',currency:'USD'}], process:'', availability:'',
  rateType:'Per project', rate:'', terms:'', files:[]
};
const steps = ['Introduce yourself','Define your services','Share your terms'];
const currencies = ['USD','NGN','GBP','EUR'];
const years = ['Less than 1 year','1–2 years','3–5 years','6–10 years','10+ years'];
const availabilityOptions = ['Immediately','Within 2 weeks','Within a month','Flexible'];

export default function App() {
  const [form,setForm] = useState<FormState>(initial);
  const [step,setStep] = useState(0);
  const [busy,setBusy] = useState(false);
  const [done,setDone] = useState(false);
  const [error,setError] = useState('');
  const [drag,setDrag] = useState(false);
  const progress = useMemo(()=>((step+1)/3)*100,[step]);
  const update = <K extends keyof FormState>(key:K,value:FormState[K])=>setForm(p=>({...p,[key]:value}));
  const updateService = (i:number,key:keyof Service,value:string)=>update('services',form.services.map((s,n)=>n===i?{...s,[key]:value}:s));
  const addFiles = (list:FileList|null)=>{ if(!list)return; const allowed=Array.from(list).filter(f=>f.size<=10*1024*1024); update('files',[...form.files,...allowed].slice(0,5)); };
  const canContinue = () => {
    if(step===0) return !!(form.fullName.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)&&form.phone.trim()&&form.about.trim());
    if(step===1) return form.services.some(s=>s.name.trim()&&s.description.trim());
    return !!(form.availability&&form.rate.trim()&&form.terms.trim());
  };
  const next = ()=>{setError('');if(!canContinue()){setError('Please complete the required fields before continuing.');return;}setStep(s=>Math.min(2,s+1));window.scrollTo({top:0,behavior:'smooth'});};
  const submit = async(e:FormEvent)=>{e.preventDefault();if(!canContinue()){setError('Please complete the required fields.');return;}setBusy(true);setError('');
    try {
      const payload=new FormData();
      Object.entries(form).forEach(([key,value])=>{
        if(key==='files') form.files.forEach(file=>payload.append('files',file));
        else if(key==='services') payload.append('services',JSON.stringify(value));
        else payload.append(key,String(value));
      });
      const response=await fetch('/api/submit',{method:'POST',body:payload});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.error||'We could not submit your application. Please try again.');
      setDone(true);window.scrollTo({top:0,behavior:'smooth'});
    } catch(err){setError(err instanceof Error?err.message:'Submission failed. Please try again.');}
    finally{setBusy(false);}
  };
  if(done) return <main className="success"><Brand/><div className="success-card"><div className="success-icon"><CheckCircle2 size={27}/></div><p className="eyebrow">APPLICATION RECEIVED</p><h1>Good work starts with a conversation.</h1><p>Thanks for introducing yourself to Reevizit. Your application has been submitted. We’ll review your details and reach out if there’s a fit.</p><a className="button" href="https://reevizit.vercel.app">Return to Reevizit <ArrowRight size={16}/></a></div><Footer/></main>;
  return <div className="shell">
    <header className="topbar"><Brand/><span className="topbar-note">PROFESSIONAL APPLICATION</span></header>
    <main className="layout">
      <section className="intro">
        <p className="eyebrow">GOOD WORK DESERVES GOOD OPPORTUNITIES</p>
        <h1>Let’s make<br/>something <em>matter.</em></h1>
        <p className="intro-copy">Tell us what you do, how you do it, and where you do your best work. We’re interested in people who care about the details.</p>
        <div className="paper" aria-hidden="true"><div className="paper-top"><span>REEVIZIT / TALENT</span><span>01—03</span></div><div className="paper-line"/><div className="paper-heading">Your next<br/>good project.</div><div className="paper-line"/><div className="paper-bottom"><span><i/> APPLICATION FORM</span><span>EST. 2026</span></div><div className="paper-stamp">R.</div></div>
        <div className="intro-foot"><span>INDEPENDENT MINDS.</span><span>GOOD WORK, TOGETHER.</span></div>
      </section>
      <section className="form-panel">
        <div className="form-head"><div><p className="eyebrow">YOUR APPLICATION</p><h2>{steps[step]}</h2></div><span className="step-mark">0{step+1} <i>/ 03</i></span></div>
        <div className="progress"><span style={{width:progress+'%'}}/></div>
        <div className="step-labels">{steps.map((s,i)=><span className={i===step?'active':i<step?'complete':''} key={s}>{i<step?<Check size={12}/>:null}{s}</span>)}</div>
        <form onSubmit={submit} noValidate>
          {step===0&&<div className="fields">
            <Field label="Full name" required><input value={form.fullName} onChange={e=>update('fullName',e.target.value)} placeholder="Your name" autoComplete="name"/></Field>
            <div className="field-grid"><Field label="Email address" required><input type="email" value={form.email} onChange={e=>update('email',e.target.value)} placeholder="you@example.com" autoComplete="email"/></Field><Field label="Phone number" required><input value={form.phone} onChange={e=>update('phone',e.target.value)} placeholder="+234 000 000 0000" autoComplete="tel"/></Field></div>
            <div className="field-grid"><Field label="Location"><input value={form.location} onChange={e=>update('location',e.target.value)} placeholder="City, country"/></Field><Field label="Years of experience"><select value={form.years} onChange={e=>update('years',e.target.value)}><option value="">Select experience</option>{years.map(x=><option key={x}>{x}</option>)}</select></Field></div>
            <Field label="Portfolio or website"><input value={form.portfolio} onChange={e=>update('portfolio',e.target.value)} placeholder="https://"/></Field>
            <Field label="LinkedIn profile"><input value={form.linkedin} onChange={e=>update('linkedin',e.target.value)} placeholder="https://linkedin.com/in/"/></Field>
            <Field label="Tell us about yourself" hint="A little about your background, your strengths, and the work you enjoy." required><textarea rows={5} value={form.about} onChange={e=>update('about',e.target.value)} placeholder="I'm a…"/></Field>
          </div>}
          {step===1&&<div className="fields">
            <p className="section-copy">What kind of work can you take on? Be clear about your strengths and the deliverables you’re confident owning.</p>
            {form.services.map((s,i)=><div className="service-card" key={i}><div className="service-card-head"><span>SERVICE 0{i+1}</span>{form.services.length>1&&<button type="button" className="icon-button" onClick={()=>update('services',form.services.filter((_,n)=>n!==i))} aria-label="Remove service"><Trash2 size={15}/></button>}</div><Field label="Service or specialty" required><input value={s.name} onChange={e=>updateService(i,'name',e.target.value)} placeholder="e.g. Brand identity design"/></Field><Field label="What do you deliver?" required><textarea rows={3} value={s.description} onChange={e=>updateService(i,'description',e.target.value)} placeholder="Describe your process and deliverables…"/></Field><div className="field-grid"><Field label="Starting price"><input value={s.startingPrice} onChange={e=>updateService(i,'startingPrice',e.target.value)} placeholder="e.g. 500"/></Field><Field label="Currency"><select value={s.currency} onChange={e=>updateService(i,'currency',e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></Field></div></div>)}
            {form.services.length<6&&<button type="button" className="add-service" onClick={()=>update('services',[...form.services,{name:'',description:'',startingPrice:'',currency:'USD'}])}><Plus size={15}/> Add another service</button>}
            <Field label="How do you usually approach a project?" hint="Optional"><textarea rows={4} value={form.process} onChange={e=>update('process',e.target.value)} placeholder="Share how you work with clients and deliver projects…"/></Field>
            <Field label="Work samples or supporting files" hint="PDF, images, or documents. Up to 5 files, 10MB each."><div className={'dropzone '+(drag?'drag':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);addFiles(e.dataTransfer.files)}}><input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" onChange={e=>addFiles(e.target.files)}/><CloudUpload size={22}/><strong>Drop files here, or <u>browse</u></strong><span>Up to 5 files · 10MB maximum each</span></div>{form.files.length>0&&<div className="file-list">{form.files.map((f,i)=><div className="file-item" key={i}><FileText size={15}/><span>{f.name}</span><button type="button" onClick={()=>update('files',form.files.filter((_,n)=>n!==i))} aria-label="Remove file"><Trash2 size={14}/></button></div>)}</div>}</Field>
          </div>}
          {step===2&&<div className="fields">
            <p className="section-copy">A few practical details help us match you with the right opportunities and set expectations from the start.</p>
            <Field label="When can you start?" required><select value={form.availability} onChange={e=>update('availability',e.target.value)}><option value="">Choose availability</option>{availabilityOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
            <div className="field-grid"><Field label="How do you price your work?"><select value={form.rateType} onChange={e=>update('rateType',e.target.value)}><option>Per project</option><option>Hourly</option><option>Monthly retainer</option><option>Depends on scope</option></select></Field><Field label="Typical starting rate" required><input value={form.rate} onChange={e=>update('rate',e.target.value)} placeholder="e.g. 500 USD"/></Field></div>
            <Field label="Working terms and expectations" required hint="Mention payment terms, revisions, timelines, communication preferences, or anything we should know."><textarea rows={7} value={form.terms} onChange={e=>update('terms',e.target.value)} placeholder="My usual terms are…"/></Field>
            <div className="review-note"><CheckCircle2 size={17}/><p>Your application will be reviewed by the Reevizit team. We’ll contact you directly if an opportunity looks like a good fit.</p></div>
            <label className="consent"><input type="checkbox" required/><span>I confirm that the information provided is accurate and agree to be contacted about professional opportunities through Reevizit.</span></label>
          </div>}
          {error&&<div className="error-message" role="alert">{error}</div>}
          <div className="form-actions">{step>0?<button type="button" className="back-button" onClick={()=>{setError('');setStep(s=>s-1)}}><ArrowLeft size={16}/> Back</button>:<span className="required-note">* REQUIRED FIELDS</span>}{step<2?<button type="button" className="button" onClick={next}>Continue <ArrowRight size={16}/></button>:<button className="button" type="submit" disabled={busy}>{busy?'Submitting…':'Submit application'} <ArrowRight size={16}/></button>}</div>
        </form>
      </section>
    </main>
    <Footer/>
  </div>;
}
function Brand(){return <a className="brand" href="https://reevizit.vercel.app" aria-label="Reevizit home"><img src="/brand/reevizit-wordmark.svg" alt="Reevizit"/></a>}
function Footer(){return <footer className="footer"><span>Reevizit</span><span>© {new Date().getFullYear()}</span></footer>}
function Field({label,required,hint,children}:{label:string;required?:boolean;hint?:string;children:React.ReactNode}){return <div className="field"><label>{label}{required&&<b> *</b>}</label>{hint&&<small>{hint}</small>}{children}</div>}
