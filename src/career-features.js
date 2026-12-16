const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const lines = value => String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean);

export function resumeSignals(text) {
  const source = String(text || '');
  const words = source.match(/[\p{L}\p{N}+#.-]+/gu) || [];
  const headings = ['experience','work history','education','skills','projects','summary','profile','certifications'];
  const normalized = source.toLowerCase();
  const sections = headings.filter(heading => new RegExp(`(^|\\n|\\b)${heading}(?=\\b|\\s|:)`, 'i').test(normalized));
  const actionVerbs = ['built','created','designed','developed','improved','launched','led','managed','reduced','increased','organized','delivered','analyzed','implemented','supported','coordinated'];
  const verbCount = actionVerbs.reduce((count, verb) => count + (normalized.match(new RegExp(`\\b${verb}\\w*\\b`, 'g')) || []).length, 0);
  const measurable = (source.match(/\b\d+(?:[,.]\d+)?\s?(?:%|percent|x|people|users|clients|projects|hours|days|weeks|months|years|k|m|million|thousand)?\b/gi) || []).length;
  return { words: words.length, sections, verbCount, measurable };
}

export function analyzerContent(text) {
  const signals = resumeSignals(text);
  const hasText = String(text || '').trim().length > 0;
  const checks = [
    ['Clear sections', signals.sections.length >= 3, signals.sections.length ? `Found ${signals.sections.join(', ')}.` : 'Add clear headings so a reader can scan your experience.'],
    ['Specific actions', signals.verbCount >= 3, signals.verbCount ? `Found ${signals.verbCount} action-led phrases.` : 'Describe what you did with direct verbs such as built, led, or improved.'],
    ['Evidence and outcomes', signals.measurable > 0, signals.measurable ? `Found ${signals.measurable} number or outcome references.` : 'If you have real results or scale to share, add one concrete example.'],
  ];
  return `<div class="analyzer-layout">
    <article class="surface analyzer-editor"><div class="section-heading compact"><div><h2>Your resume text</h2><p>Paste or import plain text. Your content stays in this browser.</p></div><span class="local-pill">LOCAL</span></div>
      <textarea id="resume-analysis-text" class="text-area analyzer-text" placeholder="Paste your resume text here…">${esc(text)}</textarea>
      <div class="form-foot"><label class="file-button">＋ Import .txt or .pdf<input id="resume-analyzer-file" type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" hidden /></label><span class="char-count">${String(text || '').length.toLocaleString()} characters</span><button class="button button-secondary" data-view="match">Compare with a role ↗</button></div>
    </article>
    <aside class="surface analyzer-report"><div class="eyebrow">A QUICK CONTENT CHECK</div><h2>${hasText ? 'A few useful signals' : 'Start with the text'}</h2><p class="muted">These are simple writing cues, not an ATS score or hiring prediction.</p>
      <div class="signal-grid"><div class="signal-card"><strong>${signals.words}</strong><small>words</small></div><div class="signal-card"><strong>${signals.sections.length}</strong><small>common sections</small></div><div class="signal-card"><strong>${signals.verbCount}</strong><small>action phrases</small></div><div class="signal-card"><strong>${signals.measurable}</strong><small>number references</small></div></div>
      <div class="check-list">${checks.map(([title,ok,copy])=>`<div class="check-row"><span class="check-mark ${ok?'good':''}">${ok?'✓':'·'}</span><div><strong>${title}</strong><small>${hasText?copy:'Paste your resume to see this check.'}</small></div></div>`).join('')}</div>
    </aside>
  </div><div class="note-strip"><span>✦</span><p><strong>Use your judgment.</strong> Keep claims accurate, and tailor the document to the role rather than optimizing for a score.</p><button class="text-link" data-view="builder">Open Resume Builder ↗</button></div>`;
}

export function builderPreview(profile = {}) {
  const p = { name:'', title:'', email:'', location:'', summary:'', skills:'', experience:'', education:'', ...profile };
  const experience = lines(p.experience);
  const education = lines(p.education);
  const skills = String(p.skills || '').split(',').map(item => item.trim()).filter(Boolean);
  const contact = [p.email, p.location].filter(Boolean).map(esc).join(' · ');
  return `<div class="resume-sheet" id="resume-sheet"><header class="resume-sheet-head"><h2>${esc(p.name || 'Your name')}</h2><p class="resume-sheet-role">${esc(p.title || 'Professional title')}</p><p class="resume-sheet-contact">${contact || 'Email · Location'}</p></header>
    ${p.summary ? `<section><h3>Professional summary</h3><p>${esc(p.summary)}</p></section>` : ''}
    ${skills.length ? `<section><h3>Skills</h3><p>${skills.map(esc).join(' · ')}</p></section>` : ''}
    ${experience.length ? `<section><h3>Experience</h3><ul>${experience.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></section>` : ''}
    ${education.length ? `<section><h3>Education</h3><ul>${education.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></section>` : ''}
    ${!p.summary&&!skills.length&&!experience.length&&!education.length?'<p class="resume-sheet-empty">Your resume preview will take shape as you add details.</p>':''}</div>`;
}

export function builderContent(profile) {
  const p = { name:'', title:'', email:'', location:'', summary:'', skills:'', experience:'', education:'', ...profile };
  const field = (key,label,placeholder,type='input') => type==='textarea'
    ? `<label class="field-label">${label}<textarea class="text-area builder-input" data-builder-field="${key}" placeholder="${placeholder}">${esc(p[key])}</textarea></label>`
    : `<label>${label}<input class="field builder-input" data-builder-field="${key}" value="${esc(p[key])}" placeholder="${placeholder}" /></label>`;
  return `<div class="builder-layout"><article class="surface builder-form"><div class="section-heading compact"><div><h2>Build a clear first draft</h2><p>Add only details you can support. The preview updates as you type.</p></div><span class="local-pill">SAVED HERE</span></div>
      <div class="builder-fields">${field('name','Name','e.g. Alex Morgan')}${field('title','Professional title','e.g. Product designer')}${field('email','Email','name@example.com')}${field('location','Location','City, country')}${field('summary','Professional summary','A short introduction grounded in your experience.','textarea')}${field('skills','Skills','Research, prototyping, facilitation')}${field('experience','Experience','One accomplishment or responsibility per line. Include role, organization, dates, and evidence.','textarea')}${field('education','Education','One degree or certification per line.','textarea')}</div>
      <div class="builder-actions"><button class="button button-secondary" data-action="builder-to-analyzer">Use this in Resume Analyzer ↗</button><div><button class="button button-quiet" data-action="print-resume">Print / Save PDF</button><button class="button button-primary" data-action="download-resume">Download .html</button></div></div>
    </article><article class="surface resume-preview-panel"><div class="preview-bar"><span class="eyebrow">LIVE PREVIEW</span><span class="preview-tag">Make it yours</span></div><div id="resume-preview">${builderPreview(p)}</div></article></div>
    <div class="note-strip"><span>⌂</span><p><strong>Privacy by default.</strong> Builder details are saved in this browser profile. Download or print a copy before clearing browser data.</p></div>`;
}

const ROADMAP = [
  ['direction','Choose a direction','Week 1','Write down the kind of work, team, and constraints that matter to you. Compare a few real job descriptions.'],
  ['evidence','Make your experience easy to see','Weeks 2–3','Choose two projects or stories that show the skills your target roles ask for. Update your resume with accurate details.'],
  ['search','Build a steady search rhythm','Weeks 4–5','Create a short list of organizations, tailor each application, and keep one clear follow-up for every conversation.'],
  ['practice','Prepare for conversations','Ongoing','Practice one story at a time, note questions for the employer, and adjust your approach based on what you learn.'],
];

export function roadmapContent(roadmap, editing = false) {
  if (!roadmap || editing) { const current=roadmap||{}; return `<article class="surface roadmap-start"><div class="roadmap-art">↗</div><div><div class="eyebrow">A PLAN THAT CAN CHANGE</div><h2>${roadmap?'Adjust your direction and pace.':'Make a small, practical career roadmap.'}</h2><p>Choose a direction and a pace. Pathwise will give you a flexible set of steps you can mark complete or revisit whenever your priorities change.</p></div><form id="roadmap-form" class="roadmap-form"><label>Role or direction<input id="roadmap-role" class="field" required maxlength="90" placeholder="e.g. Frontend developer" value="${esc(current.role||'')}" /></label><div class="field-grid"><label>Where are you starting?<select id="roadmap-stage" class="field"><option value="exploring" ${current.stage==='exploring'?'selected':''}>Exploring options</option><option value="preparing" ${current.stage==='preparing'?'selected':''}>Preparing materials</option><option value="searching" ${current.stage==='searching'?'selected':''}>Actively applying</option><option value="interviewing" ${current.stage==='interviewing'?'selected':''}>Interviewing</option></select></label><label>Time available per week<select id="roadmap-hours" class="field"><option value="2" ${current.hours==='2'?'selected':''}>About 2 hours</option><option value="4" ${!current.hours||current.hours==='4'?'selected':''}>About 4 hours</option><option value="6" ${current.hours==='6'?'selected':''}>About 6 hours</option><option value="8" ${current.hours==='8'?'selected':''}>8+ hours</option></select></label></div><div class="builder-actions"><button class="button button-quiet" type="button" data-action="cancel-roadmap">Cancel</button><button class="button button-primary">${roadmap?'Save changes':'Create my roadmap'} <span>→</span></button></div></form></article><div class="roadmap-note">No deadlines are imposed. Treat these steps as suggestions and adapt them to your life.</div>`; }
  const completed = new Set(roadmap.completed || []), done = completed.size, percent = Math.round(done / ROADMAP.length * 100);
  return `<div class="roadmap-overview surface"><div><span class="eyebrow">YOUR CURRENT DIRECTION</span><h2>${esc(roadmap.role)}</h2><p>Starting point: ${esc(({exploring:'Exploring options',preparing:'Preparing materials',searching:'Actively applying',interviewing:'Interviewing'})[roadmap.stage] || 'Exploring options')} · about ${esc(roadmap.hours)} hours a week</p></div><div class="roadmap-progress"><strong>${percent}%</strong><span>${done} of ${ROADMAP.length} focus areas checked off</span><div><i style="width:${percent}%"></i></div></div><button class="button button-quiet" data-action="edit-roadmap">Edit direction</button></div>
    <div class="roadmap-steps">${ROADMAP.map(([id,title,when,copy],index)=>`<article class="surface roadmap-step ${completed.has(id)?'complete':''}"><div class="step-index">${completed.has(id)?'✓':String(index+1).padStart(2,'0')}</div><div class="step-copy"><span class="eyebrow">${when.toUpperCase()}</span><h3>${title}</h3><p>${copy}</p><small>For ${esc(roadmap.role)} · a flexible suggestion</small></div><button class="button ${completed.has(id)?'button-secondary':'button-primary'}" data-action="toggle-roadmap-task" data-roadmap-task="${id}">${completed.has(id)?'Completed ✓':'Mark complete'}</button></article>`).join('')}</div>
    <div class="note-strip"><span>✦</span><p><strong>Your plan is yours to change.</strong> This roadmap is saved locally and does not make predictions about hiring outcomes.</p><button class="text-link" data-action="edit-roadmap">Change direction ↗</button></div>`;
}

export function analyticsContent(data) {
  const jobs = Array.isArray(data.jobs) ? data.jobs : [];
  const stages = [['Applied','#7e77d6'],['Interview','#55a48b'],['Offer','#e3a75e'],['Rejected','#a9acbb']];
  const max = Math.max(1, ...stages.map(([name])=>jobs.filter(job=>job.status===name).length));
  const months = Array.from({length:6},(_,index)=>{const date=new Date();date.setDate(1);date.setMonth(date.getMonth()-(5-index));return date;});
  const monthly = months.map(date=>({label:new Intl.DateTimeFormat(undefined,{month:'short'}).format(date),count:jobs.filter(job=>{const d=new Date(job.created);return d.getMonth()===date.getMonth()&&d.getFullYear()===date.getFullYear();}).length}));
  const maxMonth=Math.max(1,...monthly.map(item=>item.count));
  const matchHistory=Array.isArray(data.analysisHistory)?data.analysisHistory:[];
  const average=matchHistory.length?Math.round(matchHistory.reduce((sum,item)=>sum+(item.score||0),0)/matchHistory.length):null;
  return `<div class="analytics-metrics"><article class="surface analytics-metric"><span>APPLICATIONS</span><strong>${jobs.length}</strong><small>added by you</small></article><article class="surface analytics-metric"><span>CONVERSATIONS</span><strong>${jobs.filter(job=>job.status==='Interview').length}</strong><small>marked as interview</small></article><article class="surface analytics-metric"><span>RESUME CHECKS</span><strong>${matchHistory.length}</strong><small>${average===null?'No comparisons yet':`${average}% average keyword overlap`}</small></article><article class="surface analytics-metric"><span>LETTERS DRAFTED</span><strong>${Number(data.letters)||0}</strong><small>created in this browser</small></article></div>
    <div class="analytics-grid"><article class="surface analytics-card"><div class="section-heading compact"><div><h2>Application stages</h2><p>Based on the statuses you have set in Applications.</p></div></div><div class="stage-bars">${stages.map(([name,color])=>{const count=jobs.filter(job=>job.status===name).length;return`<div class="stage-bar-row"><div><span>${name}</span><strong>${count}</strong></div><div class="bar-track"><i style="width:${count?Math.max(8,count/max*100):0}%;background:${color}"></i></div></div>`;}).join('')}</div>${jobs.length?'<button class="text-link" data-view="jobs">Manage applications ↗</button>':'<p class="analytics-empty">Add applications to start building a picture of your search.</p>'}</article>
    <article class="surface analytics-card"><div class="section-heading compact"><div><h2>Applications by month</h2><p>Your own entries over the last six months.</p></div></div><div class="month-chart" role="img" aria-label="Applications by month: ${monthly.map(m=>`${m.label} ${m.count}`).join(', ')}">${monthly.map(item=>`<div class="month-column"><div class="month-bar-wrap"><i style="height:${item.count?Math.max(9,item.count/maxMonth*100):3}%"></i><span>${item.count}</span></div><small>${item.label}</small></div>`).join('')}</div></article></div>
    <div class="note-strip"><span>ⓘ</span><p><strong>These are activity counts, not career predictions.</strong> Pathwise only summarizes records you add in this browser.</p><button class="text-link" data-action="export-jobs">Export applications ↗</button></div>`;
}

export function coachContent(messages, hasKey) {
  const history = (messages || []).slice(-12);
  return `<div class="coach-status surface"><span class="coach-orb">✦</span><div><span class="eyebrow">${hasKey?'OPTIONAL AI CONNECTED':'GUIDED CAREER REFLECTION'}</span><h2>${hasKey?'A private space to think through your next move.':'Start with a useful question.'}</h2><p>${hasKey?'Only the prompt you submit is sent to Anthropic. Your other Pathwise data is not attached.':'Use the guided prompts locally, or connect your own key in AI Settings for an AI response.'}</p></div><button class="button ${hasKey?'button-secondary':'button-primary'}" data-view="settings">${hasKey?'Review AI settings':'Set up AI ↗'}</button></div>
    <div class="coach-layout"><section class="surface coach-chat"><div class="coach-chat-head"><div><span class="eyebrow">YOUR COACHING NOTES</span><strong>${history.length?`${Math.ceil(history.length/2)} conversation turns`:'A fresh page'}</strong></div><button class="text-link" data-action="clear-coach">Clear notes</button></div><div class="coach-messages" id="coach-messages">${history.length?history.map(item=>`<article class="coach-message ${item.role==='assistant'?'assistant':'user'}"><span>${item.role==='assistant'?(item.source==='ai'?'AI COACH':'LOCAL GUIDE'):'YOU'}</span><p>${esc(item.text).replace(/\n/g,'<br>')}</p></article>`).join(''):'<div class="coach-empty"><span>✦</span><strong>What would you like to work through?</strong><small>Choose a prompt or write your own. Keep private details out of anything you do not want sent to an AI provider.</small></div>'}</div><form id="coach-form" class="coach-compose"><textarea id="coach-question" required maxlength="1200" placeholder="Ask about your next step, an interview, or how to focus your search…"></textarea><div><small>Up to 1,200 characters · nothing is sent until you submit</small><button class="button button-primary" type="submit">${hasKey?'Ask the AI coach':'Get a guided reflection'} <span>→</span></button></div></form></section>
      <aside class="coach-prompts"><div class="eyebrow">PROMPTS TO GET STARTED</div>${[
        'I am not sure which role to focus on. Help me narrow it down.',
        'Help me prepare a clear story about a project I worked on.',
        'I have an interview coming up. What should I prepare first?',
        ].map((prompt,index)=>`<button class="coach-prompt" data-action="coach-preset" data-coach-prompt="${esc(prompt)}"><span>0${index+1}</span><strong>${esc(prompt)}</strong><i>↗</i></button>`).join('')}<article class="coach-privacy"><span>◈</span><strong>Keep control of your details</strong><p>AI mode sends only the question you write on this page. Local guided mode stays in your browser.</p></article></aside></div>`;
}
