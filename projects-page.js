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

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  activeFilter=button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button); b.setAttribute('aria-pressed',String(b===button));});
  if(content) renderProjects();
}));
$('#project-grid').addEventListener('click', e=>{const b=e.target.closest('[data-project]'); if(b && content) openProject(b.dataset.project);});
$('.dialog-close').addEventListener('click',()=>$('#project-dialog').close());
$('#project-dialog').addEventListener('click',e=>{if(e.target===$('#project-dialog')) $('#project-dialog').close();});
$('.menu-toggle').addEventListener('click',()=>{const open=$('#nav-links').classList.toggle('open'); $('.menu-toggle').setAttribute('aria-expanded',String(open));});
fetch('/content.json').then(r=>{if(!r.ok) throw Error(); return r.json();}).then(data=>{content=data; renderProjects();}).catch(()=>{$('#project-grid').innerHTML='<p>Unable to load projects. Please refresh.</p>';});
