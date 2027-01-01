// Applies the VFIT 2026 app design layer to the built site/index.html.
// Runs after the existing production build steps. Idempotent.
const fs=require('fs');
const path=require('path');
const vm=require('vm');

const root=process.cwd();
const here=__dirname;
const site=path.join(root,'site');
const indexPath=path.join(site,'index.html');
const MARK='VFIT_2026_SITE_LAYER';
const VERSION=require('crypto').createHash('md5').update(fs.readFileSync(path.join(here,'vfit-2026.js'))).update(fs.readFileSync(path.join(here,'vfit-2026.css'))).update(fs.readFileSync(path.join(here,'vfit-bse.css'))).update(fs.readFileSync(path.join(here,'vfit-bse2.css'))).update(fs.readFileSync(path.join(here,'vfit-home4.css'))).digest('hex').slice(0,10);

let html=fs.readFileSync(indexPath,'utf8');
if(html.includes(MARK)){console.log('VFIT 2026 layer already applied');process.exit(0);}

function once(from,to){
  const n=html.split(from).length-1;
  if(n!==1)throw new Error('Expected exactly one "'+from+'" but found '+n);
  html=html.replace(from,to);
}

// 1. Hand the header, homepage and footer to the new components.
once('function HomePage(','function VFLegacyHomePage(');
once('function Navigation(','function VFLegacyNavigation(');
once('function Footer(','function VFLegacyFooter(');
const PAGE_NAMES=["PricingPage", "TrainersPage", "VFResultsPage", "VFLocationsPage", "VFContactPage", "AboutPage", "LoginPage", "SignupPage", "StartHereFlow", "ApplicationPage", "WorkoutProgramsPage", "ProgramLibraryPage", "LegalPage", "PremiumTrainingDirectionPage", "DashboardPage", "GlobalSearchPage"];
for(const n of PAGE_NAMES)once('function '+n+'(','function VFLegacy'+n+'(');

// 1b. Event story page (PINK Beach Burn 2026) gets its own page key and address.
once("currentPage==='results'&&/*#__PURE__*/React.createElement(VFResultsPage,{setCurrentPage:setCurrentPage}),",
  "currentPage==='pinkbeachburn'&&React.createElement(VFEventStoryPage,{setCurrentPage:setCurrentPage}),currentPage==='results'&&/*#__PURE__*/React.createElement(VFResultsPage,{setCurrentPage:setCurrentPage}),");
once("'refund-policy':'refund'};return map[cand]","'refund-policy':'refund','pink-beach-burn':'pinkbeachburn',events:'pinkbeachburn'};return map[cand]");
once("const vfT={home:\"VFITNESS Bahamas | Nassau's Premium Body Transformation System\"","const vfT={pinkbeachburn:'PINK Beach Burn 2026 | VFitness Bahamas',home:\"VFITNESS | Semi Private Coaching in Nassau, The Bahamas\"");

// 1c. Start Here: step 1 is the goal only. Delivery choices (online, group) live in step 2, semi private first.
once('const GOALS=withChoice(["Flat stomach + glutes","Flat stomach + chest and arms","Weight loss","Body recomposition","Muscle gain","Athletic performance","Online coaching","Group training","Not sure yet"],data.goal);',
  'const GOALS=withChoice(["Weight loss","Muscle gain","Body recomposition","Strength or performance","Not sure yet"],data.goal);');
once('const TYPES=withChoice(["1 on 1","Semi private","Group training","Online coaching","Not sure yet"],data.trainingType);',
  'const TYPES=withChoice(["Semi private in Nassau (up to 4)","Online coaching","Group training","1 on 1 (by request)","Help me choose"],data.trainingType);');
// Prefilled training types from site buttons map onto the listed choices.
once("if(pre.trainingType==='Group')pre.trainingType='Group training';",
  "if(pre.trainingType==='Group')pre.trainingType='Group training';if(/^semi/i.test(pre.trainingType||''))pre.trainingType='Semi private in Nassau (up to 4)';if(/^1 on 1/i.test(pre.trainingType||''))pre.trainingType='1 on 1 (by request)';if(/^online|^elite/i.test(pre.trainingType||''))pre.trainingType='Online coaching';");
once("\"A VFITNESS coach will contact you on WhatsApp to book your consultation. Want to move faster? Message us now and mention your reference.\"",
  "\"Your request has been received. A coach will contact you to discuss your goal and confirm a consultation. Want to move faster? Message us on WhatsApp and mention your reference.\"");
once('{title:"What is your main goal?",body:choiceStep(GOALS,\'goal\',\'Main goal\')},','{title:"What is your main goal? Pick one.",body:choiceStep(GOALS,\'goal\',\'Main goal\')},');
once('{title:"How do you want to train?",body:choiceStep(TYPES,\'trainingType\',\'Training type\')},','{title:"How do you want to train? Pick one.",body:choiceStep(TYPES,\'trainingType\',\'Training type\')},');
// 1d. Anonymous funnel hooks (no answers, no contact details) and a confirmation that says request, not booking.
once("const pickNext=(k,v)=>{set(k,v);setErr('');setStep(s=>s+1);",
  "const pickNext=(k,v)=>{set(k,v);setErr('');try{window.vfTrack&&window.vfTrack('inquiry_step_completed',{step:step+1});}catch(_){}setStep(s=>s+1);");
once('if(saved){setAppId(applicationId);setDone(true);}',
  "if(saved){try{window.vfTrack&&window.vfTrack('consultation_request_accepted',{});}catch(_){}setAppId(applicationId);setDone(true);}");
once('style:{outline:\'none\'}},"Application Received."),','style:{outline:\'none\'}},"Request received."),');
// 1f. Consultation request in 4 steps: goal, how to train, contact, schedule and send. Coach, location and package
// are confirmed by the coach on the call (site buttons can still prefill them). Optional details fold away.
once('  {title:"Preferred trainer?",body:choiceStep(TRAINERS,\'trainer\',\'Preferred trainer\')},\n  {title:"Preferred location?",body:choiceStep(LOCS,\'location\',\'Preferred location\')},\n','');
{
  const a=html.indexOf('  {title:"When can you train?"');const b=html.indexOf('  {title:"Review and submit"');
  if(a<0||b<a)throw new Error('Start Here schedule step not found');
  const when=html.slice(a,b);
  const c0=when.indexOf('VH("div",{id:"sh-times-label"');const c1=when.indexOf('VH("button",{type:"button",onClick:()=>{setErr(\'\');setStep(step+1);}');
  if(c0<0||c1<c0)throw new Error('Start Here schedule chips not found');
  const chips=when.slice(c0,c1);
  html=html.slice(0,a)+html.slice(b);
  once('{title:"Review and submit",body:VH("div",null,','{title:"When can you train? Then send it.",body:VH("div",null,'+chips);
}
once('[["Goal",data.goal,0],["Training",data.trainingType,1],["Trainer",data.trainer,2],["Location",data.location,3],["Name",data.name,4],["WhatsApp",data.whatsapp,4],["Email",data.email,4],["Schedule",(data.times.join(\', \')||\'Flexible\')+(data.daysPerWeek?\' | \'+data.daysPerWeek:\'\'),5],["Package",data.packageInterest,6]]',
  '[["Goal",data.goal,0],["Training",data.trainingType,1],["Name",data.name,2],["WhatsApp",data.whatsapp,2],["Email",data.email,2]]');
{
  const s0=html.indexOf('VH("div",{className:"grid grid-cols-2 gap-3"},field("AGE"');
  const endTxt='field("GOAL TIMELINE","timeline",{ph:"Example: 12 weeks"}),';const s1=html.indexOf(endTxt,s0);
  if(s0<0||s1<0||s1-s0>3000)throw new Error('Start Here optional fields not found');
  const inner=html.slice(s0,s1+endTxt.length-1);
  html=html.slice(0,s0)+'VH("details",{className:"mb-3"},VH("summary",{className:"text-sm font-bold mb-3",style:{color:\'#9cc0ff\',cursor:\'pointer\',minHeight:\'44px\',display:\'flex\',alignItems:\'center\'}},"Add more about you (optional)"),'+inner+'),'+html.slice(s1+endTxt.length);
}
once('setStep(4);setTimeout(()=>showErrors(f),60)','setStep(2);setTimeout(()=>showErrors(f),60)');
once("{password:'This password does not match the existing account for this email.'},4);}","{password:'This password does not match the existing account for this email.'},2);}");
once("{password:'Use at least 6 characters.'},4);}","{password:'Use at least 6 characters.'},2);}");
once("{email:'Enter a valid email address.'},4);}","{email:'Enter a valid email address.'},2);}");
once('Math.min(Math.max(d.step,0),7)','Math.min(Math.max(d.step,0),3)');
once('const{password:_pw,waiver:_wv,...safeData}=data;',
  "const{password:_pw,waiver:_wv,...safeData0}=data;const safeData={...safeData0,trainer:data.trainer||'No preference',location:data.location||'Coach will confirm',packageInterest:data.packageInterest||'Need a recommendation'};");
once('trainer:data.trainer,location:data.location,schedule:data.times.join','trainer:safeData.trainer,location:safeData.location,schedule:data.times.join');
once('package:data.packageInterest,','package:safeData.packageInterest,');

// 1g. One screen consultation request (Dec 30 2026): goal, name and WhatsApp. Most people left at the old account,
// password and waiver steps. No account is created here; the signup page still takes the account and the waiver, so
// both are done before anyone trains. Site buttons keep prefilling package, coach, location and training type.
once('const needsAccount=!user;','const needsAccount=false;');
once("Math.min(Math.max(d.step,0),3)","0");
once('const validateContact=()=>{const f={};',"const validateContact=()=>{const f={};\n  if(!String(data.goal||'').trim())f.goal='Pick the goal closest to yours.';");
once("const order=['name','whatsapp','email','password'];","const order=['goal','name','whatsapp'];");
once("setStep(2);setTimeout(()=>showErrors(f),60);return;","showErrors(f);return;");
{
  const a=html.indexOf(' const steps=[\n  {title:"What is your main goal? Pick one."');const b=html.indexOf(' const total=steps.length;',a);
  if(a<0||b<a)throw new Error('Start Here steps not found');
  html=html.slice(0,a)+` const pickGoal=g=>{if(!data.goal){try{window.vfTrack&&window.vfTrack('inquiry_step_completed',{step:1});}catch(_){}}set('goal',g);};
 const asked=[data.trainingType,data.packageInterest,data.trainer&&('Coach: '+data.trainer),data.location].filter(Boolean).join(', ');
 const steps=[
  {title:"Book your free consult",body:VH("form",{noValidate:true,className:"vf-short",onSubmit:e=>{e.preventDefault();submit();}},
   VH("p",{className:"vf-short-lead"},"Three quick answers. A coach messages you on WhatsApp to set it up."),
   asked?VH("p",{className:"vf-short-asked"},"You asked about: "+asked):null,
   VH("div",{className:"vf-short-label",id:"sh-goal-label"},"What do you want to work on?"),
   VH("div",{id:"sh-goal",tabIndex:-1,className:"vf-short-goals",role:"radiogroup",'aria-labelledby':'sh-goal-label','aria-describedby':fieldErrors.goal?'sh-goal-err':undefined},GOALS.map(g=>VH("button",{key:g,type:"button",role:"radio",'aria-checked':data.goal===g,className:"vf-short-goal"+(data.goal===g?" on":""),onClick:()=>pickGoal(g)},g))),
   fieldErrors.goal?VH("p",{id:"sh-goal-err",className:"text-sm mb-4 font-semibold",style:{color:'#fca5a5'}},fieldErrors.goal):null,
   field("YOUR NAME","name",{required:true,ph:"First and last name",ac:"name"}),
   field("WHATSAPP NUMBER","whatsapp",{required:true,type:"tel",ph:"242 555 0123",ac:"tel",im:"tel"}),
   VH("button",{type:"submit",disabled:submitting,'aria-busy':submitting?'true':undefined,className:"vf-short-send",style:{opacity:submitting?.6:1}},submitting?"Sending…":"Send my request"),
   VH("p",{className:"vf-short-note"},"Free, with no account needed. We only use your number to talk about your training."))}];
`+html.slice(b);
}
once('"START YOUR TRANSFORMATION · STEP "+(cur+1)+" OF "+total','"VFITNESS · NASSAU, THE BAHAMAS"');
{
  const a=html.indexOf('   VH("div",{className:"flex gap-1.5 mt-4",role:"progressbar",\'aria-label\':\'Application progress\'');const b=html.indexOf('\n',a);
  if(a<0)throw new Error('Start Here progress bar not found');
  html=html.slice(0,a).replace(/,\s*$/,'')+'),'+html.slice(b);
}
once('Your application could not be sent. Check your connection and press Submit again. Your answers are still here.','Your request could not be sent. Check your connection and press Send again. Your answers are still here.');
once('I just submitted my Start Here application (reference ','I just asked for a free consult (reference ');
once('"Your request has been received. A coach will contact you to discuss your goal and confirm a consultation. Want to move faster? Message us on WhatsApp and mention your reference."','"A coach will message you on WhatsApp to talk about your goal and set your free consult. Want to move faster? Message us now."');
once('VH("button",{type:"button",onClick:()=>setCurrentPage(\'home\'),className:"text-sm font-bold",style:{color:\'var(--mu-text-dim)\',minHeight:\'44px\'}},"Back to Home")','!user?VH("button",{type:"button",onClick:()=>setCurrentPage(\'signup\'),className:"vf-short-account"},"Create my client account (optional)"):null,\n    VH("button",{type:"button",onClick:()=>setCurrentPage(\'home\'),className:"text-sm font-bold",style:{color:\'var(--mu-text-dim)\',minHeight:\'44px\'}},"Back to Home")');

once("  try{await db.collection('coachingApplications').doc(applicationId).set(payload,{merge:true});saved=true;}catch(e1){}",
  "  try{await Promise.race([db.collection('coachingApplications').doc(applicationId).set(payload,{merge:true}).then(()=>{saved=true;}),new Promise(r=>setTimeout(r,2500))]);}catch(e1){}/* never wait on Firestore for long: the request below is what reaches the team */");
once("const set=(k,v)=>{setData(d=>({...d,[k]:v}));if(fieldErrors[k])","const set=(k,v)=>{setData(d=>({...d,[k]:v}));if(err)setErr('');if(fieldErrors[k])");

once(`style:{color:'#5eead4'}},"Reference: "+appId`,`style:{color:'var(--mu-text-dim)'}},"Reference: "+appId`);

// 1e. Refund and cancellation policy states the package expiry the system applies.
once("['Session Packages','Unused in person training sessions may be eligible for credit. Sessions cancelled with less than 24 hours notice may be forfeited.']",
  "['Session Packages','Session packages expire 45 days after purchase. Time a package is paused by your coach is added back. Unused in person training sessions may be eligible for credit. Sessions cancelled with less than 24 hours notice may be forfeited.']");

// 2. App palette: move legacy hard coded colours onto the VFIT app colours.
const colorMap=[
  [/#3d7dff/gi,'#4296f0'],[/#6f5bff/gi,'#8869ec'],[/#2dd4bf/gi,'#5fddcc'],[/#5eead4/gi,'#7fe6d8'],
  [/#9cc0ff/gi,'#7bb6f4'],[/#050608/gi,'#0f1115'],[/#070809/gi,'#0f1115'],[/#08090a/gi,'#0f1115'],
  [/#05070b/gi,'#0f1115'],[/#050505/gi,'#0f1115'],[/#0a0c10/gi,'#191b1f'],[/#0c0e10/gi,'#13161a'],
  [/rgba\(\s*61\s*,\s*125\s*,\s*255\s*,/g,'rgba(66,150,240,'],
  [/rgba\(\s*111\s*,\s*91\s*,\s*255\s*,/g,'rgba(136,105,236,'],
  [/rgba\(\s*45\s*,\s*212\s*,\s*191\s*,/g,'rgba(95,221,204,'],
  [/'Bricolage Grotesque'/g,"'Geist'"],[/'Instrument Sans'/g,"'Geist'"]
];
for(const [re,to] of colorMap)html=html.replace(re,to);

// 3. Public copy matches the app: clients served, not transformations.
const copy=[
  ['500+ clients trained in Nassau with real accountability and results.','2,000+ clients served with real accountability and results.'],
  ['500+ clients trained in Nassau with real results.','2,000+ clients served with real results.'],
  ["t:'500+ Clients Trained'","t:'2,000+ Clients Served'"],
  ['["500+","Clients Trained","Real people coached through the VFITNESS system since 2018."]','["2,000+","Clients Served","Real people coached through the VFITNESS system since 2018."]'],
  ['VH("div",{className:"vfx-giant"},"500+"),\n  VH("div",{className:"text-2xl sm:text-3xl font-black text-white mb-3",style:{letterSpacing:\'-0.02em\'}},"Transformations")','VH("div",{className:"vfx-giant"},"2,000+"),\n  VH("div",{className:"text-2xl sm:text-3xl font-black text-white mb-3",style:{letterSpacing:\'-0.02em\'}},"Clients Served")'],
  ['role:"VFITNESS Coach",spec:["Weight Loss","Body Recomposition","Group Training"]','role:"Senior Personal Trainer and Partnerships Lead",spec:["Weight Loss","Body Recomposition","Group Training"]'],
  ['role:"VFITNESS Coach",spec:["Weight Loss","Body Recomposition","Athletic Coaching"]','role:"Senior Coach and Partnerships Lead",spec:["Weight Loss","Body Recomposition","Athletic Coaching"]'],
  ['role:"Founder and Lead Coach"','role:"Founder and Head Coach"'],
  ['role:"Founder & Lead Coach"','role:"Founder & Head Coach"'],
  ['{name:"Lanardo Mackey",role:"VFITNESS Coach"','{name:"Lanardo Mackey",role:"Senior Personal Trainer & Partnerships Lead"'],
  ['{name:"Chavese Moss",role:"VFITNESS Coach"','{name:"Chavese Moss",role:"Senior Coach & Partnerships Lead"'],
  ['transformations:500,','transformations:2000,'],
  [".transformations,\"+\"),/*#__PURE__*/React.createElement(\"div\",{className:\"text-xs\",style:{color:'var(--mu-text-mute)'}},\"Transformations\")",".transformations.toLocaleString('en-US'),\"+\"),/*#__PURE__*/React.createElement(\"div\",{className:\"text-xs\",style:{color:'var(--mu-text-mute)'}},\"Clients Served\")"],
  ['className:"grid md:grid-cols-3 gap-5"},trainers.map(','className:"grid sm:grid-cols-2 xl:grid-cols-4 gap-5"},trainers.map(']
];
for(const [a,b] of copy){if(html.includes(a))html=html.split(a).join(b);}

// 4. Fonts, theme boot and the design layer in the head; components before the app script.
const fontHref='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Geist:wght@100..900&family=Geist+Mono:wght@400..700&family=DM+Sans:opsz,wght@9..40,400..700&display=swap';
const head=`
    <!-- ${MARK} -->
    <link rel="stylesheet" href="${fontHref}">
    <script>(function(){var r=document.documentElement;r.setAttribute('data-vf26','1');try{var t=localStorage.getItem('vfitness-theme');if(t!=='dark'&&t!=='light'){t='light';localStorage.setItem('vfitness-theme',t);}r.setAttribute('data-vf-theme',t);}catch(e){r.setAttribute('data-vf-theme','light');}})();</script>
    <link rel="stylesheet" href="/vf26/vfit-2026.css?v=${VERSION}" data-vf26-css>
    <link rel="icon" type="image/png" href="/vf26/vfit-app-icon-180.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/vf26/vfit-app-icon-180.png">
`;
const headClose=html.indexOf('</head>');
if(headClose<0)throw new Error('No </head>');
html=html.slice(0,headClose)+head+html.slice(headClose);

// The design layer must win over style blocks that sit later in the body, so it is linked again at the very end.
const bodyClose=html.lastIndexOf('</body>');
if(bodyClose<0)throw new Error('No </body>');
html=html.slice(0,bodyClose)+`<link rel="stylesheet" href="/vf26/vfit-2026.css?v=${VERSION}" data-vf26-css-late>\n<link rel="stylesheet" href="/vf26/vfit-bse.css?v=${VERSION}" data-vf26-bse>\n<link rel="stylesheet" href="/vf26/vfit-bse2.css?v=${VERSION}" data-vf26-bse2>\n<link rel="stylesheet" href="/vf26/vfit-home4.css?v=${VERSION}" data-vf26-home4>\n`+html.slice(bodyClose);

// Components must be defined before the main application script renders.
const anchor='<script src="/vfp-programs.js';
const ai=html.indexOf(anchor);
if(ai<0)throw new Error('Could not find the app script anchor');
// Motion tools (self-hosted, deferred, so they never block the first paint): GSAP + ScrollTrigger and Lenis.
// vfit-2026.js starts smooth scrolling on DOMContentLoaded, after these have run.
html=html.slice(0,ai)+`<link rel="stylesheet" href="/vf26/vendor-lenis-1.3.27.css">\n    <script defer src="/vf26/vendor-gsap-3.15.1.min.js"></script>\n    <script defer src="/vf26/vendor-scrolltrigger-3.15.1.min.js"></script>\n    <script defer src="/vf26/vendor-lenis-1.3.27.min.js"></script>\n    <script src="/vf26/vfit-2026.js?v=${VERSION}"></script>\n    `+html.slice(ai);

// 5a. Site title
const OLD_TITLE="VFITNESS Bahamas | Nassau's Premium Body Transformation System";
const NEW_TITLE="VFITNESS | Semi Private Coaching in Nassau, The Bahamas";
html=html.split('<title>'+OLD_TITLE+'</title>').join('<title>'+NEW_TITLE+'</title>');
html=html.split('content="'+OLD_TITLE+'"').join('content="'+NEW_TITLE+'"');
html=html.split('home:"'+OLD_TITLE+'"').join('home:"'+NEW_TITLE+'"');
if(!html.includes('<title>'+NEW_TITLE+'</title>'))throw new Error('Title not updated');


// 5a2. Search: accurate description, truthful structured data, and readable content for crawlers that do not run scripts.
{
  const desc='Structured semi private coaching in Nassau, The Bahamas: a clear training plan, personal attention and progress tracking in groups of up to 4. Online training through the VFIT app.';
  html=html.replace('<link rel="canonical" href="https://vfitbah.com/">','<link rel="canonical" href="https://www.vfitbah.com/">').replace('<meta property="og:url" content="https://vfitbah.com/">','<meta property="og:url" content="https://www.vfitbah.com/">');
  html=html.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+desc+'">');
  html=html.replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+desc+'">');
  const ldStart=html.indexOf('<script type="application/ld+json">');
  if(ldStart<0)throw new Error('Structured data block not found');
  const ldEnd=html.indexOf('</script>',ldStart)+'</script>'.length;
  const ld={"@context":"https://schema.org","@type":"HealthAndBeautyBusiness","name":"VFITNESS Training Services","alternateName":"VFitness Bahamas","url":"https://www.vfitbah.com/","logo":"https://www.vfitbah.com/icon-512.png","image":"https://www.vfitbah.com/vf26/team-four-2026.webp",
    "description":desc,"telephone":"+1-242-454-9063","email":"vfitnessbah@gmail.com","foundingDate":"2018",
    "address":{"@type":"PostalAddress","addressLocality":"Nassau","addressRegion":"New Providence","addressCountry":"BS"},
    "areaServed":{"@type":"City","name":"Nassau"},
    "sameAs":["https://www.instagram.com/xvfitnessx","https://www.facebook.com/xvfitnessx","https://www.tiktok.com/@xvfitnessx"]};
  html=html.slice(0,ldStart)+'<script type="application/ld+json">'+JSON.stringify(ld)+'</script>'+html.slice(ldEnd);
  const ns=`<noscript><main style="max-width:44rem;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.6;color:#f3f4f6;background:#0f1115">
<h1>VFITNESS: semi private coaching in Nassau, The Bahamas</h1>
<p>Structured semi private coaching with a clear training plan, personal attention and progress tracking. Groups of up to 4, 60 minute sessions, and you can join on your own. 12 sessions for $215 per person. Every package includes the VFIT app, with nutrition planning, weight tracking and online training. Gym membership is separate. Packages expire 45 days after purchase.</p>
<p>Training locations: Empire Fitness (Seagrape Plaza, Prince Charles Drive), Fanta C Fitness and the Royal Bahamas Police College. Online training through the VFIT app at vfitnow.app.</p>
<p>Request a free consultation: WhatsApp or call <a href="tel:+12424549063">242 454 9063</a> or email <a href="mailto:vfitnessbah@gmail.com">vfitnessbah@gmail.com</a>.</p>
<ul><li><a href="/services">Services and pricing</a></li><li><a href="/team">Coaching team</a></li><li><a href="/results">Client results</a></li><li><a href="/company">Company</a></li><li><a href="/contact">Contact</a></li><li><a href="/events/pink-beach-burn">PINK Beach Burn 2026</a></li></ul>
<p>Licensed business in The Bahamas. Business Licence No. 20121990.</p>
</main></noscript>`;
  // The home page's first picture (the client result) starts loading with the page. Home only, at the size the slider asks for.
  html=html.replace('</head>',`<script>if(location.pathname==='/'){var l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.href='/_vercel/image?url='+encodeURIComponent('/api/gallery-photo?id=48JdcptNZOeb4OjfBBWd')+'&w='+((window.devicePixelRatio||1)*Math.min(window.innerWidth,560)>760?1080:640)+'&q=70';document.head.appendChild(l);}</script>\n</head>`);
  const bodyOpen=html.search(/<body[^>]*>/);
  if(bodyOpen<0)throw new Error('body tag not found');
  const bodyTagEnd=html.indexOf('>',bodyOpen)+1;
  html=html.slice(0,bodyTagEnd)+'\n'+ns+html.slice(bodyTagEnd);
}

// 5b. Kevin Mackey joins the trainer lists (package assignment, booking and trainer filtering).
once("const PACKAGE_ASSIGN_TRAINERS=[{id:'darvano',name:'DARVANO'},{id:'chavese_moss',name:'Chavese Moss'},{id:'lanardo_mackey',name:'Lanardo Mackey'}];",
     "const PACKAGE_ASSIGN_TRAINERS=[{id:'darvano',name:'DARVANO'},{id:'chavese_moss',name:'Chavese Moss'},{id:'lanardo_mackey',name:'Lanardo Mackey'},{id:'kevin_mackey',name:'Kevin Mackey'}];");
once("const trainers=[{id:'darvano',name:'Darvano Andrews'},{id:'chavese',name:'Chavese Moss'},{id:'lanardo',name:'Lanardo Mackey'}]",
     "const trainers=[{id:'darvano',name:'Darvano Andrews'},{id:'chavese',name:'Chavese Moss'},{id:'lanardo',name:'Lanardo Mackey'},{id:'kevin',name:'Kevin Mackey'}]");
once("if(isLanardo){trainerFilter='Lanardo Mackey';}else if(isChavese){trainerFilter='Chavese Moss';}",
     "if(isLanardo){trainerFilter='Lanardo Mackey';}else if(isChavese){trainerFilter='Chavese Moss';}else if(user?.role==='trainer'&&((user?.email||'').toLowerCase().includes('kevin')||(user?.name||'').toLowerCase().includes('kevin'))){trainerFilter='Kevin Mackey';}");

// 5c. Package Control cards in the app design.
{
  const start="let barColor='from-green-500 to-emerald-500';";
  const end="};// DRILL-IN: show one trainer's packages";
  const b=html.indexOf(end), a=b<0?-1:html.lastIndexOf(start,b);
  if(a<0||b<0||html.indexOf(end,b+1)>=0||b-a>9000)throw new Error('Package card block not found');
  const card=`const tone=remaining<=2?'low':remaining<=5?'mid':'ok';const paused=pkg.status==='paused';const created=pkg.createdAt?.toDate?.()?.toLocaleDateString()||pkg.purchaseDate?.toDate?.()?.toLocaleDateString()||'N/A';const RC=React.createElement;const who=client?.name||pkg.clientName||'Unknown Client';const pct=Math.max(0,Math.min(100,percentage));
return RC("article",{key:pkg.id,className:"vf26-pc"+(paused?" is-paused":"")},
 RC("header",{className:"vf26-pc-head"},
  RC("span",{className:"vf26-pc-avatar"},String(who).trim().split(/\\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase()),
  RC("div",{className:"vf26-pc-id"},RC("h3",null,who),RC("p",null,pkg.packageName||pkg.title||(total+'-Session Package'))),
  RC("span",{className:"vf26-pc-left tone-"+tone},RC("b",null,remaining),RC("small",null,"left"))),
 paused?RC("div",{className:"vf26-pc-flag"},RC(Ico,{name:"pause",size:13}),"Package paused"):null,
 RC("div",{className:"vf26-pc-meter"},
  RC("div",{className:"vf26-pc-bar"},RC("i",{className:"tone-"+tone,style:{width:Math.max(3,pct)+'%'}})),
  RC("div",{className:"vf26-pc-count"},RC("span",null,RC("b",null,completed)," of ",total," sessions completed"),RC("span",null,Math.round(pct),"%"))),
 RC("div",{className:"vf26-pc-fields"},
  RC("label",{className:"vf26-pc-field"},RC("span",null,"Assigned trainer"),
   RC("select",{value:pkg.assignedTrainerId||pkg.assignedById||getPackageTrainerIdByName(pkg.assignedTrainerName||pkg.assignedBy)||'',onChange:e=>assignPackageTrainer(pkg,e.target.value)},PACKAGE_ASSIGN_TRAINERS.map(t=>RC("option",{key:t.id,value:t.id},t.name)))),
  RC("label",{className:"vf26-pc-field"},RC("span",null,"Discount %"),
   RC("input",{type:"number",min:0,max:100,defaultValue:discountPct,onBlur:e=>updatePackageDiscount(pkg,e.target.value)}))),
 RC("div",{className:"vf26-pc-bill"},
  RC("div",null,RC("span",null,"Base"),RC("b",null,"$",money(baseAmount))),
  RC("div",null,RC("span",null,"Discount"),RC("b",null,"-$",money(discountAmount))),
  RC("div",{className:"total"},RC("span",null,"Charge"),RC("b",null,"$",money(finalAmount)))),
 RC("div",{className:"vf26-pc-main"},
  RC("button",{type:"button",onClick:()=>adjustSessions(pkg.id,-1,pkg),className:"vf26-pc-btn primary"},RC(Ico,{name:"check",size:16}),"Log session"),
  RC("button",{type:"button",onClick:()=>adjustSessions(pkg.id,1,pkg),className:"vf26-pc-btn"},RC(Ico,{name:"plus",size:16}),"Add session")),
 RC("div",{className:"vf26-pc-tools"},
  RC("button",{type:"button",onClick:()=>togglePackagePause(pkg),className:"vf26-pc-tool"+(paused?" on":"")},RC(Ico,{name:paused?'play':'pause',size:15}),paused?'Resume':'Pause'),
  RC("button",{type:"button",onClick:()=>toggleAutoRenewal(pkg),className:"vf26-pc-tool"+(pkg.autoRenewalEnabled?" on":"")},RC(Ico,{name:pkg.autoRenewalEnabled?"refresh-cw":"repeat",size:15}),pkg.autoRenewalEnabled?'Auto renew on':'Auto renew'),
  RC("button",{type:"button",onClick:()=>downloadPackageInvoice(pkg,client),className:"vf26-pc-tool"},RC(Ico,{name:"file-text",size:15}),"Invoice")),
 RC(VF26StatementButton,{pkg:pkg,client:client,onSent:()=>{try{loadPackages();}catch(e){}}}),
 RC("footer",{className:"vf26-pc-foot"},RC("span",null,"Created ",created),window.VF26PackageDelete?RC(window.VF26PackageDelete,{pkg:pkg,who:who,onDone:()=>{try{loadPackages();}catch(e){}}}):null));`;
  html=html.slice(0,a)+card+html.slice(b);
  once(`className:"flex items-center gap-2 mb-5 px-4 py-2 rounded-xl font-semibold",style:{background:'var(--mu-surface)',border:'1px solid var(--mu-border)',color:'var(--mu-text-dim)'}},/*#__PURE__*/React.createElement(Ico,{name:"arrow-left",size:16})," All trainers")`,
       `className:"vf26-pc-back"},/*#__PURE__*/React.createElement(Ico,{name:"arrow-left",size:16}),"All trainers")`);
  once(`React.createElement("div",{className:"flex items-center gap-3 mb-5"},/*#__PURE__*/React.createElement(Ico3D,{name:"user",variant:"primary",tile:46,size:23}),/*#__PURE__*/React.createElement("div",null,/*#__PURE__*/React.createElement("h3",{className:"text-xl font-black text-white"},selectedTrainer)`,
       `React.createElement("div",{className:"vf26-pc-group"},React.createElement("span",{className:"vf26-pc-gavatar"},String(selectedTrainer||'?').trim().split(/\\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase()),/*#__PURE__*/React.createElement("div",null,/*#__PURE__*/React.createElement("h3",null,selectedTrainer)`);
  once(`/*#__PURE__*/React.createElement("div",{className:"grid md:grid-cols-2 gap-4"},list.map(renderCard))`,`React.createElement(VF26StatementBar,{list:list,clients:clients,user:typeof user!=='undefined'?user:null,onDone:()=>{try{loadPackages();}catch(e){}}}),React.createElement("div",{className:"vf26-pc-grid"},list.map(renderCard))`);
  once(`className:"text-left p-5 rounded-2xl transition-all hover:-translate-y-0.5",style:{background:'var(--mu-surface)',border:'1px solid var(--mu-border)'}}`,`className:"vf26-pc-trainer"}`);
  once(`(name||'?').charAt(0).toUpperCase())`,`String(name||'?').trim().split(/\\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase())`);
}


// 5d. Sign in must never fall back to a signed out blank page.
//     A missing profile document is created as a client profile; a failed profile read keeps the person signed in.
once("auth.onAuthStateChanged(async user=>{if(user){try{// Get user role and data\nconst userDoc=await db.collection('users').doc(user.uid).get();const userData=userDoc.data();",
     "auth.onAuthStateChanged(async user=>{if(user){try{let userDoc=null;try{userDoc=await db.collection('users').doc(user.uid).get();}catch(readErr){console.warn('Profile read failed, retrying',readErr);await new Promise(r=>setTimeout(r,1200));userDoc=await db.collection('users').doc(user.uid).get();}let userData=userDoc&&userDoc.data();if(!userData){userData={email:user.email||'',name:user.displayName||(user.email||'').split('@')[0],role:'client',onboardingCompleted:false};try{await db.collection('users').doc(user.uid).set(Object.assign({},userData,{createdAt:firebase.firestore.FieldValue.serverTimestamp()}),{merge:true});}catch(createErr){console.warn('Profile create failed',createErr);}}");
once("}}catch(error){console.error('Error loading user data:',error);setUser(null);setIsAdmin(false);}}else{setUser(null);setIsAdmin(false);}setLoading(false);",
     "}}catch(error){console.error('Error loading user data:',error);setUser(prev=>prev&&prev.uid===user.uid?prev:{uid:user.uid,email:user.email,displayName:user.displayName,name:user.displayName||(user.email||'').split('@')[0],role:'client'});setCurrentPage(p=>p==='login'||p==='signup'?'dashboard':p);}}else{setUser(null);setIsAdmin(false);}setLoading(false);");


// 5e. Member and coach workspaces in the app layout.
for(const n of ['SessionMeter','Ico3D','RealTimeClock'])once('function '+n+'(','function VFLegacy'+n+'(');
function after(marker,from,to){
  const st=html.indexOf(marker);if(st<0)throw new Error('Missing '+marker);
  const i=html.indexOf(from,st);if(i<0||i-st>300000)throw new Error('Missing "'+from.slice(0,60)+'" after '+marker);
  html=html.slice(0,i)+to+html.slice(i+from.length);
}
function range(marker,from,until,to){
  const st=html.indexOf(marker);const i=html.indexOf(from,st);const j=html.indexOf(until,i);
  if(st<0||i<0||j<0||j-i>20000)throw new Error('Range not found: '+from.slice(0,50));
  html=html.slice(0,i)+to+html.slice(j);
}
{
  const TAIL=`.map(tab=>/*#__PURE__*/React.createElement("button",{key:tab.id,onClick:()=>setActiveTab(tab.id),className:"px-5 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2",style:activeTab===tab.id?{background:'linear-gradient(120deg,#4296f0,#8869ec)',color:'#fff',boxShadow:'0 10px 30px -8px rgba(66,150,240,.6)',transform:'translateY(-1px)'}:{background:'var(--mu-surface)',color:'var(--mu-text-dim)',border:'1px solid var(--mu-border)'}},/*#__PURE__*/React.createElement(Ico,{name:tab.icon,size:17,color:activeTab===tab.id?'#fff':'var(--mu-primary)'}),tab.label)))`;
  const HEAD='/*#__PURE__*/React.createElement("div",{className:"flex flex-wrap gap-2 mb-8 mu-tabscroll"},';
  const D='function VFLegacyDashboardPage(', A='function AdminPage({user})';
  // client
  after(D,'min-h-screen pt-32 pb-20 px-4 ','vf26-ws ');
  after(D,'{className:"max-w-7xl mx-auto"}','{className:"vf26-ws-grid"}');
  range(D,'/*#__PURE__*/React.createElement("div",{className:"relative rounded-3xl overflow-hidden mb-8 mu-pop"',HEAD,'React.createElement(VF26MemberHead,{user:user,packages:packages,newAssignments:newAssignments}),');
  after(D,HEAD,"React.createElement(VF26Tabs,{kind:'client',user:user,active:activeTab,onChange:setActiveTab,items:");
  after(D,TAIL,'})');
  // coach / admin
  after(A,'min-h-screen bg-black pt-32 pb-20 px-4','vf26-ws vf26-ws-admin');
  after(A,'{className:"max-w-7xl mx-auto"}','{className:"vf26-ws-grid"}');
  range(A,'/*#__PURE__*/React.createElement("div",{className:"mb-8 mu-pop"}','/*#__PURE__*/React.createElement("div",{className:"mb-8 rounded-2xl mu-pop-2 overflow-hidden"','React.createElement(VF26AdminHead,{user:user}),');
  after(A,HEAD,"React.createElement(VF26Tabs,{kind:'admin',user:user,active:activeTab,onChange:setActiveTab,items:");
  after(A,TAIL,'})');
}


// 5e2. Semi private groups tab for admins (groups of up to 4, places and waitlist). Component lives in vfit-2026.js.
once("{id:'appointments',label:'Appointments',icon:'calendar-check'}","{id:'appointments',label:'Appointments',icon:'calendar-check'},{id:'groups',label:'Groups',icon:'users'}");
once("activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\"","activeTab==='groups'&&React.createElement(window.VF26AdminGroups||'div',null),activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\"");

// 5e4. "Today" check-in for staff: one tap logs a session (component VF26TodayCheckin in vfit-2026.js).
//      /admin?today=1 opens straight on it (the daily reminder links there).
once("{id:'siteDesign',label:'Site Editor',icon:'palette'}","{id:'today',label:'Today',icon:'check-circle'},{id:'siteDesign',label:'Site Editor',icon:'palette'}");
once("activeTab==='groups'&&React.createElement(window.VF26AdminGroups||'div',null),","activeTab==='today'&&React.createElement(window.VF26TodayCheckin||'div',{clients:clients,user:user,loadAdminData:loadAdminData}),activeTab==='groups'&&React.createElement(window.VF26AdminGroups||'div',null),");
once("function AdminPage({user}){const[activeTab,setActiveTab]=useState('clients');","function AdminPage({user}){const[activeTab,setActiveTab]=useState('clients');useEffect(()=>{try{var q=new URLSearchParams(location.search);if(q.has('today')||!q.has('tab'))setActiveTab('today');}catch(e){}},[]);");

// 5e5. Welcome email after sign-up (both the sign-up page and the start-here application). window.vfWelcome is in vfit-2026.js.
once("{merge:true});setCurrentPage(window.vfLandingPage?window.vfLandingPage(false):'dashboard');}catch(err){setError(err.message);}",
     "{merge:true});try{window.vfWelcome&&window.vfWelcome();}catch(_w){}setCurrentPage(window.vfLandingPage?window.vfLandingPage(false):'dashboard');}catch(err){setError(err.message);}");
once("setAccountMade(true);}","setAccountMade(true);if(createdAccount){try{window.vfWelcome&&window.vfWelcome();}catch(_w){}}}");

// 5e6. Every dashboard tab upgraded (Nov 29 2026). Components live in vfit-2026.js.
//   Automation Alerts ran about 160 database queries on every dashboard open; it now runs only when asked.
once("const[alertsLoading,setAlertsLoading]=useState(true)","const[alertsLoading,setAlertsLoading]=useState(false);const[alertsWanted,setAlertsWanted]=useState(false)");
once("useEffect(()=>{if(!clients||clients.length===0){setAlertsLoading(false);return;}(async()=>{setAlertsLoading(true);","useEffect(()=>{if(!clients||clients.length===0||!alertsWanted){setAlertsLoading(false);return;}(async()=>{setAlertsLoading(true);");
once("},[clients]);const handleDeleteClient=","},[clients,alertsWanted]);const handleDeleteClient=");
once('"Automation Alerts"),alertsLoading?','"Automation Alerts"),!alertsWanted?React.createElement("p",{className:"text-sm flex items-center gap-2 flex-wrap",style:{color:\'var(--mu-text-dim)\'}},"Checks workouts, check-ins and photos for up to 40 clients. ",React.createElement("button",{type:"button",className:"vf26-btn vf26-btn-outline sm",onClick:()=>setAlertsWanted(true)},"Run client check")):alertsLoading?');
//   Finances and records (Dec 23 2026): admins only. The tab item is added by the Command Center nav in vfit-2026.js.
once("activeTab==='siteDesign'&&isAdmin&&/*#__PURE__*/React.createElement(SiteDesignStudio","activeTab==='finance'&&isAdmin&&React.createElement(window.VF26Finance||'span',{user:user}),activeTab==='siteDesign'&&isAdmin&&/*#__PURE__*/React.createElement(SiteDesignStudio");
//   A plain header on every tab, then a working panel on the operational tabs.
once("activeTab==='siteDesign'&&","React.createElement(window.VF26TabIntro||'span',{tab:activeTab}),activeTab==='siteDesign'&&");
once("activeTab==='clients'&&/*#__PURE__*/React.createElement(\"div\",null,","activeTab==='clients'&&React.createElement(window.VF26ClientsRoster||'span',{clients:clients,showCards:showCards,onShowCards:setShowCards,onView:c=>{setSelectedClient(c);setShowClientModal(true);},onDelete:handleDeleteClient}),showCards&&activeTab==='clients'&&/*#__PURE__*/React.createElement(\"div\",null,");
once("const[alertsLoading,setAlertsLoading]=useState(false);","const[alertsLoading,setAlertsLoading]=useState(false);const[showCards,setShowCards]=useState(false);");
once("activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\",{className:\"p-6 bg-gradient-to-br","activeTab==='appointments'&&React.createElement(window.VF26BookingsPanel||'span',null),activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\",{className:\"p-6 bg-gradient-to-br");
once("activeTab==='calendar'&&/*#__PURE__*/React.createElement(WeeklyCalendar,{appointments:appointments,clients:clients}),","activeTab==='calendar'&&React.createElement(window.VF26CalendarWeek||WeeklyCalendar,{appointments:appointments,clients:clients,user:user,onBooked:loadAdminData}),");
once("activeTab==='packages'&&/*#__PURE__*/React.createElement(PackageManagement,","activeTab==='packages'&&React.createElement(window.VF26PackagesPanel||'span',null),activeTab==='packages'&&/*#__PURE__*/React.createElement(PackageManagement,");
once("activeTab==='applications'&&/*#__PURE__*/React.createElement(ApplicationsReview,null),","activeTab==='applications'&&React.createElement(window.VF26ApplicationsPanel||'span',null),activeTab==='applications'&&/*#__PURE__*/React.createElement(ApplicationsReview,null),");
once("activeTab==='analytics'&&/*#__PURE__*/React.createElement(RevenueDashboard,","activeTab==='analytics'&&React.createElement(window.VF26ReportsPanel||'span',{clients:clients}),activeTab==='analytics'&&/*#__PURE__*/React.createElement(RevenueDashboard,");

// 5e7. Speed (Nov 29 2026). Several old copy-polish scripts walked every text node on the page on each DOM change and
//      on 0.8 to 1.1 second timers; one read document.body.innerText (a full layout) on every change. On the dashboard,
//      with hundreds of rows, that froze the page. They now run once things settle, and never on a timer.
once("new MutationObserver(polishPublicGalleryCopy).observe(document.documentElement,{childList:true,subtree:true,characterData:true});\n  setInterval(polishPublicGalleryCopy, 900);",
     "new MutationObserver(function(){clearTimeout(window.__vfGalleryTick);window.__vfGalleryTick=setTimeout(polishPublicGalleryCopy,300);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});");
once("window.__vfHumanCopyTick = setTimeout(applyHumanCopy, 80); }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});\n  setInterval(applyHumanCopy, 1100);",
     "window.__vfHumanCopyTick = setTimeout(applyHumanCopy, 300); }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});");
once("setInterval(fixHomeStartCta,800);",
     "new MutationObserver(function(){clearTimeout(window.__vfStartCtaTick);window.__vfStartCtaTick=setTimeout(fixHomeStartCta,300);}).observe(document.documentElement,{childList:true,subtree:true});");
once("new MutationObserver(function(){hideClientUnsafeAdminText();fixTapTargets();}).observe(document.documentElement,{childList:true,subtree:true});",
     "new MutationObserver(function(){clearTimeout(window.__vfSafeTick);window.__vfSafeTick=setTimeout(function(){hideClientUnsafeAdminText();fixTapTargets();},300);}).observe(document.documentElement,{childList:true,subtree:true});");

// 5e3. Results page story details: a "Story details" editor next to each gallery photo (component in vfit-2026.js).
once('/*#__PURE__*/React.createElement("button",{onClick:()=>handleDeleteImage(image.id),','React.createElement(window.VF26StoryEditButton||"span",{image:image,onSaved:loadGallery}),/*#__PURE__*/React.createElement("button",{onClick:()=>handleDeleteImage(image.id),');

// 5f. Image uploads: Firebase Storage for this project rejects the site origin (CORS), which left uploads spinning.
//     Images now go to the VFitness file host first, with the old inline fallback kept.
once("async function uploadImageToStorage(file,folder='gallery'){const compressedDataUrl=await compressImage(file);if(storage){",
     "async function uploadImageToStorage(file,folder='gallery'){const compressedDataUrl=await compressImage(file);try{if(window.vfHostUpload){return await window.vfHostUpload(compressedDataUrl,folder+'-'+(file.name||'image'));}}catch(hostErr){console.warn('File host upload failed, trying Storage',hostErr);}if(storage&&!window.vfSkipStorage){");
once("publishLocal(dataUrl,'Image preview loaded. Uploading public version in the background...');if(!storage){",
     "publishLocal(dataUrl,'Image preview loaded. Uploading public version in the background...');try{if(window.vfHostUpload){const hosted=await window.vfHostUpload(dataUrl,'homepage-'+(file.name||'image'));publishLocal(hosted,'Image uploaded. Save to publish it for every visitor.');setUploading(false);if(e&&e.target)e.target.value='';return;}}catch(hostErr){console.warn('File host upload failed',hostErr);}if(!storage){");


// 5g. Site scope: registration, sessions, payments and business management. Training, nutrition,
//     sleep and progress tracking live in the VFIT app, so they are removed from the site.
{
  const D='function VFLegacyDashboardPage(', A='function AdminPage({user})';
  after(D,"const[activeTab,setActiveTab]=useState(initialTab);",
    "const[activeTab,setActiveTab]=useState(initialTab);useEffect(()=>{if(!['overview','sessions','invoices','coach','chat'].includes(activeTab))setActiveTab(activeTab==='chat'?'coach':'overview');},[activeTab]);");
  range(D,`activeTab==='overview'&&React.createElement("div",{className:"space-y-5"}`,",activeTab==='success'",
    "activeTab==='overview'&&React.createElement(VF26ClientOverview,{user:user,packages:packages,appointments:appointments,setActiveTab:setActiveTab,onLogSession:logClientGymSession})");
  after(A,"const[activeTab,setActiveTab]=useState('clients');",
    "const[activeTab,setActiveTab]=useState('clients');useEffect(()=>{if(['workouts','mealplans','checkins','buttonqa'].includes(activeTab))setActiveTab('clients');},[activeTab]);");
  once(`[{label:'Home',icon:'home',go:()=>{setDashboardTab('overview');setCurrentPage('dashboard');},active:currentPage==='dashboard'},{label:'Train',icon:'dumbbell',go:()=>setCurrentPage('workoutprograms'),active:currentPage==='workoutprograms'||currentPage==='library'},{label:'Nutrition',icon:'utensils',go:()=>setCurrentPage('meals'),active:currentPage==='meals'},{label:'Progress',icon:'trending-up',go:()=>{setDashboardTab('progress');setCurrentPage('dashboard');},active:false},{label:'Messages',icon:'message-circle',go:()=>{setDashboardTab('chat');setCurrentPage('dashboard');},active:false}]`,
    `[{label:'Home',icon:'home',go:()=>{setDashboardTab('overview');setCurrentPage('dashboard');},active:currentPage==='dashboard'&&dashboardTab==='overview'},{label:'Sessions',icon:'calendar',go:()=>{setDashboardTab('sessions');setCurrentPage('dashboard');},active:currentPage==='dashboard'&&dashboardTab==='sessions'},{label:'Invoices',icon:'receipt',go:()=>{setDashboardTab('invoices');setCurrentPage('dashboard');},active:currentPage==='dashboard'&&dashboardTab==='invoices'},{label:'Messages',icon:'message-circle',go:()=>{setDashboardTab('coach');setCurrentPage('dashboard');},active:currentPage==='dashboard'&&(dashboardTab==='coach'||dashboardTab==='chat')},{label:'VFIT App',icon:'smartphone',go:()=>{try{window.open(window.VF_APP_URL||'https://vfitnow.app/','_blank','noopener');}catch(e){}},active:false}]`);
}


// 5i. Coach dashboard data: each source loads on its own, so one refused read can no longer zero
//     every count. Clients fall back to the full user list, then to package and appointment records.
{
  const A='function AdminPage({user})';
  after(A,"const[alertsExpanded,setAlertsExpanded]=useState(false);",
    "const[alertsExpanded,setAlertsExpanded]=useState(false);const[vfLoadErr,setVfLoadErr]=useState('');");
  range(A,"const loadAdminData=async()=>{","// ===== COACH AUTOMATION ALERTS =====",
`const loadAdminData=async()=>{const errs=[];let allClients=[];let apptDocs=[];
try{if(auth.currentUser)await auth.currentUser.getIdToken(true);}catch(e){}
try{let q=db.collection('users').where('role','==','client');if(trainerFilter&&!isAdmin)q=q.where('assignedTrainer','==',trainerFilter);const s=await q.get();allClients=s.docs.map(d=>({id:d.id,...d.data()}));}catch(e){console.warn('Client query failed',e);errs.push('clients: '+(e.code||e.message));}
if(!allClients.length&&!trainerFilter){try{const s=await db.collection('users').get();allClients=s.docs.map(d=>({id:d.id,...d.data()})).filter(u=>u.role!=='admin'&&u.role!=='trainer');}catch(e){console.warn('User list failed',e);}}
try{const s=await db.collection('appointments').orderBy('date','desc').limit(50).get();apptDocs=s.docs.map(d=>({id:d.id,...d.data()}));}catch(e){console.warn('Appointments ordered query failed',e);try{const s=await db.collection('appointments').limit(200).get();apptDocs=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>((b.date&&b.date.toDate?b.date.toDate():0)-(a.date&&a.date.toDate?a.date.toDate():0))).slice(0,50);}catch(e2){errs.push('appointments: '+(e2.code||e2.message));}}
if(!allClients.length){const map={};try{const s=await db.collection('packages').get();s.docs.forEach(d=>{const p=d.data();if(p.clientId&&!map[p.clientId])map[p.clientId]={id:p.clientId,name:p.clientName||'Client',email:p.clientEmail||'',role:'client',assignedTrainer:p.assignedTrainerName||p.assignedBy||''};});}catch(e){errs.push('packages: '+(e.code||e.message));}
apptDocs.forEach(a=>{if(a.clientId&&!map[a.clientId])map[a.clientId]={id:a.clientId,name:a.clientName||'Client',email:a.clientEmail||'',role:'client'};});allClients=Object.values(map);if(trainerFilter)allClients=allClients.filter(c=>!c.assignedTrainer||c.assignedTrainer===trainerFilter);}
allClients.sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));setClients(allClients);
if(trainerFilter){const ids=allClients.map(c=>c.id);apptDocs=apptDocs.filter(a=>ids.includes(a.clientId));}setAppointments(apptDocs);
setVfLoadErr(errs.length&&!allClients.length?errs.join(' | '):'');};`);
  once(`activeTab==='clients'&&/*#__PURE__*/React.createElement("div",null,`,
    `activeTab==='clients'&&/*#__PURE__*/React.createElement("div",null,vfLoadErr?React.createElement("div",{className:"vf26-alertbox",role:"alert",style:{marginBottom:16}},React.createElement("b",null,"Client records could not be loaded. "),"Firebase refused the request for this account (",vfLoadErr,"). Confirm this account's role is admin in the users collection.",React.createElement("button",{type:"button",onClick:()=>loadAdminData(),style:{marginLeft:12,textDecoration:'underline'}},"Retry")):null,isAdmin?React.createElement(VF26Broadcast,{clients:clients,user:user}):null,`);
}


// 5j. Package Control: manual client entry for clients who have not registered online.
//     The coach types a name (phone and email optional); a client profile is created and the package is attached to it.
{
  const P='function AddPackageForm(';
  after(P,"const[clientFallbacks,setClientFallbacks]=useState([]);",
    "const[clientFallbacks,setClientFallbacks]=useState([]);const[manualMode,setManualMode]=useState(false);const[mName,setMName]=useState('');const[mPhone,setMPhone]=useState('');const[mEmail,setMEmail]=useState('');");
  after(P,"e.preventDefault();if(!selectedClient){alert('Please select a client');return;}setLoading(true);try{const client=clientList.find(c=>c.id===selectedClient);",
`e.preventDefault();if(manualMode){if(!mName.trim()){alert('Enter the client name');return;}}else if(!selectedClient){alert('Please select a client');return;}setLoading(true);try{let clientKey=selectedClient;let client=null;
if(manualMode){const nm=mName.trim().replace(/\\s+/g,' ');const em=mEmail.trim().toLowerCase();const ph=mPhone.trim();const existing=clientList.find(c=>(em&&(c.email||'').toLowerCase()===em)||(!em&&(c.name||'').toLowerCase()===nm.toLowerCase()));
 if(existing){clientKey=existing.id;client=existing;}else{const prof={name:nm,email:em,phone:ph,role:'client',manualEntry:true,registered:false,onboardingCompleted:true,createdBy:'coach',createdAt:firebase.firestore.FieldValue.serverTimestamp()};
  try{const ref=await db.collection('users').add(prof);clientKey=ref.id;client={id:ref.id,name:nm,email:em,phone:ph,manual:true};}catch(profErr){console.warn('Manual profile create failed, package only',profErr);clientKey='manual_'+Date.now().toString(36);client={id:clientKey,name:nm,email:em,phone:ph,manual:true};}}}
else{client=clientList.find(c=>c.id===selectedClient);}`);
  after(P,"clientId:selectedClient,clientName:client.name,clientEmail:client.email,",
    "clientId:clientKey,clientName:client.name,clientEmail:client.email||'',clientPhone:client.phone||'',manualClient:!!client.manual,");
  after(P,"try{await db.collection('users').doc(selectedClient).set({assignedTrainer","try{if(!String(clientKey).startsWith('manual_'))await db.collection('users').doc(clientKey).set({assignedTrainer");
  after(P,"setSelectedClient('');setPackageType('1on1');","setSelectedClient('');setMName('');setMPhone('');setMEmail('');setManualMode(false);setPackageType('1on1');");
  after(P,'"Select Client"),clientList.length===0?',
`"Client"),React.createElement("div",{className:"vf26-mtog",role:"tablist"},React.createElement("button",{type:"button",role:"tab","aria-selected":!manualMode,className:!manualMode?"on":"",onClick:()=>setManualMode(false)},"Registered client"),React.createElement("button",{type:"button",role:"tab","aria-selected":manualMode,className:manualMode?"on":"",onClick:()=>{setManualMode(true);setSelectedClient('');}},"Add manually")),
manualMode?React.createElement("div",{className:"vf26-mform"},React.createElement("p",{className:"vf26-mnote"},"For clients who have not registered online. A client profile is created with this name."),
 React.createElement("input",{type:"text",value:mName,onChange:e=>setMName(e.target.value),placeholder:"Full name (required)",autoComplete:"off",className:"w-full px-4 py-3 rounded-lg text-white",style:{background:'rgba(255,255,255,.04)',border:'1px solid var(--mu-border)'}}),
 React.createElement("input",{type:"tel",value:mPhone,onChange:e=>setMPhone(e.target.value),placeholder:"Phone (optional)",autoComplete:"off",className:"w-full px-4 py-3 rounded-lg text-white",style:{background:'rgba(255,255,255,.04)',border:'1px solid var(--mu-border)'}}),
 React.createElement("input",{type:"email",value:mEmail,onChange:e=>setMEmail(e.target.value),placeholder:"Email (optional)",autoComplete:"off",className:"w-full px-4 py-3 rounded-lg text-white",style:{background:'rgba(255,255,255,.04)',border:'1px solid var(--mu-border)'}})):
clientList.length===0?`);
  once("pkgs=pkgs.filter(pkg=>clientIds.includes(pkg.clientId));","pkgs=pkgs.filter(pkg=>clientIds.includes(pkg.clientId)||pkg.manualClient);");
}


// 5h. Professional checkout and quieter pages.
once('function TestimonialSlider(','function VFLegacyTestimonialSlider(');
range('function TrainerSelectionModal(','if(!isOpen)return null;return','}// WORKOUT PACKAGES INTERFACE (CLIENT VIEW)',
  "if(!isOpen)return null;return React.createElement(VF26Checkout,{trainers:trainers,selectedTrainer:selectedTrainer,loading:loading,showPayPal:showPayPal,paypalRef:paypalRef,selectedPackage:selectedPackage,onClose:onClose,onSelect:handleSelectTrainer,onBack:()=>{setShowPayPal(false);setSelectedTrainer(null);}});");

once(`React.createElement("div",{className:"min-h-screen bg-black flex items-center justify-center"},/*#__PURE__*/React.createElement("div",{className:"text-4xl font-black text-cyan-400"},"Loading..."))`,
     `React.createElement("div",{className:"vf26-boot"},React.createElement("img",{src:"/vf26/vfit-app-icon.webp",alt:"",width:56,height:56}),React.createElement("span",{className:"vf26-boot-bar"}))`);
// Plain language in alerts and confirms: no emoji.
{
  const EMOJI=/(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2702}-\u{2705}\u{2708}-\u{2712}\u{2716}-\u{27BF}\u{2B50}\u{2B55}\u{231A}\u{231B}\u{23E9}-\u{23FA}]\u{FE0F}?\s?)/gu;
  html=html.replace(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g,(m,attrs,code)=>(/type="application\/ld\+json"/.test(attrs)?m:'<script'+attrs+'>'+code.replace(EMOJI,'')+'</script>'));
}

// 5. Theme colour meta
html=html.replace(/<meta name="theme-color" content="[^"]*">/,'<meta name="theme-color" content="#0f1115">');

// 6. Copy assets.
const outDir=path.join(site,'vf26');
fs.mkdirSync(outDir,{recursive:true});
for(const f of fs.readdirSync(here)){
  if(/\.(css|js|webp|jpg|png|mp4)$/i.test(f)&&f!=='apply-vfit-2026-site.js'&&f!=='devserver.js'&&f!=='build.js'&&!/\.(part|base)\./.test(f))fs.copyFileSync(path.join(here,f),path.join(outDir,f));
}
// Frame sequences for the scroll-scrubbed cinematic sections live in vf26/cine-*/<set>/fNNN.webp.
for(const d of fs.readdirSync(here)){
  if(!/^cine-/.test(d)||!fs.statSync(path.join(here,d)).isDirectory())continue;
  (function copyDir(src,dst){fs.mkdirSync(dst,{recursive:true});for(const f of fs.readdirSync(src)){const s=path.join(src,f),t=path.join(dst,f);
    if(fs.statSync(s).isDirectory())copyDir(s,t);else if(/\.(webp|jpg|json)$/i.test(f))fs.copyFileSync(s,t);}})(path.join(here,d),path.join(outDir,d));
}

// 6n. Notification Center (admin) and client reminder preferences. Components in vfit-2026.js; the engine runs on the
//     VFIT backend (siteNotify + workflow "Site Notifications"), reached through /api/notify.
once("{id:'packages',label:'Packages',icon:'package'}","{id:'packages',label:'Packages',icon:'package'},{id:'notifications',label:'Notifications',icon:'bell'}");
once("activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\"","activeTab==='appointments'&&React.createElement(window.VF26BookClient||'span',{user:user,clients:clients,onBooked:loadAdminData}),activeTab==='appointments'&&/*#__PURE__*/React.createElement(\"div\"");
once("activeTab==='today'&&React.createElement(window.VF26TodayCheckin||'div',","activeTab==='notifications'&&React.createElement(window.VF26Notifications||'div',null),activeTab==='today'&&React.createElement(window.VF26TodayCheckin||'div',");
once("activeTab==='overview'&&React.createElement(VF26ClientOverview,{user:user,packages:packages,appointments:appointments,setActiveTab:setActiveTab,onLogSession:logClientGymSession}),",
     "activeTab==='overview'&&React.createElement(VF26ClientOverview,{user:user,packages:packages,appointments:appointments,setActiveTab:setActiveTab,onLogSession:logClientGymSession}),activeTab==='overview'&&React.createElement(window.VF26ReminderPrefs||'span',null),");

// 6o. Retention tab for staff: renewals due, lapsed clients and open group places (component VF26Retention in vfit-2026.js).
once("{id:'notifications',label:'Notifications',icon:'bell'}","{id:'notifications',label:'Notifications',icon:'bell'},{id:'retention',label:'Retention',icon:'repeat'}");
once("activeTab==='notifications'&&React.createElement(window.VF26Notifications||'div',null),","activeTab==='notifications'&&React.createElement(window.VF26Notifications||'div',null),activeTab==='retention'&&React.createElement(window.VF26Retention||'div',{clients:clients,user:user}),");

// 7. Verify: every inline script and the component file must parse.
const scripts=[...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
scripts.forEach((code,i)=>{try{new vm.Script(code,{filename:'inline-'+i+'.js'});}catch(e){throw new Error('Inline script '+i+' failed to parse: '+e.message);}});
new vm.Script(fs.readFileSync(path.join(outDir,'vfit-2026.js'),'utf8'),{filename:'vfit-2026.js'});
for(const needle of ["{id:'kevin_mackey',name:'Kevin Mackey'}",'className:"vf26-pc"','RC(VF26StatementButton,','React.createElement(VF26StatementBar,','React.createElement(VF26Tabs,{kind:\'admin\'','React.createElement(VF26MemberHead,',...PAGE_NAMES.map(n=>'function VFLegacy'+n+'('),'function VFLegacyHomePage(','function VFLegacyNavigation(','function VFLegacyFooter(','/vf26/vfit-2026.js','/vf26/vfit-2026.css'])
  if(!html.includes(needle))throw new Error('Missing '+needle);
for(const img of ['vfit-app-icon.webp','vfit-app-icon-180.png','welcome-glute-v1.webp','darvano-andrews.webp','strength-editorial-v1.webp','fuel-the-fire-v1.webp'])
  if(!fs.existsSync(path.join(outDir,img)))throw new Error('Missing image '+img);

// The consultation form no longer makes an account, so the sign-in page sends new people to the account page.
{const t="onClick:()=>setCurrentPage('starthere')",j=html.indexOf('"New here? Apply and create your account"'),i=html.lastIndexOf(t,j);if(j<0||i<0||j-i>400)throw new Error('Sign-in page link not found');
 html=html.slice(0,i)+t.replace('starthere','signup')+html.slice(i+t.length,j)+'"New here? Create your account"'+html.slice(j+'"New here? Apply and create your account"'.length);}
// The site uses the phone's own font, as BSE does (Dec 30 2026): no web font is downloaded.
html=html.replace(/<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/g,'');
fs.writeFileSync(indexPath,html);
console.log('Applied VFIT 2026 app design layer ('+scripts.length+' inline scripts parsed).');
