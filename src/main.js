import './style.css';
import './ai.css';
import './features.css';
import { analyzerContent, builderContent, builderPreview, roadmapContent, analyticsContent, coachContent } from './career-features.js';

const KEY = 'pathwise.v1';
const AI_KEY = 'pathwise.ai-key';
const starter = { jobs: [], resumeText: '', roleText: '', analysis: null, analysisHistory: [], letters: 0, resumeBuilder: { name:'', title:'', email:'', location:'', summary:'', skills:'', experience:'', education:'' }, roadmap: null, coachMessages: [], answerReview: '', letterDraft: '' };
const root = document.querySelector('#app');
const freshStore = () => ({ ...starter, jobs: [], analysisHistory: [], resumeBuilder: { ...starter.resumeBuilder }, coachMessages: [] });
const readStore = () => { try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ...freshStore(), ...saved, jobs:Array.isArray(saved.jobs)?saved.jobs:[], analysisHistory:Array.isArray(saved.analysisHistory)?saved.analysisHistory:[], resumeBuilder:{ ...starter.resumeBuilder, ...(saved.resumeBuilder || {}) }, coachMessages:Array.isArray(saved.coachMessages)?saved.coachMessages:[] }; } catch { return freshStore(); } };
let data = readStore();
let view = location.hash.slice(1) || 'overview';
let filter = 'All';
let interviewIndex = Math.floor(Math.random() * 8);
let notice = '';
let editingRoadmap = false;
const prompts = [
  'Tell me about a project you are proud of. What was your contribution?',
  'Describe a time you had to learn something quickly to solve a problem.',
  'What kind of work gives you energy, and why?',
  'Tell me about a time you received feedback that changed your approach.',
  'How do you decide what to focus on when several things feel urgent?',
  'Describe a disagreement with a teammate and how you moved forward.',
  'What would you want to learn in your first three months in this role?',
  'What is one strength you would bring to this team? Give a specific example.',
];
const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const save = () => localStorage.setItem(KEY, JSON.stringify(data));
const activeView = () => ['overview','resume','builder','letters','jobs','interview','roadmap','match','analytics','coach','settings'].includes(view) ? view : 'overview';
const navItems = [['overview','Overview','▥'],['resume','Resume Analyzer','⌕'],['builder','Resume Builder','▤'],['letters','Cover Letters','✉'],['jobs','Applications','▧'],['roadmap','Career Roadmap','⌖'],['match','Job Match','◎'],['analytics','Analytics','◩'],['coach','AI Career Coach','✦'],['interview','Interview Practice','◉'],['settings','AI Settings','⚙']];
const formatDate = value => new Intl.DateTimeFormat(undefined, { month:'short', day:'numeric' }).format(new Date(value));
const initials = name => (name || 'Pathwise').split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase();

function shell(content) {
  const selected = activeView();
  root.innerHTML = `<div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="#overview" aria-label="Pathwise home"><span class="brand-mark">p</span><span>pathwise<span class="brand-dot">.</span></span></a>
      <div class="side-label">WORKSPACE</div>
      <nav aria-label="Main navigation">${navItems.map(([id,label,icon]) => `<button class="nav-item ${selected === id ? 'active' : ''}" data-view="${id}"><span class="nav-icon">${icon}</span>${label}${id==='jobs'&&data.jobs.length?`<span class="nav-count">${data.jobs.length}</span>`:''}</button>`).join('')}</nav>
      <div class="side-grow"></div>
      <div class="privacy-card"><span class="privacy-icon">✦</span><strong>Your workspace stays yours</strong><p>Your notes and applications stay in this browser. Clear them any time.</p><button class="text-link" data-view="settings">Privacy &amp; AI settings <span>↗</span></button></div>
      <div class="profile"><span class="avatar">${initials('Your workspace')}</span><span><strong>Your workspace</strong><small>Personal plan</small></span><span class="profile-menu">···</span></div>
    </aside>
    <main class="main-panel">
      <header class="topbar"><div class="breadcrumb">Workspace <span>/</span> <strong>${navItems.find(i=>i[0]===selected)?.[1] || (selected==='settings'?'Settings':'Overview')}</strong></div><div class="top-actions"><span class="today">${new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(new Date())}</span><button class="icon-button" title="Settings" aria-label="Settings" data-view="settings">⚙</button></div></header>
      ${notice ? `<div class="notice" role="status">${esc(notice)}<button aria-label="Dismiss" data-action="dismiss-notice">×</button></div>` : ''}
      <section class="page">${content}</section>
      <footer class="footer">Made for the next step <span>·</span> Built around your work, your way.</footer>
    </main>
  </div>`;
}

function render() {
  view = activeView();
  if (view === 'overview') renderOverview();
  else if (view === 'resume') renderResumeAnalyzer();
  else if (view === 'builder') renderResumeBuilder();
  else if (view === 'jobs') renderJobs();
  else if (view === 'interview') renderInterview();
  else if (view === 'letters') renderLetters();
  else if (view === 'roadmap') renderRoadmap();
  else if (view === 'match') renderJobMatch();
  else if (view === 'analytics') renderAnalytics();
  else if (view === 'coach') renderCoach();
  else if (view === 'settings') renderSettings();
}

function pageTitle(eyebrow, title, description, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

function renderOverview() {
  const statuses = ['Applied','Interview','Offer'];
  const count = status => data.jobs.filter(job => job.status === status).length;
  const recent = [...data.jobs].sort((a,b)=>b.created-a.created).slice(0,4);
  shell(`${pageTitle('YOUR CAREER, YOUR WAY','Make your next move with a little more clarity.','A calm place to work on the parts of your job search that matter.','<button class="button button-primary" data-view="resume">Open resume lab <span>↗</span></button>')}
    <div class="welcome-grid">
      <article class="hero-card"><div class="hero-copy"><span class="hero-kicker"><span class="pulse-dot"></span> YOUR CAREER, IN PROGRESS</span><h2>Small steps.<br><em>Real momentum.</em></h2><p>Start with one thing you can move forward today.</p><button class="button button-light" data-view="resume">Review your resume <span>→</span></button></div><div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-star">✳</div><div class="hero-note"><span>THIS WEEK</span><strong>${data.jobs.length ? `${data.jobs.length} application${data.jobs.length===1?'':'s'} tracked` : 'A fresh start'}</strong><small>${data.analysis ? `Resume match: ${data.analysis.score}%` : 'Your next step is yours to choose'}</small></div></article>
      <article class="prompt-card"><span class="prompt-spark">✦</span><div class="eyebrow">A GOOD PLACE TO START</div><h3>What would make this week feel like progress?</h3><p>There is no perfect order. Pick the step that feels most useful right now.</p><div class="prompt-actions"><button data-view="jobs">Track an application <span>↗</span></button><button data-view="interview">Practice an answer <span>↗</span></button><button data-view="letters">Draft a cover letter <span>↗</span></button></div></article>
    </div>
    <div class="section-heading"><div><h2>Your search, at a glance</h2><p>A snapshot of what you have in motion.</p></div><button class="text-link" data-view="jobs">Open tracker <span>→</span></button></div>
    <div class="stats-grid"><article class="stat-card"><div class="stat-top"><span>Applications</span><span class="stat-glyph">▧</span></div><strong>${data.jobs.length}</strong><small>roles on your list</small><div class="stat-rule"></div></article><article class="stat-card"><div class="stat-top"><span>In conversation</span><span class="stat-glyph lilac">◉</span></div><strong>${count('Interview')}</strong><small>interview${count('Interview')===1?'':'s'} in progress</small><div class="stat-rule lilac-rule"></div></article><article class="stat-card"><div class="stat-top"><span>Offers</span><span class="stat-glyph mint">✳</span></div><strong>${count('Offer')}</strong><small>good news received</small><div class="stat-rule mint-rule"></div></article><article class="stat-card"><div class="stat-top"><span>Resume match</span><span class="stat-glyph peach">↗</span></div><strong>${data.analysis?`${data.analysis.score}%`:'—'}</strong><small>${data.analysis?'last role checked':'check a role in Resume lab'}</small><div class="stat-rule peach-rule"></div></article></div>
    <div class="bottom-grid"><article class="surface recent-card"><div class="section-heading compact"><div><h2>Recently tracked</h2><p>Your applications, all in one place.</p></div><button class="small-add" data-action="add-job">＋ Add role</button></div>${recent.length ? `<div class="job-list">${recent.map(jobRow).join('')}</div>` : `<div class="empty-state"><div class="empty-illustration">▱</div><strong>Your first role is waiting</strong><p>Add an application to make follow-ups easier to remember.</p><button class="button button-secondary" data-action="add-job">Add an application</button></div>`}</article><article class="surface checklist"><div class="section-heading compact"><div><h2>Your next few steps</h2><p>Choose what feels useful today.</p></div><span class="mini-spark">✦</span></div><button class="task-row" data-view="resume"><span class="task-check ${data.analysis?'done':''}">${data.analysis?'✓':''}</span><span><strong>Give your resume a fresh look</strong><small>${data.analysis?'You have a recent match to review':'Compare it with a role you want'}</small></span><span class="task-arrow">↗</span></button><button class="task-row" data-view="interview"><span class="task-check"></span><span><strong>Say an answer out loud</strong><small>Practice makes the real thing feel easier</small></span><span class="task-arrow">↗</span></button><button class="task-row" data-view="letters"><span class="task-check"></span><span><strong>Make your application feel personal</strong><small>Build a thoughtful first draft</small></span><span class="task-arrow">↗</span></button></article></div>`);
}

function jobRow(job) {
  const className = ({Applied:'status-blue',Interview:'status-lilac',Offer:'status-green',Rejected:'status-gray'})[job.status] || 'status-blue';
  return `<div class="job-row"><span class="company-mark">${esc(initials(job.company))}</span><span class="job-main"><strong>${esc(job.role)}</strong><small>${esc(job.company)}${job.location?` · ${esc(job.location)}`:''}</small></span><span class="status-pill ${className}">${esc(job.status)}</span><span class="job-date">${formatDate(job.created)}</span></div>`;
}

function renderResumeAnalyzer() {
  shell(`${pageTitle('RESUME ANALYZER','See what your resume makes easy to notice.','Review clear content signals and get practical prompts. These checks stay local and are not an ATS score.')}${analyzerContent(data.resumeText)}`);
}

function renderResumeBuilder() {
  shell(`${pageTitle('RESUME BUILDER','Shape a first draft around your experience.','Add your own details, preview the structure, then print or download a copy.')}${builderContent(data.resumeBuilder)}`);
}

function renderRoadmap() {
  shell(`${pageTitle('CAREER ROADMAP','Choose a direction and a next step.','A flexible plan for your goals, built from practical steps you can adjust as you learn.')}${roadmapContent(data.roadmap, editingRoadmap)}`);
}

function renderAnalytics() {
  shell(`${pageTitle('ANALYTICS','Notice the work you have put in.','A small picture of the activity you have tracked in this browser.')}${analyticsContent(data)}`);
}

function renderCoach() {
  shell(`${pageTitle('AI CAREER COACH','Talk through your next move.','Get a private AI response with your own key, or use the guided reflection mode locally.')}${coachContent(data.coachMessages, Boolean(sessionStorage.getItem(AI_KEY)))}`);
  const messages=document.querySelector('#coach-messages');if(messages)messages.scrollTop=messages.scrollHeight;
}

function renderJobMatch() {
  const a = data.analysis;
  shell(`${pageTitle('JOB MATCH','Compare your experience with a role.','See which skills and phrases you already cover, then decide what is worth addressing.')}
    <div class="resume-layout"><div class="resume-work"><article class="surface form-card"><div class="form-step"><span>01</span><div><h2>Your resume</h2><p>Paste your experience or add a plain-text file. The text stays in this browser.</p></div></div><textarea id="resume-text" class="text-area resume-input" placeholder="Paste your resume here…">${esc(data.resumeText)}</textarea><div class="form-foot"><label class="file-button">＋ Upload .txt or .pdf<input id="resume-file" type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" hidden /></label><span class="char-count">${data.resumeText.length.toLocaleString()} characters</span></div></article>
      <article class="surface form-card"><div class="form-step"><span>02</span><div><h2>The role you want</h2><p>Paste a job description to see which skills and phrases you already cover.</p></div></div><textarea id="role-text" class="text-area role-input" placeholder="Paste the job description…">${esc(data.roleText)}</textarea><div class="form-foot"><span class="helper">A fuller description gives you a more useful comparison.</span><button class="button button-primary" data-action="analyze">Compare my resume <span>→</span></button></div></article></div>
      <aside class="surface insight-card">${a ? `<div class="result-top"><span class="result-label">YOUR ROLE MATCH</span><span class="result-date">${formatDate(a.date)}</span></div><div class="score-ring" style="--score:${a.score}"><div><strong>${a.score}</strong><small>/ 100</small></div></div><h3>${a.score>=75?'A strong starting match':a.score>=50?'Good foundations to build on':'Room to make your fit clearer'}</h3><p class="result-explainer">This is a keyword comparison to help you review your materials, not an ATS score or hiring prediction.</p><div class="skill-group"><div class="skill-head"><strong>Already in your resume</strong><span>${a.matched.length}</span></div><div class="skill-chips">${a.matched.length?a.matched.map(s=>`<span class="chip matched">${esc(s)}</span>`).join(''):'<span class="muted">No shared phrases found yet.</span>'}</div></div><div class="skill-group"><div class="skill-head"><strong>Consider addressing</strong><span>${a.missing.length}</span></div><div class="skill-chips">${a.missing.length?a.missing.slice(0,8).map(s=>`<span class="chip missing">${esc(s)}</span>`).join(''):'<span class="muted">Your role keywords are covered.</span>'}</div></div>${a.ai?`<div class="ai-review"><div class="skill-head"><strong>AI review</strong><span>Review for accuracy</span></div><p>${esc(a.ai)}</p></div>`:''}<button class="button button-secondary full-width" data-action="ai-review">${sessionStorage.getItem(AI_KEY)?'Add an AI review':'Set up optional AI review'} <span>↗</span></button>` : `<div class="empty-insight"><div class="insight-orb">✳</div><span class="eyebrow">YOUR PRIVATE REVIEW</span><h3>See your experience through the role’s lens.</h3><p>Add your resume and a job description to get a transparent keyword comparison with practical next steps.</p><div class="insight-point"><span>01</span> Skills you already mention</div><div class="insight-point"><span>02</span> Words to consider adding</div><div class="insight-point"><span>03</span> A clearer story for this role</div></div>`}</aside></div>
    <div class="note-strip"><span>✦</span><p><strong>Keep your own voice.</strong> A score is only a prompt for reflection. Never add a skill or result you cannot honestly support.</p><button class="text-link" data-view="settings">AI &amp; privacy details ↗</button></div>`);
}

function renderJobs() {
  const statuses = ['Applied','Interview','Offer','Rejected'];
  const list = data.jobs.filter(job => filter==='All' || job.status===filter).sort((a,b)=>b.created-a.created);
  shell(`${pageTitle('JOB TRACKER','Keep the thread on every conversation.','Remember where you applied, what you promised to follow up on, and what comes next.','<button class="button button-primary" data-action="add-job">＋ Add an application</button>')}
    <div class="tracker-summary">${[['All',data.jobs.length],...statuses.map(s=>[s,data.jobs.filter(j=>j.status===s).length])].map(([label,n])=>`<button class="filter-tab ${filter===label?'selected':''}" data-filter="${label}">${label}<span>${n}</span></button>`).join('')}</div>
    <article class="surface tracker-card">${list.length ? `<div class="tracker-head"><span>ROLE</span><span>STATUS</span><span>APPLIED</span><span>NEXT STEP</span><span></span></div>${list.map(job=>`<div class="tracker-row"><span class="tracker-role"><span class="company-mark">${esc(initials(job.company))}</span><span><strong>${esc(job.role)}</strong><small>${esc(job.company)}${job.location?` · ${esc(job.location)}`:''}</small></span></span><span><select class="status-select" data-job-status="${job.id}">${statuses.map(s=>`<option ${job.status===s?'selected':''}>${s}</option>`).join('')}</select></span><span class="tracker-date">${formatDate(job.created)}</span><span class="next-step">${esc(job.next || 'Check in when the time feels right')}</span><button class="icon-button remove-job" title="Remove ${esc(job.role)}" data-remove-job="${job.id}">×</button></div>`).join('')}` : `<div class="empty-state tracker-empty"><div class="empty-illustration">▱</div><strong>${filter==='All'?'Your tracker is ready when you are':`No ${filter.toLowerCase()} roles yet`}</strong><p>${filter==='All'?'Add roles as you apply. Everything you enter is saved locally in this browser.':'Your roles will show up here when you update their status.'}</p>${filter==='All'?'<button class="button button-secondary" data-action="add-job">Add your first role</button>':''}</div>`}</article>
    <div class="note-strip"><span>⌂</span><p><strong>One small follow-up can help.</strong> Add a next step to remind yourself what you want to ask or share.</p><button class="text-link" data-action="export-jobs">Export tracker ↗</button></div>`);
}

function renderInterview() {
  shell(`${pageTitle('INTERVIEW PRACTICE','Find the words before the moment.','Take a little space to shape your story. There is no timer and no scorecard here.','<button class="button button-secondary" data-action="new-question">↻ New question</button>')}
    <div class="practice-grid"><article class="surface question-card"><div class="question-meta"><span class="eyebrow">A QUESTION TO EXPLORE</span><span class="question-number">${String(interviewIndex+1).padStart(2,'0')} <i>/ 08</i></span></div><h2>“${esc(prompts[interviewIndex])}”</h2><div class="answer-hint"><span>✦</span><p>Try a simple shape: <strong>context</strong>, <strong>what you did</strong>, and <strong>what changed</strong>. Specific details make your answer memorable.</p></div><textarea id="interview-answer" class="text-area interview-answer" placeholder="Start wherever feels natural…"></textarea><div class="answer-foot"><span id="answer-count">0 words</span><button class="button button-primary" data-action="review-answer">Reflect on my answer <span>→</span></button></div>${data.answerReview?`<div class="feedback-card"><span class="eyebrow">A GENTLE REFLECTION</span><p>${esc(data.answerReview)}</p></div>`:''}</article>
      <aside class="surface practice-aside"><div class="aside-icon">◌</div><div class="eyebrow">A LITTLE REMINDER</div><h3>This is practice, not a performance.</h3><p>Your answer can be rough. The point is to notice what you want people to understand about your work.</p><div class="aside-divider"></div><div class="practice-tip"><span>01</span><p><strong>Name the moment.</strong><br>Give enough context to help someone picture it.</p></div><div class="practice-tip"><span>02</span><p><strong>Own your part.</strong><br>Say what you actually did and why.</p></div><div class="practice-tip"><span>03</span><p><strong>End with learning.</strong><br>Share what changed or what you took forward.</p></div><button class="text-link" data-view="settings">Optional AI reflection settings ↗</button></aside></div>`);
}

function renderLetters() {
  shell(`${pageTitle('COVER LETTER STUDIO','Make the introduction feel like you.','Start with the role and the parts of your story that connect. Then make the draft your own.')}
    <div class="letter-layout"><article class="surface letter-form"><div class="form-step"><span>01</span><div><h2>Set the scene</h2><p>A few details help you write a more specific note.</p></div></div><div class="field-grid"><label>Role title<input id="letter-role" class="field" placeholder="e.g. Product designer" /></label><label>Company<input id="letter-company" class="field" placeholder="e.g. Northstar Studio" /></label></div><label class="field-label">Why this role interests you<textarea id="letter-why" class="text-area short-area" placeholder="What caught your attention? What would you be excited to contribute?"></textarea></label><label class="field-label">A relevant story or strength<textarea id="letter-story" class="text-area short-area" placeholder="Add a project, result or experience you want them to remember."></textarea></label><button class="button button-primary" data-action="generate-letter">Build a first draft <span>→</span></button><p class="privacy-inline">✦ Drafted in your browser. No details leave this page unless you use an optional AI key.</p></article>
    <article class="surface letter-preview"><div class="preview-bar"><span class="eyebrow">YOUR FIRST DRAFT</span><span class="preview-tag">Make it yours</span><button class="icon-button" aria-label="Copy draft" title="Copy draft" data-action="copy-letter">▣</button></div><div id="letter-output" class="letter-output">${data.letterDraft?`<div class="letter-body">${String(data.letterDraft).split('\n').map(line=>line?`<p>${esc(line)}</p>`:'<br>').join('')}</div>`:'<div class="letter-placeholder"><span>✳</span><h3>Your draft will appear here.</h3><p>Keep it specific, warm, and honest. A short note with one memorable detail can say a lot.</p></div>'}</div>${data.letterDraft?'<div class="preview-actions"><button class="button button-secondary" data-action="copy-letter">Copy draft</button><button class="button button-quiet" data-action="download-letter">Download .txt</button></div>':''}</article></div>
    <div class="note-strip"><span>✦</span><p><strong>A useful draft is a starting point.</strong> Double-check every detail and replace anything that does not sound like you.</p><button class="text-link" data-view="settings">AI &amp; privacy details ↗</button></div>`);
}

function renderSettings() {
  const hasKey = Boolean(sessionStorage.getItem(AI_KEY));
  shell(`${pageTitle('AI SETTINGS','Your work, your data, your call.','Manage optional AI access and the information saved by Pathwise in this browser.')}
    <div class="settings-layout"><article class="surface settings-card"><div class="settings-icon">⌂</div><div class="eyebrow">LOCAL STORAGE</div><h2>Your workspace stays on this device.</h2><p>Your resume text and profile, role comparisons, applications, roadmap, and drafts are saved in this browser’s local storage. They are not sent to Pathwise servers.</p><button class="button button-secondary" data-action="clear-data">Clear my Pathwise data</button></article>
      <article class="surface settings-card ai-settings"><div class="settings-icon lilac-bg">✦</div><div class="eyebrow">OPTIONAL AI REVIEW</div><h2>Bring your own Anthropic API key.</h2><p>AI feedback is optional. When enabled, only the text you submit for that action is sent directly from your browser to Anthropic. Your key is held in this tab’s session and is cleared when the tab closes.</p><label class="field-label">Anthropic API key <span class="privacy-inline">${hasKey?'Key saved for this tab':'Not connected'}</span><input id="ai-key" class="field" type="password" autocomplete="off" placeholder="sk-ant-…" /></label><div class="settings-actions"><button class="button button-primary" data-action="save-key">Save for this tab</button>${hasKey?'<button class="button button-quiet" data-action="clear-key">Remove key</button>':''}</div><small>Use your own key only if you understand the provider’s terms and billing. <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">Manage keys ↗</a></small></article>
    </div><div class="note-strip"><span>⌘</span><p><strong>Local means this browser profile.</strong> Clearing site data, switching browsers, or changing devices removes access to these saved items.</p></div>`);
}

function analyzeResume(resume, role) {
  const stop = new Set('about above after again all also an and any are because been before being between both but can could did does each else for from further get had has have here how into its itself just more most not only other our out over own same she should some such than that the their them then there these they this through too under until very was were what when where which while who will with would you your'.split(' '));
  const words = text => [...new Set((text.toLowerCase().match(/[a-z][a-z+#.-]{2,}/g) || []).filter(word => !stop.has(word)))];
  const resumeWords = new Set(words(resume));
  const roleWords = words(role);
  const relevant = roleWords.filter(word => resumeWords.has(word));
  const missing = roleWords.filter(word => !resumeWords.has(word));
  const score = roleWords.length ? Math.round(100 * relevant.length / roleWords.length) : 0;
  return { score, matched: relevant.slice(0,14), missing: missing.slice(0,14), date: Date.now() };
}

async function askAI(prompt, maxTokens = 700) {
  const apiKey = sessionStorage.getItem(AI_KEY);
  if (!apiKey) throw new Error('Add an optional Anthropic API key in Settings to use AI feedback.');
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type':'application/json', 'x-api-key':apiKey, 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true' },
    body: JSON.stringify({ model:'claude-haiku-5-5', max_tokens:maxTokens, messages:[{ role:'user', content:prompt }] }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || 'The AI request did not complete. Check the key and try again.');
  return (body.content || []).filter(part=>part.type==='text').map(part=>part.text).join('\n').trim();
}

async function readPdf(file) {
  await new Promise((resolve,reject)=>{ if(window.pdfjsLib){resolve();return;} const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';script.onload=resolve;script.onerror=()=>reject(new Error('Could not load the PDF reader. Try a .txt file instead.'));document.head.append(script); });
  const pdfjs = window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const doc = await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;
  const pages=[]; for(let page=1;page<=doc.numPages;page++){const parsed=await doc.getPage(page);const content=await parsed.getTextContent();pages.push(content.items.map(item=>item.str).join(' '));}
  return pages.join('\n');
}

function newJobForm() {
  notice='';
  const modal=document.createElement('div'); modal.className='modal-backdrop'; modal.id='job-modal';
  modal.innerHTML=`<form class="modal-card" id="job-form"><div class="modal-top"><div><div class="eyebrow">JOB TRACKER</div><h2>Add a role</h2></div><button type="button" class="icon-button" data-action="close-modal" aria-label="Close">×</button></div><label>Role title<input required name="role" class="field" placeholder="e.g. Product designer" autofocus /></label><label>Company<input required name="company" class="field" placeholder="e.g. Northstar Studio" /></label><div class="field-grid"><label>Location<input name="location" class="field" placeholder="Optional" /></label><label>Status<select name="status" class="field"><option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option></select></label></div><label>Next step<input name="next" class="field" placeholder="e.g. Send a note next Tuesday" /></label><div class="modal-actions"><button type="button" class="button button-quiet" data-action="close-modal">Cancel</button><button class="button button-primary">Save application <span>→</span></button></div></form>`;
  document.body.append(modal); modal.querySelector('[name="role"]').focus();
}

document.addEventListener('click', async event => {
  const viewButton = event.target.closest('[data-view]');
  if(viewButton){view=viewButton.dataset.view;editingRoadmap=false;location.hash=view;notice='';render();window.scrollTo({top:0,behavior:'smooth'});return;}
  const filterButton=event.target.closest('[data-filter]'); if(filterButton){filter=filterButton.dataset.filter;renderJobs();return;}
  const statusSelect=event.target.closest('[data-job-status]'); if(statusSelect)return;
  const remove=event.target.closest('[data-remove-job]'); if(remove){data.jobs=data.jobs.filter(job=>job.id!==remove.dataset.removeJob);save();notice='Application removed.';renderJobs();return;}
  const btn=event.target.closest('[data-action]'); if(!btn)return;
  const action=btn.dataset.action;
  if(action==='dismiss-notice'){notice='';render();}
  if(action==='add-job')newJobForm();
  if(action==='close-modal')document.querySelector('#job-modal')?.remove();
  if(action==='analyze'){
    const resume=document.querySelector('#resume-text')?.value.trim()||'';const role=document.querySelector('#role-text')?.value.trim()||'';
    if(resume.length<40||role.length<20){notice='Add a little more resume text and a job description to compare.';renderJobMatch();return;}
    data.resumeText=resume;data.roleText=role;data.analysis=analyzeResume(resume,role);data.analysisHistory.push({date:Date.now(),score:data.analysis.score});data.analysisHistory=data.analysisHistory.slice(-50);save();notice='Your resume and role have been compared on this device.';renderJobMatch();
  }
  if(action==='ai-review'){
    if(!data.analysis){notice='Run a resume comparison first.';renderJobMatch();return;}
    if(!sessionStorage.getItem(AI_KEY)){view='settings';location.hash='settings';renderSettings();return;}
    btn.disabled=true;btn.textContent='Thinking…';
    try{data.analysis.ai=await askAI(`Give a concise resume review for this job. Be honest and specific. Separate strong evidence, improvements to consider, and two questions the candidate should answer for themselves. Do not invent achievements.\n\nRESUME:\n${data.resumeText}\n\nJOB:\n${data.roleText}`,900);save();notice='AI review ready. Check every suggestion against your real experience.';renderJobMatch();}
    catch(error){notice=error.message;renderJobMatch();}
  }
  if(action==='new-question'){interviewIndex=(interviewIndex+1+Math.floor(Math.random()*7))%prompts.length;data.answerReview='';save();renderInterview();}
  if(action==='review-answer'){
    const answer=document.querySelector('#interview-answer')?.value.trim()||'';
    if(answer.split(/\s+/).filter(Boolean).length<12){notice='Try writing a few more details first. There is no need to make it polished.';renderInterview();return;}
    if(sessionStorage.getItem(AI_KEY)){
      btn.disabled=true;btn.textContent='Reflecting…';
      try{data.answerReview=await askAI(`Offer a kind, practical reflection on this interview answer. Mention one clear strength, one specific way to add detail, and one follow-up question the interviewer might ask. Do not score it and do not rewrite it. Keep it under 130 words.\n\nQUESTION: ${prompts[interviewIndex]}\nANSWER: ${answer}`,300);}
      catch(error){notice=error.message;}
    } else {
      const words=answer.split(/\s+/).filter(Boolean).length;
      data.answerReview=`You have ${words} words to work with. Look for one concrete detail that shows your contribution, then finish with what changed or what you learned. Read it back once and keep the parts that sound like you.`;
    }
    save();renderInterview();
  }
  if(action==='generate-letter'){
    const role=document.querySelector('#letter-role')?.value.trim();const company=document.querySelector('#letter-company')?.value.trim();const why=document.querySelector('#letter-why')?.value.trim();const story=document.querySelector('#letter-story')?.value.trim();
    if(!role||!company||!why||!story){notice='Add the role, company, what interests you, and a relevant story first.';renderLetters();return;}
    let draft=`Dear ${company} team,\n\nI am excited to apply for the ${role} role at ${company}. ${why}\n\n${story}\n\nI would welcome the chance to talk about how my experience could contribute to your team. Thank you for your time and consideration.\n\nBest,\nYour name`;
    if(sessionStorage.getItem(AI_KEY)){
      btn.disabled=true;btn.textContent='Writing…';
      try{draft=await askAI(`Write a concise, natural cover letter using only the facts below. Keep the candidate's voice specific and warm. Do not invent qualifications, metrics or company facts. Keep it under 220 words and return only the letter.\n\nRole: ${role}\nCompany: ${company}\nWhy it interests me: ${why}\nRelevant experience: ${story}`,500);}
      catch(error){notice=`${error.message} A local first draft is ready instead.`;}
    } else {notice='A first draft is ready. Add an optional AI key in Settings to request a more tailored version.';}
    data.letterDraft=draft;data.letters++;save();renderLetters();
  }
  if(action==='copy-letter'){
    if(!data.letterDraft){notice='Build a first draft before copying it.';renderLetters();return;}
    try{await navigator.clipboard.writeText(data.letterDraft);notice='Draft copied to your clipboard.';}catch{notice='Clipboard access is blocked. Select the draft and copy it manually.';}renderLetters();
  }
  if(action==='download-letter'){
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data.letterDraft||''],{type:'text/plain'}));link.download='pathwise-cover-letter.txt';link.click();URL.revokeObjectURL(link.href);
  }
  if(action==='export-jobs'){
    const rows=[['Role','Company','Location','Status','Applied','Next step'],...data.jobs.map(j=>[j.role,j.company,j.location||'',j.status,new Date(j.created).toISOString().slice(0,10),j.next||''])];
    const csv=rows.map(row=>row.map(cell=>`"${String(cell).replaceAll('"','""')}"`).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='pathwise-applications.csv';a.click();URL.revokeObjectURL(a.href);
  }
  if(action==='save-key'){
    const key=document.querySelector('#ai-key')?.value.trim()||'';if(!key.startsWith('sk-ant-')){notice='That does not look like an Anthropic API key. Nothing was saved.';renderSettings();return;}sessionStorage.setItem(AI_KEY,key);notice='AI key saved for this tab only.';renderSettings();
  }
  if(action==='clear-key'){sessionStorage.removeItem(AI_KEY);notice='AI key removed from this tab.';renderSettings();}
  if(action==='clear-data'){
    const confirmed=window.confirm('Clear your resume text, builder, role comparison, applications, roadmap, coaching notes, drafts and tab-only AI key from this browser? This cannot be undone.');if(confirmed){data=freshStore();sessionStorage.removeItem(AI_KEY);save();notice='Your local Pathwise data has been cleared.';renderSettings();}
  }
  if(action==='builder-to-analyzer'){
    const p=data.resumeBuilder;data.resumeText=[p.name,p.title,p.email,p.location,p.summary,p.skills,p.experience,p.education].filter(Boolean).join('\n');save();view='resume';location.hash='resume';notice='Your builder details are ready in Resume Analyzer.';renderResumeAnalyzer();
  }
  if(action==='print-resume'){document.body.classList.add('print-resume');window.print();setTimeout(()=>document.body.classList.remove('print-resume'),400);}
  if(action==='download-resume'){
    const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(data.resumeBuilder.name||'Resume')}</title><style>body{font:14px/1.6 Arial,sans-serif;color:#20242b;max-width:760px;margin:48px auto;padding:0 24px}h2{font-size:28px;margin:0}h3{font-size:14px;letter-spacing:.08em;text-transform:uppercase;border-bottom:1px solid #d7dbe1;padding-bottom:6px;margin:25px 0 10px}.resume-sheet-role{color:#475569;font-size:16px;margin:3px 0}.resume-sheet-contact{color:#64748b;font-size:12px;margin:5px 0 18px}.resume-sheet p,.resume-sheet li{white-space:pre-wrap}.resume-sheet ul{padding-left:20px}</style>${builderPreview(data.resumeBuilder)}</html>`;
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));link.download='pathwise-resume.html';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  if(action==='edit-roadmap'){editingRoadmap=true;renderRoadmap();}
  if(action==='cancel-roadmap'){editingRoadmap=false;if(data.roadmap)renderRoadmap();else{view='overview';location.hash='overview';renderOverview();}}
  if(action==='clear-coach'){data.coachMessages=[];save();notice='Your coaching notes were cleared from this browser.';renderCoach();}
  const roadmapTask=event.target.closest('[data-roadmap-task]');if(roadmapTask&&data.roadmap){const id=roadmapTask.dataset.roadmapTask;const complete=new Set(data.roadmap.completed||[]);complete.has(id)?complete.delete(id):complete.add(id);data.roadmap.completed=[...complete];save();renderRoadmap();}
  const coachPreset=event.target.closest('[data-coach-prompt]');if(coachPreset){const input=document.querySelector('#coach-question');if(input){input.value=coachPreset.dataset.coachPrompt;input.focus();}return;}
});

document.addEventListener('submit', event => {
  if(event.target.id==='job-form'){
    event.preventDefault();const form=new FormData(event.target);const job={id:crypto.randomUUID(),role:form.get('role').trim(),company:form.get('company').trim(),location:form.get('location').trim(),status:form.get('status'),next:form.get('next').trim(),created:Date.now()};data.jobs.push(job);save();document.querySelector('#job-modal')?.remove();notice=`Added ${job.role} at ${job.company}.`;renderJobs();
  }
  if(event.target.id==='roadmap-form'){
    event.preventDefault();const role=document.querySelector('#roadmap-role').value.trim();if(!role){notice='Add a role or direction to build your roadmap.';renderRoadmap();return;}
    data.roadmap={role,stage:document.querySelector('#roadmap-stage').value,hours:document.querySelector('#roadmap-hours').value,completed:data.roadmap?.completed||[],createdAt:data.roadmap?.createdAt||Date.now()};editingRoadmap=false;save();notice='Your roadmap is saved in this browser.';renderRoadmap();
  }
  if(event.target.id==='coach-form'){
    event.preventDefault();const input=document.querySelector('#coach-question');const question=input?.value.trim()||'';if(!question)return;
    const coachButton=event.target.querySelector('button[type="submit"]');if(coachButton){coachButton.disabled=true;coachButton.textContent='Thinking…';}
    const useAI=Boolean(sessionStorage.getItem(AI_KEY));const userMessage={role:'user',text:question,createdAt:Date.now()};
    const localReply=()=>{const lower=question.toLowerCase();if(lower.includes('interview'))return'Pick one story that shows how you work. Write the situation, your specific contribution, and what changed. Then prepare one thoughtful question for the interviewer.';if(lower.includes('role')||lower.includes('focus')||lower.includes('direction'))return'Write down the work you want to do, the skills you already use, and the constraints that matter to you. Compare three real job descriptions and highlight the overlap before choosing a target.';if(lower.includes('salary')||lower.includes('offer'))return'List what you know, what you need to clarify, and the conditions that matter most. Ask for the full compensation details in writing and take time to review them.';return'Choose the smallest next step you can finish this week. Make it specific, write down what “done” looks like, and leave room to change course as you learn.';};
    const respond=async()=>{let answer=localReply(),source='local';if(useAI){try{answer=await askAI(`You are a thoughtful career coach. Give a concise, practical response to the question below. Be honest, supportive, and specific. Do not make hiring predictions, invent facts, or present legal/financial advice. Ask one useful follow-up question.\n\nQUESTION:\n${question}`,450);source='ai';}catch(error){notice=`${error.message} A local guided response is shown instead.`;}}
      data.coachMessages=[...(data.coachMessages||[]),userMessage,{role:'assistant',text:answer,source,createdAt:Date.now()}].slice(-24);save();renderCoach();};
    respond();
  }
});

root.addEventListener('change', async event => {
  if(event.target.matches('[data-job-status]')){const job=data.jobs.find(j=>j.id===event.target.dataset.jobStatus);if(job){job.status=event.target.value;save();notice=`Updated ${job.company} to ${job.status}.`;renderJobs();}return;}
  if(event.target.id==='resume-file'){
    const file=event.target.files?.[0];if(!file)return;
    try{const text=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')?await readPdf(file):await file.text();data.resumeText=text;save();const target=document.querySelector('#resume-text');if(target)target.value=text;const c=document.querySelector('.resume-work .char-count');if(c)c.textContent=`${text.length.toLocaleString()} characters`;}
    catch(error){notice=error.message;renderJobMatch();}
  }
  if(event.target.id==='resume-analyzer-file'){
    const file=event.target.files?.[0];if(!file)return;
    try{data.resumeText=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')?await readPdf(file):await file.text();save();notice='Resume text imported on this device.';renderResumeAnalyzer();}
    catch(error){notice=error.message;renderResumeAnalyzer();}
  }
});

root.addEventListener('input', event => {
  if(event.target.id==='resume-text'||event.target.id==='resume-analysis-text'){data.resumeText=event.target.value;save();const c=document.querySelector('.char-count');if(c)c.textContent=`${event.target.value.length.toLocaleString()} characters`;if(event.target.id==='resume-analysis-text'){const wrapper=document.createElement('div');wrapper.innerHTML=analyzerContent(event.target.value);document.querySelector('.analyzer-report')?.replaceWith(wrapper.querySelector('.analyzer-report'));}}
  if(event.target.matches('[data-builder-field]')){data.resumeBuilder={...data.resumeBuilder,[event.target.dataset.builderField]:event.target.value};save();const preview=document.querySelector('#resume-preview');if(preview)preview.innerHTML=builderPreview(data.resumeBuilder);}
  if(event.target.id==='interview-answer'){const words=event.target.value.trim().split(/\s+/).filter(Boolean).length;const c=document.querySelector('#answer-count');if(c)c.textContent=`${words} word${words===1?'':'s'}`;}
});

window.addEventListener('hashchange',()=>{view=location.hash.slice(1)||'overview';editingRoadmap=false;notice='';render();});
render();
