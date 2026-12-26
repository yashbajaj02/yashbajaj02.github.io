'use strict';
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const safeUrl = (value) => { try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) ? escapeHtml(url.href) : ''; } catch { return ''; } };
const tags = (items) => (items || []).map(item => `<span class="tag">${escapeHtml(item)}</span>`).join('');
let content;
let activeFilter = 'All';
const chart = `<svg class="mini-chart" viewBox="0 0 240 65" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="chartFill" x2="0" y2="1"><stop stop-color="#6cc6a1" stop-opacity=".55"/><stop offset="1" stop-color="#6cc6a1" stop-opacity=".05"/></linearGradient></defs><path d="M0 52L20 47 35 50 55 35 72 39 92 27 110 32 131 18 150 24 170 13 186 19 210 8 240 4V65H0Z" fill="url(#chartFill)"/><path d="M0 52L20 47 35 50 55 35 72 39 92 27 110 32 131 18 150 24 170 13 186 19 210 8 240 4" stroke="#32976e" stroke-width="2.5" fill="none"/></svg>`;
function preview(project, index) {
  if (project.image) {
    const image = `<img src="${escapeHtml(project.image)}" alt="Screenshot of ${escapeHtml(project.name)}" loading="lazy">`;
    const url = safeUrl(project.live);
    const domain = url ? escapeHtml(new URL(project.live).hostname) : '';
    return url
      ? `<a class="preview site-preview" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(project.name)} website">${image}<span class="preview-address">↗ ${domain}</span></a>`
      : `<button class="preview site-preview" data-project="${escapeHtml(project.id)}" aria-label="View ${escapeHtml(project.name)} details">${image}</button>`;
  }
  if (!project.live) return `<button class="preview no-preview" data-project="${escapeHtml(project.id)}"><span class="preview-caption">PROJECT / ${String(index+1).padStart(2,'0')}</span><span><strong>${escapeHtml(project.name)}</strong><small>${escapeHtml(project.status || 'In progress')}</small></span></button>`;

  const id = ['ipo','filewise','splity','connect'].includes(project.id) ? project.id : 'connect';
  const subtitles = {ipo:'Market overview',filewise:'File tools',splity:'Group balances',connect:'Project dashboard'};
  const graphic = id === 'ipo' ? chart : `<div class="file-tiles"><span>${id === 'filewise' ? '▤' : '◈'}</span><span>${id === 'filewise' ? '⇄' : '▥'}</span><span>${id === 'filewise' ? '⊞' : '✓'}</span></div>`;
  return `<button class="preview preview-${id}" data-project="${escapeHtml(project.id)}" aria-label="View ${escapeHtml(project.name)} details"><span class="preview-caption">PROJECT / ${String(index+1).padStart(2,'0')}</span><div class="preview-ui" aria-hidden="true"><div class="mini-bar"><i></i><i></i><i></i><span>${escapeHtml(project.name)}</span></div><div class="mini-body"><div class="mini-sidebar"><i></i><i></i><i></i><i></i></div><div class="mini-main"><div class="mini-title">${escapeHtml(project.name)}</div><div class="mini-sub">${subtitles[id]}</div>${graphic}<div class="mini-chips"><i></i><i></i><i></i></div></div></div></div></button>`;
}
function renderProjects() {
  const isProgress = p => (p.status || (p.live ? 'Live' : 'In progress')) === 'In progress';
  const projects = document.body.dataset.page === 'projects'
    ? [...content.projects].reverse().sort((a,b) => Number(isProgress(b))-Number(isProgress(a)))
    : content.projects.filter(p => p.featured && !isProgress(p));
  $('#project-grid').innerHTML = projects.map((p,i) => ({p,i})).filter(({p}) => activeFilter === 'All' || p.category === activeFilter).map(({p,i}) => `<article class="project-card">${preview(p,i)}<div class="card-content"><div class="card-meta">${escapeHtml(p.label || p.category)} · ${escapeHtml(p.status || (p.live ? "Live" : "In progress"))}</div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p><div class="card-bottom"><div class="tags">${tags(p.stack)}</div><div class="card-actions"><button class="detail-link" data-project="${escapeHtml(p.id)}">View details ↗</button></div></div></div></article>`).join('');
}
function openProject(id) {
  const p = content.projects.find(project => project.id === id);
  if (!p) return;
  const links = [[p.live,'Visit live site'],[p.repo,'View repository']].filter(([url]) => safeUrl(url)).map(([url,label],i) => `<a class="button ${i ? 'secondary' : 'primary'}" href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('');
  $('#dialog-content').innerHTML = `<div class="kicker"><span>PROJECT</span> / ${escapeHtml(p.category)}</div><h2 id="dialog-title">${escapeHtml(p.name)}.</h2><p>${escapeHtml(p.description)}</p>${p.value ? `<div class="value-panel"><strong>Who it helps</strong><p>${escapeHtml(p.audience)}</p><strong>Why it matters</strong><p>${escapeHtml(p.value)}</p></div>` : ''}${p.stack?.length ? `<h3>Technology</h3><div class="tags">${tags(p.stack)}</div>` : ''}${links ? `<div class="dialog-links">${links}</div>` : ''}`;
  $('#project-dialog').showModal();
}
function renderProfile() {
  $('#intro').textContent = content.intro;
  $('#about-copy').textContent = content.about;
  $('#strength-grid').innerHTML = (content.strengths || []).map(x => `<article class="strength-card"><span>${escapeHtml(x.number)}</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.text)}</p></article>`).join('');
  $('#skills').innerHTML = content.skills.map(group => `<div class="skill-group"><strong>${escapeHtml(group.name)}</strong><div class="tags">${tags(group.items)}</div></div>`).join('');
  $('#experience-list').innerHTML = content.experience.map(job => `<article class="experience-item"><div><h3>${escapeHtml(job.company)}</h3><div>${escapeHtml(job.role)}</div><div class="muted">${escapeHtml(job.dates)} · ${escapeHtml(job.location)}</div></div><ul>${job.details.map(detail => `<li>${escapeHtml(detail)}</li>`).join('')}</ul></article>`).join('');
  $('#experience').hidden = !content.experience.length && !content.education;
  if (!content.experience.length && content.education) {
    $('#experience-title').textContent = 'Education.';
    document.querySelector('#experience .kicker').textContent = '03 / EDUCATION';
    const nav = document.querySelector('a[href="#experience"]'); if (nav) nav.textContent = 'Education';
  }
  const experienceNav = document.querySelector('a[href="#experience"]');
  if (experienceNav) experienceNav.hidden = $('#experience').hidden;
  $('#more').hidden = !content.additionalProjects.length;
  const e = content.education;
  const certs = content.certifications || [];
  $('#certifications').hidden = !certs.length;
  $('#certifications').innerHTML = '<h3>Certifications</h3><div class="tags">' + tags(certs) + '</div>';
  if (e) { $('#education').innerHTML = `<div class="kicker"><span>EDUCATION</span></div><h3>${escapeHtml(e.school)}</h3><p>${escapeHtml(e.degree)}${e.gpa ? ' · ' + escapeHtml(e.gpa) : ''}</p><p>${escapeHtml(e.dates)}</p>`; }
  $('#more-projects').innerHTML = content.additionalProjects.map(p => `<article class="more-card"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p><div class="tags">${tags(p.stack)}</div></article>`).join('');
  const compose = new URL('https://mail.google.com/mail/');
  compose.searchParams.set('view','cm'); compose.searchParams.set('fs','1');
  compose.searchParams.set('to',content.email);
  compose.searchParams.set('su',content.emailSubject || 'Hello Yash');
  compose.searchParams.set('body',content.emailBody || 'Hi Yash,\n\n');
  $('#email-link').href = compose.href;
  if (safeUrl(content.whatsappUrl)) {
    const link = document.createElement('a');
    link.href = content.whatsappUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = 'WhatsApp ↗'; $('.contact-socials').appendChild(link);
  }
  $('#email-link').target = '_blank'; $('#email-link').rel = 'noopener noreferrer';
  if (safeUrl(content.github)) $('#github').href = content.github;
  if (safeUrl(content.linkedin)) $('#linkedin').href = content.linkedin;
  $('#year').textContent = new Date().getFullYear();
  renderProjects();
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b => {b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button));});
  if (content) renderProjects();
}));
$('#project-grid').addEventListener('click', event => {const button = event.target.closest('[data-project]'); if (button && content) openProject(button.dataset.project);});
$('.dialog-close').addEventListener('click', () => $('#project-dialog').close());
$('#project-dialog').addEventListener('click', event => {if (event.target === $('#project-dialog')) $('#project-dialog').close();});
$('.menu-toggle').addEventListener('click', () => {
  const open = $('#nav-links').classList.toggle('open');
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
});
$('#nav-links').addEventListener('click', event => {
  if (event.target.closest('a')) {$('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false');}
});
$('#copy-email').addEventListener('click', async () => {
  if (!content) return;
  try {await navigator.clipboard.writeText(content.email); $('#copy-status').textContent = 'Email copied.';}
  catch {$('#copy-status').textContent = 'Email: ' + content.email;}
});
fetch('/content.json').then(response => {if (!response.ok) throw new Error('Content unavailable'); return response.json();}).then(data => {content = data; renderProfile();}).catch(() => {
  $('#project-grid').innerHTML = '<p>Project details could not be loaded. Please refresh the page.</p>';
});
