import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ChevronDown, Code2, Database, Mail, MapPin, Sparkles } from 'lucide-react';
import { FaGithub as Github, FaLinkedinIn as Linkedin } from 'react-icons/fa';
import portrait from './assets/anandu_profile.jpg';
import { personalInfo } from './utils/data';
import './App.css';

const github = personalInfo.github;
const linkedin = personalInfo.linkedin.split('?')[0];
const email = personalInfo.email;
const api = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/$/, '') || (import.meta.env.DEV ? 'http://localhost:5000' : '');
const nav = [['Work', '#projects'], ['About', '#about'], ['Skills', '#skills'], ['Experience', '#experience']];
const library = { no: '01', name: 'AI Digital Library', type: 'BCA major project', theme: 'library', text: 'A web library for discovering academic resources. It brings document previews, search, and a Gemini-assisted chat into one place.', stack: ['React', 'Node.js', 'MongoDB', 'Gemini'], highlights: ['Browse and preview academic documents in one workspace.', 'Ask questions about document content using a Gemini integration.'], link: github + '/digital-library', action: 'View source' };
const campus = { no: '02', name: 'CampusConnect', type: 'BCA minor project', theme: 'campus', text: 'A campus app that makes it easier to find events, check hall availability, and send feedback. Administrators manage events and bookings in one dashboard.', stack: ['PHP', 'MySQL', 'JavaScript'], highlights: ['Give students one place to find campus events and leave feedback.', 'Let admins organize events and manage hall booking requests.'], link: github + '?tab=repositories', action: 'Browse GitHub' };

function ProjectVisual({ theme }) {
  const isLibrary = theme === 'library';
  const rows = isLibrary ? ['Browse resources', 'Preview a document', 'Ask about the content'] : ['Find campus events', 'Check hall availability', 'Manage bookings'];
  return (
    <div className={'project-visual ' + theme} aria-hidden="true">
      <div className="art-light" /><div className="art-orbit art-orbit-a" /><div className="art-orbit art-orbit-b" />
      <div className="art-window">
        <div className="art-bar"><i /><i /><i /><span>{isLibrary ? 'LIBRARY WORKSPACE' : 'CAMPUS WORKSPACE'}</span></div>
        <div className="art-body">
          <div className="art-symbol">{isLibrary ? <BookOpen /> : <CalendarDays />}</div>
          <div className="art-rows">{rows.map(row => <div key={row}><i />{row}</div>)}</div>
        </div>
      </div>
      <span className="art-badge">{isLibrary ? <Sparkles size={14} /> : <Database size={14} />}{isLibrary ? 'AI-ASSISTED DISCOVERY' : 'EVENTS & BOOKING'}</span>
    </div>
  );
}

function ProjectCard({ project }) {
  return <article className="project-card" data-reveal>
    <ProjectVisual theme={project.theme} />
    <div className="project-content">
      <p className="meta">{project.no} / {project.type}</p>
      <h3>{project.name}</h3>
      <p className="project-summary">{project.text}</p>
      <ul className="tags" aria-label="Technologies">{project.stack.map(tech => <li key={tech}>{tech}</li>)}</ul>
      <details className="project-notes">
        <summary>Project breakdown <ChevronDown size={15} aria-hidden="true" /></summary>
        <ul>{project.highlights.map(point => <li key={point}>{point}</li>)}</ul>
      </details>
      <a className="text-link" href={project.link}>{project.action}<ArrowUpRight size={16} aria-hidden="true" /></a>
    </div>
  </article>;
}

function ContactForm() {
  const [state, setState] = useState('idle');
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    try {
      const response = await fetch(api + '/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error('Could not send');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }
  return <form className="contact-form" onSubmit={submit}>
    <div className="form-row">
      <label>Name <input name="name" autoComplete="name" required /></label>
      <label>Email <input type="email" name="email" autoComplete="email" required /></label>
    </div>
    <label>Subject <input name="subject" /></label>
    <label>Message <textarea name="message" rows="4" required /></label>
    <button className="button primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'} <ArrowRight size={17} aria-hidden="true" /></button>
    <p role="status">{state === 'sent' ? 'Your message was sent.' : state === 'error' ? <>Couldn’t send your message. Please <a href={'mailto:' + email}>email me directly</a>.</> : ''}</p>
  </form>;
}

function usePortfolioMotion(root, bar) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const host = root.current;
    const progress = bar.current;
    if (!host || !progress) return;
    const sections = ['projects', 'about', 'skills', 'experience', 'contact']
      .map(id => host.querySelector('#' + id)).filter(Boolean);
    let frame = 0;
    function refresh() {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--progress', max > 0 ? String(Math.min(1, Math.max(0, window.scrollY / max))) : '0');
      const line = Math.min(250, window.innerHeight * .32);
      const visible = sections.filter(section => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= line && bounds.bottom > line;
      });
      const requested = visible.find(section => '#' + section.id === window.location.hash);
      const current = requested ?? visible[0];
      setActive(current?.id ? '#' + current.id : '');
    }
    function queue() { if (!frame) frame = requestAnimationFrame(refresh); }
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('hashchange', queue);
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(queue) : null;
    resize?.observe(host);
    const reveal = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('has-entered');
        reveal.unobserve(entry.target);
      }
    }, { threshold: .14 }) : null;
    host.querySelectorAll('[data-reveal]').forEach(node => reveal?.observe(node));
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.removeEventListener('hashchange', queue);
      resize?.disconnect();
      reveal?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [root, bar]);
  return active;
}

function App() {
  const root = useRef(null);
  const bar = useRef(null);
  const active = usePortfolioMotion(root, bar);
  return <div className="portfolio" ref={root}>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="topbar">
      <div className="shell topbar-inner">
        <a className="brand" href="#home"><span aria-hidden="true">a.</span> Anandu A</a>
        <nav aria-label="Main navigation">{nav.map(([label, href]) => <a key={href} href={href} aria-current={active === href ? "location" : undefined}>{label}</a>)}</nav>
        <a className="header-contact" href="#contact" aria-current={active === "#contact" ? "location" : undefined}>Contact <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
      <span className="reading-progress" ref={bar} aria-hidden="true" />
    </header>
    <main id="main">
      <section className="hero shell" id="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="signal" /> Full-stack developer · Kerala, India</p>
          <h1 id="hero-title"><span className="headline-clip"><span className="headline-line">I build web apps</span></span>{' '}<span className="headline-clip"><span className="headline-line">with <em>useful AI.</em></span></span></h1>
          <p className="intro">I’m Anandu, a BCA graduate who builds practical web applications, from the interface to the API and database. I’m especially interested in backend engineering and applied AI.</p>
          <div className="actions">
            <a className="button primary" href="#projects">See my work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className="button secondary" href={github}><Github size={18} aria-hidden="true" /> GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <figure className="portrait-frame">
          <span className="portrait-index" aria-hidden="true">ANANDU / 01</span>
          <div className="portrait-image"><img src={portrait} alt="Anandu A" fetchPriority="high" /></div>
          <figcaption><span><strong>Anandu A</strong><small>Developer portfolio</small></span><Code2 size={22} aria-hidden="true" /></figcaption>
        </figure>
      </section>

      <div className="shell hero-strip" aria-label="Development interests">
        <span className="hero-strip-label">BUILDING WITH</span>
        <ul><li>React</li><li>Node.js</li><li>Databases</li><li>Applied AI</li></ul>
        <a href="#projects" aria-label="Scroll to selected work"><ArrowDown size={17} aria-hidden="true" /></a>
      </div>

      <section className="shell section work" id="projects" aria-labelledby="work-title">
        <p className="eyebrow section-kicker">01 / Selected work</p>
        <div className="section-head" data-reveal><h2 id="work-title">What I’ve built.</h2><a className="text-link" href={github + '?tab=repositories'}>All repositories <ArrowUpRight size={17} aria-hidden="true" /></a></div>
        <div className="project-grid"><ProjectCard project={library} /><ProjectCard project={campus} /></div>
        <p className="repo-note"><Code2 size={18} aria-hidden="true" /><span>This portfolio is also a React project.</span> <a href={github + '/portfolio'}>View its source <ArrowUpRight size={15} aria-hidden="true" /></a></p>
      </section>

      <div className="details-band">
        <div className="shell details-grid">
          <section data-reveal id="about" aria-labelledby="about-title">
            <p className="eyebrow section-kicker">02 / About</p><h2 id="about-title">Hi, I’m Anandu.</h2>
            <p>I graduated with a Bachelor of Computer Applications from St. Berchmans College. My college projects taught me to think through the whole application: how people use it, how the data is stored, and what the backend needs to do.</p>
            <p>I’m building on that foundation in backend development and learning how to make AI features genuinely useful.</p>
          </section>
          <section data-reveal id="skills" aria-labelledby="skills-title">
            <p className="eyebrow section-kicker">03 / Skills</p><h2 id="skills-title">Tools I work with.</h2>
            <dl className="skill-list">
              <div><dt>Frontend</dt><dd>React, JavaScript, HTML, CSS</dd></div>
              <div><dt>Backend & data</dt><dd>Node.js, Express, PHP, MongoDB, MySQL</dd></div>
              <div><dt>Also worked with</dt><dd>Python, Java, Flutter, Dart, Git</dd></div>
            </dl>
          </section>
        </div>
      </div>

      <section className="shell section experience" id="experience" aria-labelledby="experience-title">
        <p className="eyebrow section-kicker">04 / Experience</p><h2 id="experience-title">Beyond the projects.</h2>
        <div className="experience-row" data-reveal><span className="meta">INTERNSHIP</span><div><h3>Flutter App Development</h3><p>Built mobile screens and worked on navigation and backend integration.</p></div></div>
        <div className="experience-row" data-reveal><span className="meta">WORK EXPERIENCE</span><div><h3>E-commerce Operations & Customer Support</h3><p>Handled customer queries, order processing, and daily platform support.</p></div></div>
      </section>

      <section className="shell section contact" id="contact" aria-labelledby="contact-title">
        <div data-reveal className={'contact-inner' + (api ? ' has-form' : '')}>
          <div>
            <p className="eyebrow">05 / Contact</p><h2 id="contact-title">Let’s talk.</h2>
            <p>Have a software role, internship, or project in mind? I’d like to hear from you.</p>
            <div className="actions">
              <a className="button primary" href={'mailto:' + email}><Mail size={18} aria-hidden="true" /> Email me</a>
              <a className="button secondary" href={linkedin}><Linkedin size={17} aria-hidden="true" /> LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          {api && <ContactForm />}
        </div>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><span>© {new Date().getFullYear()} Anandu A</span><span><MapPin size={15} aria-hidden="true" /> Kerala, India</span><a href="#home">Back to top ↑</a></div></footer>
  </div>;
}

export default App;
