'use strict';
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.appendChild(progress);
  let ticking = false;
  function updateScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = `scaleX(${Math.min(1, scrollY / max)})`;
    document.querySelector('.site-header')?.classList.toggle('is-scrolled', scrollY > 18);
    const hero = document.querySelector('.hero');
    if (hero) hero.style.setProperty('--scroll-offset', `${Math.min(42, scrollY * .09)}px`);
    ticking = false;
  }
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
  }, {passive:true});
  updateScroll();
  const targets = '.section-heading,.strength-card,.project-card,.about-grid,.experience-item,.education,.more-card,.contact-section,.resume-section,.notes-list article,.notes-heading';
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold:.08,rootMargin:'0px 0px -28px 0px'});
  function watch(root=document) {
    root.querySelectorAll(targets).forEach((el,index) => {
      if (el.dataset.motionReady) return;
      el.dataset.motionReady='1';
      el.style.setProperty('--reveal-delay', `${Math.min(index % 4,3)*65}ms`);
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
  watch();
  const grids = ['#project-grid','#strength-grid','#experience-list','#more-projects']
    .map(selector=>document.querySelector(selector)).filter(Boolean);
  for (const grid of grids) new MutationObserver(() => watch(grid)).observe(grid,{childList:true,subtree:false});

  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const cards = document.querySelectorAll('.project-grid,.strength-grid');
    for (const grid of cards) {
      grid.addEventListener('pointermove', event => {
        const card = event.target.closest('.project-card,.strength-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
      }, {passive:true});
    }
    const hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('pointermove', event => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--hero-x', `${((event.clientX-r.left)/r.width-.5)*16}px`);
        hero.style.setProperty('--hero-y', `${((event.clientY-r.top)/r.height-.5)*12}px`);
      }, {passive:true});
      hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--hero-x','0px');
        hero.style.setProperty('--hero-y','0px');
      });
    }
  }
  const navLinks=[...document.querySelectorAll('#nav-links a[href^="#"]')];
  if (navLinks.length) {
    const sections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const active=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) {
        navLinks.forEach(a=>a.classList.toggle('active-section',a.getAttribute('href')==='#'+entry.target.id));
      }
    },{rootMargin:'-25% 0px -65% 0px'});
    sections.forEach(section=>active.observe(section));
  }
  document.querySelector('.mascot-launcher')?.addEventListener('click', () => document.querySelector('#contact')?.scrollIntoView({behavior:'smooth'}));
})();
