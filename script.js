/* =============================================
   VEAUCER — script.js
   ============================================= */

// ============================================
// --- SPARKLE CURSOR ---
// ============================================
(function () {
  const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isMobile) return;

  const cc = document.getElementById('cursor-canvas');
  const cctx = cc.getContext('2d');
  cc.width = window.innerWidth;
  cc.height = window.innerHeight;
  window.addEventListener('resize', () => { cc.width = window.innerWidth; cc.height = window.innerHeight; });

  const SPARK_COLORS = ['#00f2ff', '#bd00ff', '#ffffff', '#ff00ff', '#00ff88', '#a0f0ff', '#ffd700'];
  let sparks = [];
  let cursorX = -999, cursorY = -999;
  let lastX = -999, lastY = -999;

  class Spark {
    constructor(x, y, isStar) {
      this.x = x + (Math.random() - 0.5) * 10;
      this.y = y + (Math.random() - 0.5) * 10;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.4 + Math.random() * 1.6;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 0.3;
      this.life = 1;
      this.decay = 0.035 + Math.random() * 0.045;
      this.size = 1.5 + Math.random() * 2.5;
      this.color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
      this.isStar = isStar;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.04;
      this.vx *= 0.97;
      this.life -= this.decay;
      this.size *= 0.975;
    }
    drawStar(cx, cy, r) {
      cctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.4;
        cctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      cctx.closePath();
    }
    draw() {
      cctx.save();
      cctx.globalAlpha = Math.max(0, this.life) * 0.9;
      cctx.fillStyle = this.color;
      cctx.shadowBlur = 12 + this.size * 3;
      cctx.shadowColor = this.color;
      if (this.isStar) {
        this.drawStar(this.x, this.y, this.size * 1.2);
        cctx.fill();
      } else {
        cctx.beginPath();
        cctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        cctx.fill();
      }
      cctx.restore();
    }
  }

  // Glowing cursor orb
  function drawCursorOrb(x, y) {
    if (x < 0) return;
    // Outer glow
    const g = cctx.createRadialGradient(x, y, 0, x, y, 18);
    g.addColorStop(0, 'rgba(0,242,255,0.55)');
    g.addColorStop(0.4, 'rgba(189,0,255,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cctx.save();
    cctx.beginPath();
    cctx.arc(x, y, 18, 0, Math.PI * 2);
    cctx.fillStyle = g;
    cctx.fill();
    // Core dot
    cctx.beginPath();
    cctx.arc(x, y, 4, 0, Math.PI * 2);
    cctx.fillStyle = '#ffffff';
    cctx.shadowBlur = 16;
    cctx.shadowColor = '#00f2ff';
    cctx.fill();
    cctx.restore();
  }

  document.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    const dx = cursorX - lastX;
    const dy = cursorY - lastY;
    const speed = Math.sqrt(dx * dx + dy * dy);
    const count = Math.min(Math.floor(speed * 0.25) + 1, 5);
    for (let i = 0; i < count; i++) {
      sparks.push(new Spark(cursorX, cursorY, Math.random() < 0.3));
    }
    lastX = cursorX;
    lastY = cursorY;
  });

  function animateCursor() {
    cctx.clearRect(0, 0, cc.width, cc.height);
    sparks = sparks.filter(s => s.life > 0);
    sparks.forEach(s => { s.update(); s.draw(); });
    drawCursorOrb(cursorX, cursorY);
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
})();

// ============================================
// --- CANVAS BACKGROUND (geometric) ---
// ============================================
const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();

let particlesArray;
const particleCount = window.innerWidth < 768 ? 60 : 150;

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2;
    this.speedX = (Math.random() * 1.5) - 0.75;
    this.speedY = (Math.random() * 1.5) - 0.75;
    this.color = Math.random() > 0.5 ? '#00f2ff' : '#bd00ff';
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.x > canvas.width  || this.x < 0) this.speedX = -this.speedX;
    if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
  }
  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particlesArray = [];
  for (let i = 0; i < particleCount; i++) particlesArray.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particlesArray.length; i++) {
    particlesArray[i].update();
    particlesArray[i].draw();
    for (let j = i; j < particlesArray.length; j++) {
      const dx = particlesArray[i].x - particlesArray[j].x;
      const dy = particlesArray[i].y - particlesArray[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 100) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(100,100,255,${1 - distance / 100})`;
        ctx.lineWidth = 0.5;
        ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
        ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
initParticles();
animateParticles();

// ============================================
// --- LOGO ANIMATION ---
// ============================================
const logo = document.getElementById('logo');
const logoParticles = document.getElementById('logoParticles');

function createLogoParticles() {
  logoParticles.innerHTML = '';
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'logo-particle';
    const angle = (i / 30) * Math.PI * 2;
    const distance = 50 + Math.random() * 100;
    p.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
    p.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);
    p.style.background = Math.random() > 0.5 ? 'var(--primary)' : 'var(--secondary)';
    p.style.left = '50%';
    p.style.top = '50%';
    logoParticles.appendChild(p);
  }
}

function triggerLogoAnimation() {
  logo.classList.add('animated');
  createLogoParticles();
  setTimeout(() => logo.classList.remove('animated'), 1500);
}

logo.addEventListener('click', triggerLogoAnimation);
window.addEventListener('load', () => setTimeout(triggerLogoAnimation, 500));

// ============================================
// --- SCROLL REVEAL ---
// ============================================
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(50px)';
  el.style.transition = 'all 0.8s ease-out';
});
function revealOnScroll() {
  const wh = window.innerHeight;
  revealElements.forEach(el => {
    if (el.getBoundingClientRect().top < wh - 150) {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }
  });
}
window.addEventListener('scroll', revealOnScroll);

// ============================================
// --- CUSTOM CURSOR (tech icon mode) ---
// ============================================
const cursorTechIcon = document.getElementById('cursorTechIcon');
const cursorCrosshair = document.getElementById('cursorCrosshair');
let cursorMode = 'normal';

const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (!isTouchDevice) {
  window.addEventListener('mousemove', (e) => {
    if (cursorMode === 'crosshair') {
      cursorCrosshair.style.left = `${e.clientX}px`;
      cursorCrosshair.style.top  = `${e.clientY}px`;
    } else if (cursorMode === 'tech') {
      cursorTechIcon.style.left = `${e.clientX}px`;
      cursorTechIcon.style.top  = `${e.clientY}px`;
    }
  });
}

function setCursorMode(mode, iconClass = '', colorClass = '') {
  cursorMode = mode;
  if (mode === 'normal') {
    cursorCrosshair.classList.remove('active');
    cursorTechIcon.classList.remove('active');
  } else if (mode === 'crosshair') {
    cursorCrosshair.classList.add('active');
    cursorTechIcon.classList.remove('active');
  } else if (mode === 'tech') {
    cursorCrosshair.classList.remove('active');
    cursorTechIcon.classList.add('active');
    cursorTechIcon.innerHTML = `<i class="${iconClass}"></i>`;
    cursorTechIcon.className = `cursor-tech-icon active ${colorClass}`;
  }
}

// ============================================
// --- PROJECT DATABASE ---
// ============================================
const projectDatabase = {
  'project-az': {
    icon: 'fa-solid fa-rocket',
    title: 'Project A to Z',
    subtitle: 'Complete Project Accompaniment',
    description: `
      <p>Your vision deserves expert execution from start to finish.</p>
      <h4>What's Included</h4>
      <ul>
        <li><strong>Discovery Phase:</strong> Requirements analysis, feasibility studies, technical architecture design</li>
        <li><strong>Planning:</strong> Roadmap creation, milestone definition, resource allocation</li>
        <li><strong>Development:</strong> Agile methodology, regular updates, code reviews, quality assurance</li>
        <li><strong>Testing:</strong> Unit tests, integration tests, user acceptance testing</li>
        <li><strong>Deployment:</strong> CI/CD pipelines, cloud infrastructure setup, production launch</li>
        <li><strong>Maintenance:</strong> Ongoing support, updates, monitoring, scaling strategies</li>
      </ul>
      <h4>Project Types</h4>
      <ul>
        <li>Web Applications (SaaS, E-commerce, Portals)</li>
        <li>Mobile Applications (iOS, Android, Cross-platform)</li>
        <li>Enterprise Systems (CRM, ERP, Internal Tools)</li>
        <li>API Development & Integration</li>
        <li>Legacy System Modernization</li>
      </ul>`,
    tech: ['Full-Stack Development', 'Project Management', 'Cloud Architecture', 'DevOps', 'Agile/Scrum'],
    stats: [
      { value: '100%', label: 'Project Completion' },
      { value: '24/7', label: 'Support Available' },
      { value: '∞', label: 'Possibilities' }
    ],
    links: { primary: 'mailto:contact@veaucer.com', secondary: '#about' }
  },
  'cyber-security': {
    icon: 'fa-solid fa-shield-halved',
    title: 'Cybersecurity Shield',
    subtitle: 'Comprehensive Security Solutions',
    description: `
      <p>Enterprise-grade security services to safeguard your business.</p>
      <h4>Security Audit Services</h4>
      <ul>
        <li><strong>Vulnerability Assessment:</strong> Comprehensive scanning of systems, networks, and applications</li>
        <li><strong>Penetration Testing:</strong> Ethical hacking to identify exploitable weaknesses</li>
        <li><strong>Code Review:</strong> Security-focused analysis of source code</li>
        <li><strong>Compliance Check:</strong> GDPR, HIPAA, PCI-DSS, ISO 27001 alignment</li>
      </ul>
      <h4>Continuous Monitoring</h4>
      <ul>
        <li>24/7 threat detection and response</li>
        <li>SIEM — Security Information and Event Management</li>
        <li>Intrusion detection and prevention systems</li>
        <li>Incident response planning and execution</li>
      </ul>`,
    tech: ['Kali Linux', 'Wireshark', 'Burp Suite', 'Metasploit', 'Nmap', 'Snort'],
    stats: [
      { value: '85.6%+', label: 'Vulnerabilities Found' },
      { value: '0', label: 'Data Breaches' },
      { value: '100%', label: 'Client Protection' }
    ],
    links: { primary: 'mailto:contact@veaucer.com?subject=Security Audit', secondary: '#stack' }
  },
  'ai-revolution': {
    icon: 'fa-solid fa-brain',
    title: 'AI Revolution',
    subtitle: 'Intelligent Solutions for Tomorrow',
    description: `
      <p>Custom AI solutions that automate processes, generate insights, and create competitive advantages.</p>
      <h4>Machine Learning Solutions</h4>
      <ul>
        <li><strong>Predictive Analytics:</strong> Forecast trends, customer behavior, and market dynamics</li>
        <li><strong>Computer Vision:</strong> Image recognition, object detection, facial analysis</li>
        <li><strong>Natural Language Processing:</strong> Sentiment analysis, text classification, chatbots</li>
        <li><strong>Anomaly Detection:</strong> Fraud detection, quality control, system monitoring</li>
      </ul>
      <h4>AI Integration</h4>
      <ul>
        <li>LLM integration (GPT, Claude, Llama)</li>
        <li>Custom model training and fine-tuning</li>
        <li>Edge AI for IoT devices</li>
        <li>MLOps for production deployment</li>
      </ul>`,
    tech: ['Python', 'TensorFlow', 'PyTorch', 'OpenCV', 'Transformers', 'FastAPI'],
    stats: [
      { value: '95%+', label: 'Model Accuracy' },
      { value: '10x', label: 'Efficiency Gain' },
      { value: '24/7', label: 'AI Operations' }
    ],
    links: { primary: 'mailto:contact@veaucer.com?subject=AI Project', secondary: '#stack' }
  },
  'blockchain-future': {
    icon: 'fa-brands fa-ethereum',
    title: 'Blockchain Future',
    subtitle: 'Decentralized Solutions & Web3',
    description: `
      <p>Blockchain solutions that enable transparency, security, and new business models.</p>
      <h4>Smart Contract Development</h4>
      <ul>
        <li><strong>Solidity Development:</strong> Custom smart contracts for Ethereum and EVM chains</li>
        <li><strong>Security Audits:</strong> Comprehensive smart contract security reviews</li>
        <li><strong>Gas Optimization:</strong> Efficient contract design to minimize costs</li>
        <li><strong>Multi-chain Deployment:</strong> Ethereum, Polygon, BSC, Avalanche, Arbitrum</li>
      </ul>
      <h4>Web3 Integration</h4>
      <ul>
        <li>Wallet connectivity (MetaMask, WalletConnect)</li>
        <li>dApp frontend development (React, Next.js)</li>
        <li>Oracle integration (Chainlink)</li>
        <li>DAO governance systems</li>
      </ul>`,
    tech: ['Solidity', 'Web3.js', 'Hardhat', 'Ethereum', 'IPFS', 'Chainlink'],
    stats: [
      { value: '$10M+', label: 'Value Secured' },
      { value: '50+', label: 'Contracts Deployed' },
      { value: '0', label: 'Security Incidents' }
    ],
    links: { primary: 'mailto:contact@veaucer.com?subject=Blockchain Project', secondary: '#stack' }
  }
};

// ============================================
// --- TECH DATABASE ---
// ============================================
const techDatabase = {
  python:     { icon: 'fa-brands fa-python',    title: 'Python',      info: '<strong>Created:</strong> 1991 by Guido van Rossum<br><strong>Type:</strong> High-level programming language<br><strong>Used for:</strong> Web development, AI/ML, data science, automation<br><strong>Why I use it:</strong> Simple syntax, vast library ecosystem, perfect for rapid prototyping and AI development', tags: ['Backend', 'AI/ML', 'Data Science', 'Automation'], cursorIcon: 'fa-brands fa-python', cursorClass: 'python' },
  javascript: { icon: 'fa-brands fa-js',        title: 'JavaScript',  info: '<strong>Created:</strong> 1995 by Brendan Eich<br><strong>Type:</strong> Programming language<br><strong>Used for:</strong> Web development, mobile apps, server-side (Node.js)<br><strong>Why I use it:</strong> Universal language of the web, runs everywhere', tags: ['Frontend', 'Backend', 'Full Stack'], cursorIcon: 'fa-brands fa-js', cursorClass: 'javascript' },
  typescript: { icon: 'fa-solid fa-code',       title: 'TypeScript',  info: '<strong>Created:</strong> 2012 by Microsoft<br><strong>Type:</strong> Typed superset of JavaScript<br><strong>Used for:</strong> Large-scale applications, type-safe development<br><strong>Why I use it:</strong> Catches errors early, better IDE support, scalable code', tags: ['Frontend', 'Backend', 'Type Safety'], cursorIcon: 'fa-solid fa-code', cursorClass: 'typescript' },
  react:      { icon: 'fa-brands fa-react',     title: 'React',       info: '<strong>Created:</strong> 2013 by Facebook (Meta)<br><strong>Type:</strong> JavaScript library<br><strong>Used for:</strong> Building user interfaces, single-page applications<br><strong>Why I use it:</strong> Component-based, virtual DOM, huge ecosystem', tags: ['Frontend', 'UI', 'SPA'], cursorIcon: 'fa-brands fa-react', cursorClass: 'react' },
  nodejs:     { icon: 'fa-brands fa-node-js',   title: 'Node.js',     info: '<strong>Created:</strong> 2009 by Ryan Dahl<br><strong>Type:</strong> JavaScript runtime<br><strong>Used for:</strong> Server-side development, APIs, real-time apps<br><strong>Why I use it:</strong> Fast, non-blocking I/O, same language frontend/backend', tags: ['Backend', 'API', 'Real-time'], cursorIcon: 'fa-brands fa-node-js', cursorClass: 'nodejs' },
  docker:     { icon: 'fa-brands fa-docker',    title: 'Docker',      info: '<strong>Created:</strong> 2013 by Docker Inc<br><strong>Type:</strong> Containerization platform<br><strong>Used for:</strong> Application deployment, microservices, DevOps<br><strong>Why I use it:</strong> Consistent environments, easy deployment, scalable', tags: ['DevOps', 'Deployment', 'Containers'], cursorIcon: 'fa-brands fa-docker', cursorClass: 'docker' },
  aws:        { icon: 'fa-brands fa-aws',       title: 'AWS',         info: '<strong>Created:</strong> 2006 by Amazon<br><strong>Type:</strong> Cloud platform<br><strong>Used for:</strong> Cloud hosting, storage, computing, ML services<br><strong>Why I use it:</strong> Reliable, scalable, comprehensive services', tags: ['Cloud', 'DevOps', 'Infrastructure'], cursorIcon: 'fa-brands fa-aws', cursorClass: 'aws' },
  tensorflow: { icon: 'fa-solid fa-brain',      title: 'TensorFlow',  info: '<strong>Created:</strong> 2015 by Google<br><strong>Type:</strong> ML framework<br><strong>Used for:</strong> Deep learning, neural networks, AI models<br><strong>Why I use it:</strong> Production-ready, scalable, great community', tags: ['AI/ML', 'Deep Learning', 'Neural Networks'], cursorIcon: 'fa-solid fa-brain', cursorClass: 'tensorflow' },
  pytorch:    { icon: 'fa-solid fa-brain',      title: 'PyTorch',     info: '<strong>Created:</strong> 2016 by Facebook AI Research<br><strong>Type:</strong> ML framework<br><strong>Used for:</strong> Deep learning, research, computer vision<br><strong>Why I use it:</strong> Dynamic computation graph, Pythonic, research-friendly', tags: ['AI/ML', 'Deep Learning', 'Research'], cursorIcon: 'fa-solid fa-brain', cursorClass: 'pytorch' },
  mongodb:    { icon: 'fa-solid fa-lemon',      title: 'MongoDB',     info: '<strong>Created:</strong> 2009 by MongoDB Inc<br><strong>Type:</strong> NoSQL database<br><strong>Used for:</strong> Document storage, flexible schemas, scalable apps<br><strong>Why I use it:</strong> Flexible, scalable, JSON-like documents', tags: ['Database', 'NoSQL', 'Backend'], cursorIcon: 'fa-solid fa-lemon', cursorClass: 'mongodb' },
  postgresql: { icon: 'fa-solid fa-database',   title: 'PostgreSQL',  info: '<strong>Created:</strong> 1996<br><strong>Type:</strong> Relational database<br><strong>Used for:</strong> Complex queries, data integrity, enterprise apps<br><strong>Why I use it:</strong> ACID compliant, powerful features, reliable', tags: ['Database', 'SQL', 'Backend'], cursorIcon: 'fa-solid fa-database', cursorClass: 'postgresql' },
  mysql:      { icon: 'fa-solid fa-database',   title: 'MySQL',       info: '<strong>Created:</strong> 1995 by Michael Widenius<br><strong>Type:</strong> Relational database<br><strong>Used for:</strong> Web applications, data storage<br><strong>Why I use it:</strong> Reliable, widely supported, easy to use', tags: ['Database', 'SQL', 'Backend'], cursorIcon: 'fa-solid fa-database', cursorClass: 'mysql' },
  redis:      { icon: 'fa-solid fa-database',   title: 'Redis',       info: '<strong>Created:</strong> 2009 by Salvatore Sanfilippo<br><strong>Type:</strong> In-memory data store<br><strong>Used for:</strong> Caching, session management, real-time analytics<br><strong>Why I use it:</strong> Blazing fast, versatile data structures', tags: ['Database', 'Cache', 'Real-time'], cursorIcon: 'fa-solid fa-database', cursorClass: 'redis' },
  kalinux:    { icon: 'fa-solid fa-dragon',     title: 'Kali Linux',  info: '<strong>Created:</strong> 2013 by Offensive Security<br><strong>Type:</strong> Security-focused Linux distribution<br><strong>Used for:</strong> Penetration testing, security auditing, forensics<br><strong>Why I use it:</strong> 600+ pre-installed security tools, industry standard for ethical hacking', tags: ['Cybersecurity', 'Penetration Testing', 'Linux'], cursorIcon: 'fa-solid fa-dragon', cursorClass: 'kali' },
  archlinux:  { icon: 'fa-brands fa-linux',     title: 'Arch Linux',  info: '<strong>Created:</strong> 2002 by Judd Vinet<br><strong>Type:</strong> Lightweight Linux distribution<br><strong>Used for:</strong> Custom system building, development, security testing<br><strong>Why I use it:</strong> Rolling release, AUR package repository, minimal base system', tags: ['Linux', 'Development', 'Customization'], cursorIcon: 'fa-brands fa-linux', cursorClass: 'archlinux' },
  parrot:     { icon: 'fa-solid fa-crow',       title: 'Parrot OS',   info: '<strong>Created:</strong> 2013 by Frozenbox<br><strong>Type:</strong> Security-focused Linux distribution<br><strong>Used for:</strong> Penetration testing, privacy, development, forensics<br><strong>Why I use it:</strong> Lightweight, privacy-focused, includes anonymizing tools', tags: ['Cybersecurity', 'Privacy', 'Linux'], cursorIcon: 'fa-solid fa-crow', cursorClass: 'parrot' },
  wireshark:  { icon: 'fa-solid fa-network-wired', title: 'Wireshark', info: '<strong>Created:</strong> 1998 by Gerald Combs<br><strong>Type:</strong> Network protocol analyzer<br><strong>Used for:</strong> Network troubleshooting, security analysis, packet inspection<br><strong>Why I use it:</strong> Deep packet inspection, supports 3000+ protocols', tags: ['Cybersecurity', 'Network', 'Analysis'], cursorIcon: 'fa-solid fa-network-wired', cursorClass: 'wireshark' },
  burp:       { icon: 'fa-solid fa-bug',        title: 'Burp Suite',  info: '<strong>Created:</strong> 2003 by PortSwigger<br><strong>Type:</strong> Web security testing tool<br><strong>Used for:</strong> Web application security testing, vulnerability scanning<br><strong>Why I use it:</strong> Comprehensive web security testing, industry standard', tags: ['Cybersecurity', 'Web Security', 'Penetration Testing'], cursorIcon: 'fa-solid fa-bug', cursorClass: 'burp' },
  metasploit: { icon: 'fa-solid fa-shield-halved', title: 'Metasploit', info: '<strong>Created:</strong> 2003 by HD Moore<br><strong>Type:</strong> Penetration testing framework<br><strong>Used for:</strong> Vulnerability exploitation, security testing<br><strong>Why I use it:</strong> Largest exploit database, powerful automation', tags: ['Cybersecurity', 'Penetration Testing', 'Exploitation'], cursorIcon: 'fa-solid fa-shield-halved', cursorClass: 'metasploit' },
  nmap:       { icon: 'fa-solid fa-shield-halved', title: 'Nmap',      info: '<strong>Created:</strong> 1997 by Gordon Lyon<br><strong>Type:</strong> Network scanner<br><strong>Used for:</strong> Network discovery, security auditing, port scanning<br><strong>Why I use it:</strong> Fast, flexible, essential for network reconnaissance', tags: ['Cybersecurity', 'Network', 'Scanning'], cursorIcon: 'fa-solid fa-shield-halved', cursorClass: 'nmap' },
  snort:      { icon: 'fa-solid fa-piggy-bank', title: 'Snort',       info: '<strong>Created:</strong> 1998 by Martin Roesch<br><strong>Type:</strong> Intrusion detection system<br><strong>Used for:</strong> Network intrusion detection, traffic analysis<br><strong>Why I use it:</strong> Real-time traffic analysis, protocol analysis', tags: ['Cybersecurity', 'IDS', 'Network'], cursorIcon: 'fa-solid fa-piggy-bank', cursorClass: 'snort' },
  john:       { icon: 'fa-solid fa-key',        title: 'John the Ripper', info: '<strong>Created:</strong> 1996 by Solar Designer<br><strong>Type:</strong> Password cracking tool<br><strong>Used for:</strong> Password security testing, hash cracking<br><strong>Why I use it:</strong> Supports 100+ hash types, fast, versatile', tags: ['Cybersecurity', 'Password Cracking', 'Security'], cursorIcon: 'fa-solid fa-key', cursorClass: 'john' },
  aircrack:   { icon: 'fa-solid fa-wifi',       title: 'Aircrack-ng', info: "<strong>Created:</strong> 2005 by Thomas d'Otreppe<br><strong>Type:</strong> WiFi security suite<br><strong>Used for:</strong> WiFi network security testing, packet capture<br><strong>Why I use it:</strong> Complete WiFi security auditing toolkit", tags: ['Cybersecurity', 'WiFi', 'Network'], cursorIcon: 'fa-solid fa-wifi', cursorClass: 'aircrack' },
  rust:       { icon: 'fa-brands fa-rust',      title: 'Rust',        info: '<strong>Created:</strong> 2010 by Graydon Hoare<br><strong>Type:</strong> Systems programming language<br><strong>Used for:</strong> System-level programming, blockchain, performance-critical apps<br><strong>Why I use it:</strong> Memory safety without garbage collection, blazing fast', tags: ['Systems', 'Blockchain', 'Performance'], cursorIcon: 'fa-brands fa-rust', cursorClass: 'rust' },
  java:       { icon: 'fa-brands fa-java',      title: 'Java',        info: '<strong>Created:</strong> 1995 by James Gosling<br><strong>Type:</strong> Object-oriented programming language<br><strong>Used for:</strong> Enterprise applications, Android, backend systems<br><strong>Why I use it:</strong> Platform independent, robust, enterprise-grade', tags: ['Backend', 'Enterprise', 'Android'], cursorIcon: 'fa-brands fa-java', cursorClass: 'java' },
  cpp:        { icon: 'fa-solid fa-code',       title: 'C++',         info: '<strong>Created:</strong> 1985 by Bjarne Stroustrup<br><strong>Type:</strong> Systems programming language<br><strong>Used for:</strong> Game development, system software, performance-critical apps<br><strong>Why I use it:</strong> Maximum performance, low-level control', tags: ['Systems', 'Game Dev', 'Performance'], cursorIcon: 'fa-solid fa-code', cursorClass: 'cpp' },
  c:          { icon: 'fa-solid fa-code',       title: 'C',           info: '<strong>Created:</strong> 1972 by Dennis Ritchie<br><strong>Type:</strong> Systems programming language<br><strong>Used for:</strong> Operating systems, embedded systems, low-level programming<br><strong>Why I use it:</strong> Foundation of modern programming, maximum performance, direct hardware access', tags: ['Systems', 'Embedded', 'Performance'], cursorIcon: 'fa-solid fa-code', cursorClass: 'c' },
  php:        { icon: 'fa-brands fa-php',       title: 'PHP',         info: '<strong>Created:</strong> 1995 by Rasmus Lerdorf<br><strong>Type:</strong> Server-side scripting language<br><strong>Used for:</strong> Web development, server-side scripting, CMS<br><strong>Why I use it:</strong> Powers 77% of the web, easy deployment', tags: ['Backend', 'Web', 'CMS'], cursorIcon: 'fa-brands fa-php', cursorClass: 'php' },
  go:         { icon: 'fa-solid fa-code',       title: 'Go',          info: '<strong>Created:</strong> 2009 by Google<br><strong>Type:</strong> Systems programming language<br><strong>Used for:</strong> Cloud services, microservices, CLI tools<br><strong>Why I use it:</strong> Fast compilation, concurrency built-in, simple syntax', tags: ['Backend', 'Cloud', 'Microservices'], cursorIcon: 'fa-solid fa-code', cursorClass: 'go' },
  vue:        { icon: 'fa-brands fa-vuejs',     title: 'Vue.js',      info: '<strong>Created:</strong> 2014 by Evan You<br><strong>Type:</strong> JavaScript framework<br><strong>Used for:</strong> User interfaces, single-page applications<br><strong>Why I use it:</strong> Progressive, easy to learn, flexible', tags: ['Frontend', 'UI', 'SPA'], cursorIcon: 'fa-brands fa-vuejs', cursorClass: 'vue' },
  threejs:    { icon: 'fa-solid fa-cube',       title: 'Three.js',    info: '<strong>Created:</strong> 2010 by Ricardo Cabello<br><strong>Type:</strong> 3D JavaScript library<br><strong>Used for:</strong> 3D graphics in browser, WebGL applications<br><strong>Why I use it:</strong> Easy 3D in browser, great documentation', tags: ['Frontend', '3D', 'WebGL'], cursorIcon: 'fa-solid fa-cube', cursorClass: 'threejs' },
  webgl:      { icon: 'fa-solid fa-cube',       title: 'WebGL',       info: '<strong>Created:</strong> 2011 by Khronos Group<br><strong>Type:</strong> 3D graphics API<br><strong>Used for:</strong> Hardware-accelerated 3D graphics in browser<br><strong>Why I use it:</strong> Native browser 3D, no plugins needed', tags: ['Frontend', '3D', 'Graphics'], cursorIcon: 'fa-solid fa-cube', cursorClass: 'webgl' },
  django:     { icon: 'fa-solid fa-record-vinyl', title: 'Django',    info: '<strong>Created:</strong> 2005 by Adrian Holovaty & Simon Willison<br><strong>Type:</strong> Python web framework<br><strong>Used for:</strong> Web applications, APIs, admin panels<br><strong>Why I use it:</strong> Batteries included, secure, scalable', tags: ['Backend', 'Python', 'Web'], cursorIcon: 'fa-solid fa-record-vinyl', cursorClass: 'django' },
  fastapi:    { icon: 'fa-solid fa-server',     title: 'FastAPI',     info: '<strong>Created:</strong> 2018 by Sebastián Ramírez<br><strong>Type:</strong> Python API framework<br><strong>Used for:</strong> Building APIs, microservices<br><strong>Why I use it:</strong> Fastest Python framework, auto documentation, type hints', tags: ['Backend', 'API', 'Python'], cursorIcon: 'fa-solid fa-server', cursorClass: 'fastapi' },
  kubernetes: { icon: 'fa-solid fa-helm',       title: 'Kubernetes',  info: '<strong>Created:</strong> 2014 by Google<br><strong>Type:</strong> Container orchestration<br><strong>Used for:</strong> Container management, auto-scaling, deployment<br><strong>Why I use it:</strong> Industry standard, auto-scaling, self-healing', tags: ['DevOps', 'Containers', 'Cloud'], cursorIcon: 'fa-solid fa-helm', cursorClass: 'kubernetes' },
  git:        { icon: 'fa-brands fa-git-alt',   title: 'Git',         info: '<strong>Created:</strong> 2005 by Linus Torvalds<br><strong>Type:</strong> Version control system<br><strong>Used for:</strong> Code versioning, collaboration, CI/CD<br><strong>Why I use it:</strong> Essential for collaboration, branching, history', tags: ['DevOps', 'Version Control', 'Collaboration'], cursorIcon: 'fa-brands fa-git-alt', cursorClass: 'git' },
  opencv:     { icon: 'fa-solid fa-brain',      title: 'OpenCV',      info: '<strong>Created:</strong> 1999 by Intel<br><strong>Type:</strong> Computer vision library<br><strong>Used for:</strong> Image processing, computer vision, ML<br><strong>Why I use it:</strong> Comprehensive vision algorithms, cross-platform', tags: ['AI/ML', 'Computer Vision', 'Image Processing'], cursorIcon: 'fa-solid fa-brain', cursorClass: 'opencv' },
  solidity:   { icon: 'fa-brands fa-ethereum',  title: 'Solidity',    info: '<strong>Created:</strong> 2014 by Gavin Wood<br><strong>Type:</strong> Smart contract language<br><strong>Used for:</strong> Ethereum smart contracts, DeFi, NFTs<br><strong>Why I use it:</strong> Standard for Ethereum, powerful for blockchain', tags: ['Blockchain', 'Smart Contracts', 'Web3'], cursorIcon: 'fa-brands fa-ethereum', cursorClass: 'solidity' },
  web3:       { icon: 'fa-solid fa-link',       title: 'Web3.js',     info: '<strong>Created:</strong> 2016 by Ethereum Foundation<br><strong>Type:</strong> JavaScript library<br><strong>Used for:</strong> Interacting with Ethereum blockchain<br><strong>Why I use it:</strong> Easy blockchain integration, comprehensive API', tags: ['Blockchain', 'Web3', 'Ethereum'], cursorIcon: 'fa-solid fa-link', cursorClass: 'web3' },
  ethereum:   { icon: 'fa-brands fa-ethereum',  title: 'Ethereum',    info: '<strong>Created:</strong> 2015 by Vitalik Buterin<br><strong>Type:</strong> Blockchain platform<br><strong>Used for:</strong> Smart contracts, DApps, DeFi, NFTs<br><strong>Why I use it:</strong> Most popular smart contract platform, extensive ecosystem', tags: ['Blockchain', 'Smart Contracts', 'Cryptocurrency'], cursorIcon: 'fa-brands fa-ethereum', cursorClass: 'ethereum' },
  bitcoin:    { icon: 'fa-brands fa-bitcoin',   title: 'Bitcoin',     info: '<strong>Created:</strong> 2009 by Satoshi Nakamoto<br><strong>Type:</strong> Cryptocurrency<br><strong>Used for:</strong> Digital currency, store of value, peer-to-peer transactions<br><strong>Why I use it:</strong> First cryptocurrency, most secure blockchain, digital gold', tags: ['Blockchain', 'Cryptocurrency', 'Finance'], cursorIcon: 'fa-brands fa-bitcoin', cursorClass: 'bitcoin' },
  hardhat:    { icon: 'fa-solid fa-helmet-safety', title: 'Hardhat',  info: '<strong>Created:</strong> 2020 by Nomic Labs<br><strong>Type:</strong> Ethereum development environment<br><strong>Used for:</strong> Smart contract development, testing, deployment<br><strong>Why I use it:</strong> Modern tooling, TypeScript support, excellent debugging', tags: ['Blockchain', 'Development', 'Ethereum'], cursorIcon: 'fa-solid fa-helmet-safety', cursorClass: 'hardhat' },
  truffle:    { icon: 'fa-solid fa-box',        title: 'Truffle Suite', info: '<strong>Created:</strong> 2015 by Consensys<br><strong>Type:</strong> Blockchain development framework<br><strong>Used for:</strong> Smart contract development, testing, migration<br><strong>Why I use it:</strong> Complete development environment, Ganache for local blockchain', tags: ['Blockchain', 'Development', 'Ethereum'], cursorIcon: 'fa-solid fa-box', cursorClass: 'truffle' },
  metamask:   { icon: 'fa-solid fa-mask',       title: 'MetaMask',    info: '<strong>Created:</strong> 2016 by Consensys<br><strong>Type:</strong> Crypto wallet & gateway<br><strong>Used for:</strong> Managing crypto assets, connecting to DApps<br><strong>Why I use it:</strong> Most popular Web3 wallet, browser extension, mobile app', tags: ['Blockchain', 'Wallet', 'Web3'], cursorIcon: 'fa-solid fa-mask', cursorClass: 'metamask' },
  defi:       { icon: 'fa-solid fa-coins',      title: 'DeFi',        info: '<strong>Type:</strong> Financial protocol ecosystem<br><strong>Used for:</strong> Lending, borrowing, trading without intermediaries<br><strong>Why I use it:</strong> Financial freedom, transparent, accessible globally', tags: ['Blockchain', 'Finance', 'Smart Contracts'], cursorIcon: 'fa-solid fa-coins', cursorClass: 'defi' },
  nft:        { icon: 'fa-solid fa-image',      title: 'NFTs',        info: '<strong>Type:</strong> Unique digital assets<br><strong>Used for:</strong> Digital art, collectibles, gaming, identity<br><strong>Why I use it:</strong> Digital ownership, provenance, creator economy', tags: ['Blockchain', 'Digital Art', 'Collectibles'], cursorIcon: 'fa-solid fa-image', cursorClass: 'nft' },
  chainlink:  { icon: 'fa-solid fa-link',       title: 'Chainlink',   info: '<strong>Created:</strong> 2017 by Sergey Nazarov<br><strong>Type:</strong> Decentralized oracle network<br><strong>Used for:</strong> Connecting smart contracts to real-world data<br><strong>Why I use it:</strong> Reliable oracle solution, essential for DeFi', tags: ['Blockchain', 'Oracle', 'DeFi'], cursorIcon: 'fa-solid fa-link', cursorClass: 'chainlink' },
  smartcontracts: { icon: 'fa-solid fa-file-contract', title: 'Smart Contracts', info: '<strong>Type:</strong> Self-executing contracts<br><strong>Used for:</strong> Automated agreements, DApps, DeFi protocols<br><strong>Why I use it:</strong> Trustless execution, transparent, immutable', tags: ['Blockchain', 'Automation', 'Ethereum'], cursorIcon: 'fa-solid fa-file-contract', cursorClass: 'solidity' },
  ipfs:       { icon: 'fa-solid fa-cloud',      title: 'IPFS',        info: '<strong>Created:</strong> 2015 by Juan Benet<br><strong>Type:</strong> Decentralized storage protocol<br><strong>Used for:</strong> Distributed file storage, content addressing<br><strong>Why I use it:</strong> Decentralized, censorship-resistant, permanent storage', tags: ['Blockchain', 'Storage', 'Web3'], cursorIcon: 'fa-solid fa-cloud', cursorClass: 'web3' },
  ghidra:     { icon: 'fa-solid fa-bug',        title: 'Ghidra',      info: '<strong>Created:</strong> 2019 by NSA<br><strong>Type:</strong> Reverse engineering framework<br><strong>Used for:</strong> Malware analysis, binary analysis, vulnerability research<br><strong>Why I use it:</strong> Free, powerful, collaborative reverse engineering', tags: ['Cybersecurity', 'Reverse Engineering', 'Analysis'], cursorIcon: 'fa-solid fa-bug', cursorClass: 'ghidra' },
  ollydbg:    { icon: 'fa-solid fa-code',       title: 'OllyDbg',     info: '<strong>Created:</strong> 2002 by Oleh Yuschuk<br><strong>Type:</strong> x86 debugger<br><strong>Used for:</strong> Binary analysis, malware research<br><strong>Why I use it:</strong> Lightweight, powerful debugging, plugin ecosystem', tags: ['Cybersecurity', 'Debugging', 'Reverse Engineering'], cursorIcon: 'fa-solid fa-code', cursorClass: 'ollydbg' },
  ida:        { icon: 'fa-solid fa-microchip',  title: 'IDA Pro',     info: '<strong>Created:</strong> 1991 by Data Rescue<br><strong>Type:</strong> Interactive disassembler<br><strong>Used for:</strong> Reverse engineering, malware analysis, vulnerability research<br><strong>Why I use it:</strong> Industry standard, powerful decompiler, extensive scripting', tags: ['Cybersecurity', 'Reverse Engineering', 'Analysis'], cursorIcon: 'fa-solid fa-microchip', cursorClass: 'ida' },
  zeus:       { icon: 'fa-solid fa-bolt',       title: 'Zeus Scanner', info: '<strong>Created:</strong> 2018 by Momo Outaadi<br><strong>Type:</strong> Web vulnerability scanner<br><strong>Used for:</strong> SQL injection detection, CMS fingerprinting<br><strong>Why I use it:</strong> Fast scanning, comprehensive vulnerability detection', tags: ['Cybersecurity', 'Web Security', 'Scanning'], cursorIcon: 'fa-solid fa-bolt', cursorClass: 'zeus' },
  hydra:      { icon: 'fa-solid fa-dragon',     title: 'THC Hydra',   info: '<strong>Created:</strong> 2000 by THC<br><strong>Type:</strong> Password cracking tool<br><strong>Used for:</strong> Brute force attacks, credential testing<br><strong>Why I use it:</strong> Supports 50+ protocols, fast parallelized cracking', tags: ['Cybersecurity', 'Password Cracking', 'Pentesting'], cursorIcon: 'fa-solid fa-dragon', cursorClass: 'hydra' },
  sqlmap:     { icon: 'fa-solid fa-database',   title: 'SQLMap',      info: '<strong>Created:</strong> 2006 by Bernardo Damele<br><strong>Type:</strong> SQL injection tool<br><strong>Used for:</strong> Database penetration testing, SQL injection detection<br><strong>Why I use it:</strong> Automated SQL injection, database fingerprinting', tags: ['Cybersecurity', 'SQL Injection', 'Database'], cursorIcon: 'fa-solid fa-database', cursorClass: 'sqlmap' },
  hashcat:    { icon: 'fa-solid fa-key',        title: 'Hashcat',     info: "<strong>Created:</strong> 2009 by Jens Steube<br><strong>Type:</strong> Password recovery tool<br><strong>Used for:</strong> Hash cracking, password auditing<br><strong>Why I use it:</strong> World's fastest password cracker, GPU acceleration", tags: ['Cybersecurity', 'Password Cracking', 'GPU'], cursorIcon: 'fa-solid fa-key', cursorClass: 'hashcat' }
};

// ============================================
// --- TECH MODAL ---
// ============================================
const techModal = document.getElementById('techModal');

window.showTechInfo = function (techKey) {
  const tech = techDatabase[techKey];
  if (!tech) return;
  document.getElementById('modalIcon').className = `tech-modal-icon ${tech.icon}`;
  document.getElementById('modalTitle').textContent = tech.title;
  document.getElementById('modalInfo').innerHTML = tech.info;
  document.getElementById('modalTags').innerHTML = tech.tags.map(t => `<span class="tech-tag">${t}</span>`).join('');
  techModal.classList.add('active');
  setCursorMode('tech', tech.cursorIcon, tech.cursorClass);
};

window.closeTechModal = function () {
  techModal.classList.remove('active');
  setCursorMode('normal');
};

techModal.addEventListener('click', (e) => { if (e.target === techModal) closeTechModal(); });

// ============================================
// --- PROJECT MODAL ---
// ============================================
const projectModal = document.getElementById('projectModal');

window.showProjectInfo = function (projectKey) {
  const p = projectDatabase[projectKey];
  if (!p) return;
  document.getElementById('projectIcon').className = `project-modal-icon ${p.icon}`;
  document.getElementById('projectTitle').textContent = p.title;
  document.getElementById('projectSubtitle').textContent = p.subtitle;
  document.getElementById('projectBody').innerHTML = p.description;
  document.getElementById('projectTech').innerHTML = p.tech.map(t => `<span class="project-tech-tag">${t}</span>`).join('');
  document.getElementById('projectStats').innerHTML = p.stats.map(s => `<div class="project-stat"><div class="project-stat-value">${s.value}</div><div class="project-stat-label">${s.label}</div></div>`).join('');
  document.getElementById('projectPrimaryBtn').onclick = () => window.open(p.links.primary, '_self');
  document.getElementById('projectSecondaryBtn').onclick = () => closeProjectModal();
  projectModal.classList.add('active');
};

window.closeProjectModal = function () {
  projectModal.classList.remove('active');
  setCursorMode('normal');
};

projectModal.addEventListener('click', (e) => { if (e.target === projectModal) closeProjectModal(); });
document.querySelectorAll('.innovation-card').forEach(card => {
  card.addEventListener('click', () => showProjectInfo(card.getAttribute('data-project')));
});

// ============================================
// --- HACKER EASTER EGG ---
// ============================================
const easterEgg = document.getElementById('easterEgg');
const matrixCanvas = document.getElementById('matrix-rain');
const matrixCtx = matrixCanvas.getContext('2d');
const music = document.getElementById('bg-music');
const musicToggle = document.getElementById('music-toggle');
let hackSequence = '';
let matrixInterval = null;
let isMusicPlaying = false;

function initMatrixRain() {
  matrixCanvas.width = window.innerWidth;
  matrixCanvas.height = window.innerHeight;
  const chars = '01ABCDEFGHIJKLMNOPQRSTUVWXYZﾊﾐﾋｰｳｼﾅﾆｻﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀ';
  const fontSize = 14;
  const columns = matrixCanvas.width / fontSize;
  const drops = [];
  for (let i = 0; i < columns; i++) drops[i] = 1;
  function drawMatrix() {
    matrixCtx.fillStyle = 'rgba(0,0,0,0.05)';
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.fillStyle = '#0f0';
    matrixCtx.font = fontSize + 'px monospace';
    for (let i = 0; i < drops.length; i++) {
      matrixCtx.fillText(chars.charAt(Math.floor(Math.random() * chars.length)), i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }
  return drawMatrix;
}

function openEasterEgg() {
  easterEgg.classList.add('active');
  matrixCanvas.classList.add('active');
  musicToggle.classList.add('active');
  setCursorMode('crosshair');
  const drawMatrix = initMatrixRain();
  matrixInterval = setInterval(drawMatrix, 50);
  music.volume = 0.5;
  music.play().catch(() => {});
  console.log('%c HACKER MODE ACTIVATED ', 'background:#000;color:#0f0;font-size:20px;padding:20px;');
}

window.closeEasterEgg = function () {
  easterEgg.classList.remove('active');
  matrixCanvas.classList.remove('active');
  musicToggle.classList.remove('active');
  setCursorMode('normal');
  music.pause(); music.currentTime = 0; isMusicPlaying = false;
  if (matrixInterval) { clearInterval(matrixInterval); matrixInterval = null; }
  matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
};

window.toggleMusic = function () {
  if (isMusicPlaying) {
    music.pause();
    musicToggle.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    isMusicPlaying = false;
  } else {
    music.play();
    musicToggle.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    isMusicPlaying = true;
  }
};

document.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  if (['H','A','C','K'].includes(key)) {
    hackSequence += key;
    if (hackSequence.length > 4) hackSequence = hackSequence.slice(-4);
    if (hackSequence === 'HACK') { openEasterEgg(); hackSequence = ''; }
  }
});

console.log('%c STOP! ', 'background:#f00;color:#fff;font-size:30px;padding:10px;');
console.log('%c Welcome, hacker. Try typing: H A C K ', 'color:#0f0;font-size:14px;');

// ============================================
// --- VISION SECTION: DATA ---
// ============================================
const aiData = {
  'Image':    [{ name:'Midjourney',      emoji:'🎨', desc:'State-of-the-art AI image generator with stunning artistic quality',                  badge:'paid',     url:'https://midjourney.com' },{ name:'DALL-E 3',        emoji:'🖼️', desc:"OpenAI's latest image model, integrated directly in ChatGPT",                    badge:'freemium', url:'https://openai.com/dall-e-3' },{ name:'Stable Diffusion',emoji:'⚡', desc:'Open-source powerhouse for local AI image generation',                           badge:'free',     url:'https://stability.ai' },{ name:'Adobe Firefly',   emoji:'🔥', desc:"Adobe's AI designed for safe commercial creative use",                           badge:'freemium', url:'https://firefly.adobe.com' },{ name:'Ideogram',        emoji:'💡', desc:'Excels at text in images — logos, posters, typography',                          badge:'freemium', url:'https://ideogram.ai' },{ name:'Leonardo AI',     emoji:'🦁', desc:'Fine-tuned models for game assets, characters, concept art',                     badge:'freemium', url:'https://leonardo.ai' }],
  'Video':    [{ name:'Sora',            emoji:'🌊', desc:"OpenAI's revolutionary text-to-video model with photorealistic output",               badge:'paid',     url:'https://openai.com/sora' },{ name:'Runway Gen-3',    emoji:'✈️', desc:'Industry-leading video generation and editing suite',                            badge:'freemium', url:'https://runwayml.com' },{ name:'Kling AI',        emoji:'🎬', desc:'High-fidelity, physics-accurate video generation',                               badge:'freemium', url:'https://klingai.com' },{ name:'Pika',            emoji:'⚡', desc:'Fun, accessible video generation with creative effects',                         badge:'freemium', url:'https://pika.art' },{ name:'HeyGen',          emoji:'👤', desc:'AI avatar video creation for marketing and training',                            badge:'paid',     url:'https://heygen.com' },{ name:'Luma Dream Machine',emoji:'🌙',desc:'High-quality realistic video from text and images',                               badge:'freemium', url:'https://lumalabs.ai' }],
  'Coding':   [{ name:'GitHub Copilot', emoji:'🐙', desc:'The gold standard AI pair programming, integrated in VS Code',                       badge:'paid',     url:'https://github.com/copilot' },{ name:'Cursor',          emoji:'⌨️', desc:'AI-first code editor with powerful codebase understanding',                     badge:'freemium', url:'https://cursor.sh' },{ name:'Claude',          emoji:'🤖', desc:'Exceptional at complex reasoning, architecture, and long codebases',             badge:'freemium', url:'https://claude.ai' },{ name:'Gemini Code',     emoji:'💎', desc:"Google's AI with massive context window for large projects",                     badge:'freemium', url:'https://deepmind.google/gemini' },{ name:'Codeium',         emoji:'🌊', desc:'Free AI code completion supporting 70+ languages',                              badge:'free',     url:'https://codeium.com' },{ name:'Bolt.new',        emoji:'⚡', desc:'Full-stack AI app builder running code in the browser',                          badge:'freemium', url:'https://bolt.new' }],
  'Writing':  [{ name:'ChatGPT',         emoji:'💬', desc:'The pioneer — versatile writing assistant for any content type',                    badge:'freemium', url:'https://chatgpt.com' },{ name:'Claude',          emoji:'📝', desc:'Best for nuanced, long-form writing with sophisticated reasoning',               badge:'freemium', url:'https://claude.ai' },{ name:'Jasper',          emoji:'✨', desc:'Enterprise-grade AI for marketing copy and campaigns',                           badge:'paid',     url:'https://jasper.ai' },{ name:'Copy.ai',         emoji:'📋', desc:'Optimized for sales copy, emails, and marketing content',                        badge:'freemium', url:'https://copy.ai' },{ name:'Notion AI',       emoji:'📓', desc:'AI writing assistant seamlessly integrated in Notion',                           badge:'paid',     url:'https://notion.so/product/ai' },{ name:'Grammarly',       emoji:'✅', desc:'AI-powered grammar, tone, and style improvement',                                badge:'freemium', url:'https://grammarly.com' }],
  'Music':    [{ name:'Suno',            emoji:'🎵', desc:'Create complete songs with vocals from text — revolutionary',                       badge:'freemium', url:'https://suno.ai' },{ name:'Udio',            emoji:'🎼', desc:'High-fidelity AI music generation with genre versatility',                       badge:'freemium', url:'https://udio.com' },{ name:'AIVA',            emoji:'🎹', desc:'AI composer for film, game, and orchestral music scoring',                       badge:'freemium', url:'https://aiva.ai' },{ name:'Soundraw',        emoji:'🌊', desc:'Customizable AI music tracks for video content creators',                        badge:'paid',     url:'https://soundraw.io' },{ name:'Mubert',          emoji:'🎧', desc:'AI-generated royalty-free music for creators and brands',                        badge:'freemium', url:'https://mubert.com' },{ name:'Boomy',           emoji:'🥁', desc:'Create and release AI songs in seconds',                                         badge:'freemium', url:'https://boomy.com' }],
  'Design':   [{ name:'Figma AI',        emoji:'🎯', desc:'AI-powered design generation directly in Figma',                                    badge:'paid',     url:'https://figma.com' },{ name:'Canva AI',        emoji:'🎨', desc:"Magic Studio suite brings AI to everyone's design workflow",                    badge:'freemium', url:'https://canva.com' },{ name:'Uizard',          emoji:'🖌️', desc:'Sketch to UI — converts wireframes to interactive prototypes',                   badge:'freemium', url:'https://uizard.io' },{ name:'Looka',           emoji:'✨', desc:'AI-powered brand identity and logo creation platform',                           badge:'paid',     url:'https://looka.com' },{ name:'Khroma',          emoji:'🌈', desc:'AI color tool that learns your preferences for perfect palettes',                badge:'free',     url:'https://khroma.co' },{ name:'Framer AI',       emoji:'🚀', desc:'AI website builder with real-time code generation',                              badge:'freemium', url:'https://framer.com' }],
  'Research': [{ name:'Perplexity AI',   emoji:'🔍', desc:'AI search engine with cited real-time web answers',                                badge:'freemium', url:'https://perplexity.ai' },{ name:'Elicit',          emoji:'🔬', desc:'AI research assistant for finding and analyzing scientific papers',              badge:'freemium', url:'https://elicit.com' },{ name:'Consensus',       emoji:'📊', desc:'Extract insights from 200M+ research papers instantly',                          badge:'freemium', url:'https://consensus.app' },{ name:'NotebookLM',      emoji:'📒', desc:"Google's AI research assistant that understands your documents",                badge:'free',     url:'https://notebooklm.google' },{ name:'SciSpace',        emoji:'🌌', desc:'AI to explain and interact with any scientific paper',                           badge:'freemium', url:'https://typeset.io' },{ name:'Connected Papers',emoji:'🕸️', desc:'Visual graph tool to explore paper relationships',                               badge:'freemium', url:'https://connectedpapers.com' }],
  'Chat':     [{ name:'ChatGPT-4o',      emoji:'🤖', desc:"OpenAI's flagship multimodal model — text, image, voice",                         badge:'freemium', url:'https://chatgpt.com' },{ name:'Claude 3.7',      emoji:'⚡', desc:"Anthropic's most intelligent model with extended thinking",                     badge:'freemium', url:'https://claude.ai' },{ name:'Gemini Ultra',    emoji:'💎', desc:"Google DeepMind's most capable model with full ecosystem integration",           badge:'freemium', url:'https://gemini.google.com' },{ name:'Grok',            emoji:'🌌', desc:"xAI's irreverent AI with real-time X/Twitter knowledge",                        badge:'freemium', url:'https://grok.x.ai' },{ name:'Mistral Le Chat', emoji:'🇫🇷', desc:'Powerful European AI with privacy focus and strong efficiency',                  badge:'freemium', url:'https://chat.mistral.ai' },{ name:'Meta AI',         emoji:'🦙', desc:'Llama-powered free assistant integrated across Meta platforms',                  badge:'free',     url:'https://meta.ai' }],
  'Data':     [{ name:'Julius AI',       emoji:'📊', desc:'Conversational data analysis — upload CSV and ask questions',                      badge:'freemium', url:'https://julius.ai' },{ name:'Tableau AI',      emoji:'📈', desc:'Einstein AI brings natural language queries to BI dashboards',                  badge:'paid',     url:'https://tableau.com' },{ name:'DataRobot',       emoji:'🤖', desc:'AutoML platform automating machine learning model deployment',                   badge:'paid',     url:'https://datarobot.com' },{ name:'Obviously AI',    emoji:'🔮', desc:'No-code predictive analytics — build ML models without coding',                 badge:'paid',     url:'https://obviously.ai' },{ name:'H2O.ai',          emoji:'💧', desc:'Open-source AutoML platform trusted by Fortune 500',                            badge:'freemium', url:'https://h2o.ai' },{ name:'Hex',             emoji:'🔷', desc:'AI-powered data workspace for notebooks, apps, and collaboration',               badge:'freemium', url:'https://hex.tech' }],
  'Audio':    [{ name:'ElevenLabs',      emoji:'🎙️', desc:'Most realistic AI voice cloning and TTS in 29 languages',                         badge:'freemium', url:'https://elevenlabs.io' },{ name:'Whisper',         emoji:'👂', desc:"OpenAI's robust open-source speech recognition model",                          badge:'free',     url:'https://openai.com/research/whisper' },{ name:'Descript',        emoji:'✂️', desc:'Edit audio/video by editing text — revolutionary workflow',                     badge:'freemium', url:'https://descript.com' },{ name:'Adobe Podcast',   emoji:'🎚️', desc:'AI-powered studio-quality audio cleanup and enhancement',                        badge:'freemium', url:'https://podcast.adobe.com' },{ name:'Resemble AI',     emoji:'🗣️', desc:'Custom AI voice generation for brands and products',                             badge:'paid',     url:'https://resemble.ai' },{ name:'Krisp',           emoji:'🔇', desc:'Real-time AI noise cancellation for calls and recordings',                       badge:'freemium', url:'https://krisp.ai' }]
};

const elementsData = [
  {n:1,sym:'H',name:'Hydrogen',mass:'1.008',cat:'nonmetal',c:1,r:1,desc:'Most abundant element in the universe. Primary fuel of stars via nuclear fusion.'},
  {n:2,sym:'He',name:'Helium',mass:'4.003',cat:'noble-gas',c:18,r:1,desc:'Second most abundant element. Used in balloons, MRI machines, and cryogenics.'},
  {n:3,sym:'Li',name:'Lithium',mass:'6.94',cat:'alkali-metal',c:1,r:2,desc:'Lightest metal. Essential in batteries, mood stabilizers, and nuclear reactors.'},
  {n:4,sym:'Be',name:'Beryllium',mass:'9.012',cat:'alkaline-earth',c:2,r:2,desc:'Extremely light and rigid metal used in aerospace and X-ray windows.'},
  {n:5,sym:'B',name:'Boron',mass:'10.81',cat:'metalloid',c:13,r:2,desc:'Used in glass, ceramics, and nuclear reactor control rods.'},
  {n:6,sym:'C',name:'Carbon',mass:'12.01',cat:'nonmetal',c:14,r:2,desc:'Basis of all organic life. Forms diamond, graphite, graphene, and fullerenes.'},
  {n:7,sym:'N',name:'Nitrogen',mass:'14.01',cat:'nonmetal',c:15,r:2,desc:"Makes up 78% of Earth's atmosphere. Essential for amino acids and DNA."},
  {n:8,sym:'O',name:'Oxygen',mass:'16.00',cat:'nonmetal',c:16,r:2,desc:'Most vital element for life. Essential for combustion and cellular respiration.'},
  {n:9,sym:'F',name:'Fluorine',mass:'19.00',cat:'halogen',c:17,r:2,desc:'Most electronegative element. Used in toothpaste and Teflon.'},
  {n:10,sym:'Ne',name:'Neon',mass:'20.18',cat:'noble-gas',c:18,r:2,desc:'Famous for glowing orange-red in neon signs when electrically excited.'},
  {n:11,sym:'Na',name:'Sodium',mass:'22.99',cat:'alkali-metal',c:1,r:3,desc:'Essential electrolyte. Reacts violently with water. Found in table salt (NaCl).'},
  {n:12,sym:'Mg',name:'Magnesium',mass:'24.31',cat:'alkaline-earth',c:2,r:3,desc:'Burns with brilliant white light. Essential in chlorophyll and human metabolism.'},
  {n:13,sym:'Al',name:'Aluminum',mass:'26.98',cat:'post-transition',c:13,r:3,desc:"Most abundant metal in Earth's crust. Lightweight and corrosion-resistant."},
  {n:14,sym:'Si',name:'Silicon',mass:'28.09',cat:'metalloid',c:14,r:3,desc:"Backbone of modern electronics. Second most abundant in Earth's crust."},
  {n:15,sym:'P',name:'Phosphorus',mass:'30.97',cat:'nonmetal',c:15,r:3,desc:'Essential for DNA, RNA, and ATP. Used in fertilizers and matches.'},
  {n:16,sym:'S',name:'Sulfur',mass:'32.07',cat:'nonmetal',c:16,r:3,desc:'Yellow solid used in gunpowder, rubber vulcanization, and pharmaceuticals.'},
  {n:17,sym:'Cl',name:'Chlorine',mass:'35.45',cat:'halogen',c:17,r:3,desc:'Used to purify water and make PVC. Toxic gas at room temperature.'},
  {n:18,sym:'Ar',name:'Argon',mass:'39.95',cat:'noble-gas',c:18,r:3,desc:'Most common noble gas in atmosphere. Used in welding and lighting.'},
  {n:19,sym:'K',name:'Potassium',mass:'39.10',cat:'alkali-metal',c:1,r:4,desc:'Essential for nerve and muscle function. Symbol K from Latin Kalium.'},
  {n:20,sym:'Ca',name:'Calcium',mass:'40.08',cat:'alkaline-earth',c:2,r:4,desc:'Fifth most abundant element. Essential for bones, teeth, and muscle function.'},
  {n:21,sym:'Sc',name:'Scandium',mass:'44.96',cat:'transition-metal',c:3,r:4,desc:'Rare metal used in aerospace alloys and high-intensity lighting.'},
  {n:22,sym:'Ti',name:'Titanium',mass:'47.87',cat:'transition-metal',c:4,r:4,desc:'Strong as steel but 45% lighter. Used in aerospace, medicine, and architecture.'},
  {n:23,sym:'V',name:'Vanadium',mass:'50.94',cat:'transition-metal',c:5,r:4,desc:'Used in steel alloys for tools and jet engines.'},
  {n:24,sym:'Cr',name:'Chromium',mass:'52.00',cat:'transition-metal',c:6,r:4,desc:'Gives stainless steel its corrosion resistance. Used in chrome plating.'},
  {n:25,sym:'Mn',name:'Manganese',mass:'54.94',cat:'transition-metal',c:7,r:4,desc:'Essential for steel production. Required trace element in human metabolism.'},
  {n:26,sym:'Fe',name:'Iron',mass:'55.85',cat:'transition-metal',c:8,r:4,desc:"Core of Earth. Most used metal. Essential for hemoglobin and oxygen transport."},
  {n:27,sym:'Co',name:'Cobalt',mass:'58.93',cat:'transition-metal',c:9,r:4,desc:'Used in lithium-ion batteries and high-strength alloys. Vitamin B12 component.'},
  {n:28,sym:'Ni',name:'Nickel',mass:'58.69',cat:'transition-metal',c:10,r:4,desc:"Used in coins, stainless steel, and batteries. Second most abundant in Earth's core."},
  {n:29,sym:'Cu',name:'Copper',mass:'63.55',cat:'transition-metal',c:11,r:4,desc:'Excellent electrical conductor. First metal used by humans 10,000 years ago.'},
  {n:30,sym:'Zn',name:'Zinc',mass:'65.38',cat:'transition-metal',c:12,r:4,desc:'Used to galvanize steel. Essential micronutrient for immune function.'},
  {n:31,sym:'Ga',name:'Gallium',mass:'69.72',cat:'post-transition',c:13,r:4,desc:'Melts in your hand at 30°C. Used in LEDs, solar panels, and semiconductors.'},
  {n:32,sym:'Ge',name:'Germanium',mass:'72.63',cat:'metalloid',c:14,r:4,desc:'Used in fiber optics, infrared optics, and early transistors.'},
  {n:33,sym:'As',name:'Arsenic',mass:'74.92',cat:'metalloid',c:15,r:4,desc:'Famous historical poison. Also used in semiconductors.'},
  {n:34,sym:'Se',name:'Selenium',mass:'78.97',cat:'nonmetal',c:16,r:4,desc:'Essential trace element. Used in photovoltaic cells and glass coloring.'},
  {n:35,sym:'Br',name:'Bromine',mass:'79.90',cat:'halogen',c:17,r:4,desc:'One of two liquid elements at room temperature. Used in flame retardants.'},
  {n:36,sym:'Kr',name:'Krypton',mass:'83.80',cat:'noble-gas',c:18,r:4,desc:'Used in high-power laser technology and fluorescent lamps.'},
  {n:37,sym:'Rb',name:'Rubidium',mass:'85.47',cat:'alkali-metal',c:1,r:5,desc:'Highly reactive alkali metal. Used in atomic clocks and GPS systems.'},
  {n:38,sym:'Sr',name:'Strontium',mass:'87.62',cat:'alkaline-earth',c:2,r:5,desc:"Gives fireworks their brilliant crimson color. Used in cathode ray tubes."},
  {n:39,sym:'Y',name:'Yttrium',mass:'88.91',cat:'transition-metal',c:3,r:5,desc:'Used in LEDs, laser crystals, and high-temperature superconductors.'},
  {n:40,sym:'Zr',name:'Zirconium',mass:'91.22',cat:'transition-metal',c:4,r:5,desc:'Highly corrosion-resistant. Used in nuclear reactors and dental implants.'},
  {n:41,sym:'Nb',name:'Niobium',mass:'92.91',cat:'transition-metal',c:5,r:5,desc:'Used in superconducting magnets and jet engine alloys.'},
  {n:42,sym:'Mo',name:'Molybdenum',mass:'95.96',cat:'transition-metal',c:6,r:5,desc:'Third highest melting point. Used in steel alloys.'},
  {n:43,sym:'Tc',name:'Technetium',mass:'[98]',cat:'transition-metal',c:7,r:5,desc:'First artificially produced element. Used in nuclear medical imaging.'},
  {n:44,sym:'Ru',name:'Ruthenium',mass:'101.1',cat:'transition-metal',c:8,r:5,desc:'Platinum group metal. Used in solar cells and hard disk drives.'},
  {n:45,sym:'Rh',name:'Rhodium',mass:'102.9',cat:'transition-metal',c:9,r:5,desc:'Most expensive precious metal. Used in catalytic converters and jewelry.'},
  {n:46,sym:'Pd',name:'Palladium',mass:'106.4',cat:'transition-metal',c:10,r:5,desc:'Used in catalytic converters, hydrogen purification, and electronics.'},
  {n:47,sym:'Ag',name:'Silver',mass:'107.9',cat:'transition-metal',c:11,r:5,desc:'Best electrical conductor of all metals. Used in jewelry and electronics.'},
  {n:48,sym:'Cd',name:'Cadmium',mass:'112.4',cat:'transition-metal',c:12,r:5,desc:'Toxic heavy metal. Key in rechargeable batteries and solar cells.'},
  {n:49,sym:'In',name:'Indium',mass:'114.8',cat:'post-transition',c:13,r:5,desc:'Ultra-soft metal. Key component of touchscreen displays (ITO).'},
  {n:50,sym:'Sn',name:'Tin',mass:'118.7',cat:'post-transition',c:14,r:5,desc:'Used since 3500 BCE in bronze. Now in solder, tin cans, and coatings.'},
  {n:51,sym:'Sb',name:'Antimony',mass:'121.8',cat:'metalloid',c:15,r:5,desc:'Used in flame retardants, semiconductors, and ancient cosmetics.'},
  {n:52,sym:'Te',name:'Tellurium',mass:'127.6',cat:'metalloid',c:16,r:5,desc:'Used in solar panels, thermoelectric devices, and optical storage.'},
  {n:53,sym:'I',name:'Iodine',mass:'126.9',cat:'halogen',c:17,r:5,desc:'Essential thyroid hormone component. Used as antiseptic and contrast agent.'},
  {n:54,sym:'Xe',name:'Xenon',mass:'131.3',cat:'noble-gas',c:18,r:5,desc:'Used in flash lamps, ion propulsion engines, and anesthesia.'},
  {n:55,sym:'Cs',name:'Cesium',mass:'132.9',cat:'alkali-metal',c:1,r:6,desc:'Most reactive alkali metal. Used in atomic clocks — defines the SI second.'},
  {n:56,sym:'Ba',name:'Barium',mass:'137.3',cat:'alkaline-earth',c:2,r:6,desc:'Creates green fireworks. Used in X-ray contrast and drilling fluids.'},
  {n:72,sym:'Hf',name:'Hafnium',mass:'178.5',cat:'transition-metal',c:4,r:6,desc:'Used in nuclear control rods. Chemically similar to zirconium.'},
  {n:73,sym:'Ta',name:'Tantalum',mass:'180.9',cat:'transition-metal',c:5,r:6,desc:'Corrosion-resistant. Used in capacitors in virtually all electronics.'},
  {n:74,sym:'W',name:'Tungsten',mass:'183.8',cat:'transition-metal',c:6,r:6,desc:'Highest melting point of all metals (3422°C). Used in light bulb filaments.'},
  {n:75,sym:'Re',name:'Rhenium',mass:'186.2',cat:'transition-metal',c:7,r:6,desc:'Second highest melting point. Used in jet engine turbine blades.'},
  {n:76,sym:'Os',name:'Osmium',mass:'190.2',cat:'transition-metal',c:8,r:6,desc:'Densest naturally occurring element. Used in fountain pen tips.'},
  {n:77,sym:'Ir',name:'Iridium',mass:'192.2',cat:'transition-metal',c:9,r:6,desc:'Most corrosion-resistant metal. Used in spark plugs.'},
  {n:78,sym:'Pt',name:'Platinum',mass:'195.1',cat:'transition-metal',c:10,r:6,desc:'Precious metal used in catalytic converters, jewelry, and cancer drugs.'},
  {n:79,sym:'Au',name:'Gold',mass:'197.0',cat:'transition-metal',c:11,r:6,desc:'Valued since antiquity. Excellent conductor used in electronics and medicine.'},
  {n:80,sym:'Hg',name:'Mercury',mass:'200.6',cat:'transition-metal',c:12,r:6,desc:'Only liquid metal at room temperature. Used in thermometers.'},
  {n:81,sym:'Tl',name:'Thallium',mass:'204.4',cat:'post-transition',c:13,r:6,desc:'Highly toxic. Used in infrared detectors and heart imaging tests.'},
  {n:82,sym:'Pb',name:'Lead',mass:'207.2',cat:'post-transition',c:14,r:6,desc:'Dense and malleable. Used in batteries and radiation shielding.'},
  {n:83,sym:'Bi',name:'Bismuth',mass:'209.0',cat:'post-transition',c:15,r:6,desc:'Least toxic heavy metal. Creates beautiful rainbow crystals. Used in Pepto-Bismol.'},
  {n:84,sym:'Po',name:'Polonium',mass:'[209]',cat:'metalloid',c:16,r:6,desc:'Highly radioactive. Discovered by Marie Curie in 1898.'},
  {n:85,sym:'At',name:'Astatine',mass:'[210]',cat:'halogen',c:17,r:6,desc:'Rarest naturally occurring element. Potentially useful in cancer therapy.'},
  {n:86,sym:'Rn',name:'Radon',mass:'[222]',cat:'noble-gas',c:18,r:6,desc:'Radioactive gas that seeps from soil. Second leading cause of lung cancer.'},
  {n:87,sym:'Fr',name:'Francium',mass:'[223]',cat:'alkali-metal',c:1,r:7,desc:'Most unstable naturally occurring element. Extremely rare.'},
  {n:88,sym:'Ra',name:'Radium',mass:'[226]',cat:'alkaline-earth',c:2,r:7,desc:'Discovered by Marie Curie. Once used in luminous watch dials.'},
  {n:104,sym:'Rf',name:'Rutherfordium',mass:'[267]',cat:'transition-metal',c:4,r:7,desc:'First transactinide element. Named after Ernest Rutherford.'},
  {n:105,sym:'Db',name:'Dubnium',mass:'[268]',cat:'transition-metal',c:5,r:7,desc:'Named after Dubna, Russia. Superheavy element.'},
  {n:106,sym:'Sg',name:'Seaborgium',mass:'[271]',cat:'transition-metal',c:6,r:7,desc:'Named after Glenn T. Seaborg.'},
  {n:107,sym:'Bh',name:'Bohrium',mass:'[272]',cat:'transition-metal',c:7,r:7,desc:'Named after Niels Bohr. Created in particle accelerators.'},
  {n:108,sym:'Hs',name:'Hassium',mass:'[270]',cat:'transition-metal',c:8,r:7,desc:'Named after Hesse, Germany.'},
  {n:109,sym:'Mt',name:'Meitnerium',mass:'[278]',cat:'transition-metal',c:9,r:7,desc:'Named after Lise Meitner, co-discoverer of nuclear fission.'},
  {n:110,sym:'Ds',name:'Darmstadtium',mass:'[281]',cat:'transition-metal',c:10,r:7,desc:'Named after Darmstadt, Germany.'},
  {n:111,sym:'Rg',name:'Roentgenium',mass:'[282]',cat:'transition-metal',c:11,r:7,desc:"Named after Wilhelm Röntgen, discoverer of X-rays."},
  {n:112,sym:'Cn',name:'Copernicium',mass:'[285]',cat:'transition-metal',c:12,r:7,desc:'Named after Nicolaus Copernicus. Behaves like a noble gas.'},
  {n:113,sym:'Nh',name:'Nihonium',mass:'[286]',cat:'post-transition',c:13,r:7,desc:'Named after Japan (Nihon). First element discovered in Asia.'},
  {n:114,sym:'Fl',name:'Flerovium',mass:'[289]',cat:'post-transition',c:14,r:7,desc:'Named after Flerov Laboratory, Russia. Extremely unstable.'},
  {n:115,sym:'Mc',name:'Moscovium',mass:'[290]',cat:'post-transition',c:15,r:7,desc:'Named after Moscow Oblast. Synthesized in 2003.'},
  {n:116,sym:'Lv',name:'Livermorium',mass:'[293]',cat:'post-transition',c:16,r:7,desc:'Named after Lawrence Livermore National Laboratory.'},
  {n:117,sym:'Ts',name:'Tennessine',mass:'[294]',cat:'halogen',c:17,r:7,desc:'Named after Tennessee. Second heaviest confirmed element.'},
  {n:118,sym:'Og',name:'Oganesson',mass:'[294]',cat:'noble-gas',c:18,r:7,desc:'Heaviest synthesized element. Named after Yuri Oganessian.'},
  {n:57,sym:'La',name:'Lanthanum',mass:'138.9',cat:'lanthanide',c:3,r:9,desc:'First lanthanide. Used in camera lenses and hybrid car batteries.'},
  {n:58,sym:'Ce',name:'Cerium',mass:'140.1',cat:'lanthanide',c:4,r:9,desc:'Most abundant rare earth. Used in catalytic converters and glass polishing.'},
  {n:59,sym:'Pr',name:'Praseodymium',mass:'140.9',cat:'lanthanide',c:5,r:9,desc:'Used in powerful magnets, lasers, and aircraft engine alloys.'},
  {n:60,sym:'Nd',name:'Neodymium',mass:'144.2',cat:'lanthanide',c:6,r:9,desc:"Makes the world's strongest permanent magnets. Essential for EVs."},
  {n:61,sym:'Pm',name:'Promethium',mass:'[145]',cat:'lanthanide',c:7,r:9,desc:'Only radioactive lanthanide. Used in nuclear batteries.'},
  {n:62,sym:'Sm',name:'Samarium',mass:'150.4',cat:'lanthanide',c:8,r:9,desc:'Used in SmCo magnets and as neutron absorber in nuclear reactors.'},
  {n:63,sym:'Eu',name:'Europium',mass:'152.0',cat:'lanthanide',c:9,r:9,desc:'Provides red and blue phosphors in TV screens. Used in euro banknote security.'},
  {n:64,sym:'Gd',name:'Gadolinium',mass:'157.3',cat:'lanthanide',c:10,r:9,desc:'Used as MRI contrast agent and in nuclear reactor shielding.'},
  {n:65,sym:'Tb',name:'Terbium',mass:'158.9',cat:'lanthanide',c:11,r:9,desc:'Used in green phosphors for LCD displays.'},
  {n:66,sym:'Dy',name:'Dysprosium',mass:'162.5',cat:'lanthanide',c:12,r:9,desc:'Used in powerful magnets for electric vehicles and wind turbines.'},
  {n:67,sym:'Ho',name:'Holmium',mass:'164.9',cat:'lanthanide',c:13,r:9,desc:'Highest magnetic moment of any element. Used in nuclear reactors.'},
  {n:68,sym:'Er',name:'Erbium',mass:'167.3',cat:'lanthanide',c:14,r:9,desc:'Used in fiber optic communications as an amplifier dopant.'},
  {n:69,sym:'Tm',name:'Thulium',mass:'168.9',cat:'lanthanide',c:15,r:9,desc:'Rarest lanthanide. Used in portable X-ray devices.'},
  {n:70,sym:'Yb',name:'Ytterbium',mass:'173.1',cat:'lanthanide',c:16,r:9,desc:"Used in the world's most accurate atomic clocks."},
  {n:71,sym:'Lu',name:'Lutetium',mass:'175.0',cat:'lanthanide',c:17,r:9,desc:'Hardest and densest lanthanide. Used in PET scan detectors.'},
  {n:89,sym:'Ac',name:'Actinium',mass:'[227]',cat:'actinide',c:3,r:10,desc:'Highly radioactive. Potential use in targeted cancer therapy.'},
  {n:90,sym:'Th',name:'Thorium',mass:'232.0',cat:'actinide',c:4,r:10,desc:'Radioactive metal considered as alternative nuclear fuel to uranium.'},
  {n:91,sym:'Pa',name:'Protactinium',mass:'231.0',cat:'actinide',c:5,r:10,desc:'Toxic and radioactive. No significant commercial applications.'},
  {n:92,sym:'U',name:'Uranium',mass:'238.0',cat:'actinide',c:6,r:10,desc:'Key material for nuclear power and historically nuclear weapons.'},
  {n:93,sym:'Np',name:'Neptunium',mass:'[237]',cat:'actinide',c:7,r:10,desc:'First synthetic transuranium element.'},
  {n:94,sym:'Pu',name:'Plutonium',mass:'[244]',cat:'actinide',c:8,r:10,desc:'Used in nuclear weapons and reactors. Extremely toxic.'},
  {n:95,sym:'Am',name:'Americium',mass:'[243]',cat:'actinide',c:9,r:10,desc:'Found in household smoke detectors (Am-241).'},
  {n:96,sym:'Cm',name:'Curium',mass:'[247]',cat:'actinide',c:10,r:10,desc:'Named after Marie and Pierre Curie. Used in space power sources.'},
  {n:97,sym:'Bk',name:'Berkelium',mass:'[247]',cat:'actinide',c:11,r:10,desc:'Named after Berkeley, California. No practical applications.'},
  {n:98,sym:'Cf',name:'Californium',mass:'[251]',cat:'actinide',c:12,r:10,desc:'Used as portable neutron source for detecting ores.'},
  {n:99,sym:'Es',name:'Einsteinium',mass:'[252]',cat:'actinide',c:13,r:10,desc:'Named after Albert Einstein. Discovered in H-bomb debris.'},
  {n:100,sym:'Fm',name:'Fermium',mass:'[257]',cat:'actinide',c:14,r:10,desc:'Named after Enrico Fermi. Only produced in reactors or explosions.'},
  {n:101,sym:'Md',name:'Mendelevium',mass:'[258]',cat:'actinide',c:15,r:10,desc:'Named after Dmitri Mendeleev, creator of the periodic table.'},
  {n:102,sym:'No',name:'Nobelium',mass:'[259]',cat:'actinide',c:16,r:10,desc:'Named after Alfred Nobel.'},
  {n:103,sym:'Lr',name:'Lawrencium',mass:'[266]',cat:'actinide',c:17,r:10,desc:'Named after Ernest Lawrence, inventor of the cyclotron.'}
];

const catColors = {
  'alkali-metal':'#ff4757','alkaline-earth':'#ffa502','transition-metal':'#ffd700',
  'post-transition':'#64dc9e','metalloid':'#7bed9f','nonmetal':'#70a1ff',
  'halogen':'#a29bfe','noble-gas':'#fd79a8','lanthanide':'#00cec9','actinide':'#e17055'
};
const catNames = {
  'alkali-metal':'Alkali Metal','alkaline-earth':'Alkaline Earth','transition-metal':'Transition Metal',
  'post-transition':'Post-Transition Metal','metalloid':'Metalloid','nonmetal':'Nonmetal',
  'halogen':'Halogen','noble-gas':'Noble Gas','lanthanide':'Lanthanide','actinide':'Actinide'
};

const scientistsData = [
  {name:'Isaac Newton',dates:'1643 – 1727',field:'Physics & Mathematics',initials:'IN',desc:'Formulated the laws of motion and universal gravitation, invented calculus, and made groundbreaking discoveries in optics.',works:['Principia Mathematica','Laws of Motion','Universal Gravitation','Calculus','Optics']},
  {name:'Albert Einstein',dates:'1879 – 1955',field:'Theoretical Physics',initials:'AE',desc:'Developed the theories of special and general relativity, revolutionizing our understanding of space, time, and energy.',works:['Special Relativity','General Relativity','E=mc²','Photoelectric Effect','Brownian Motion']},
  {name:'Marie Curie',dates:'1867 – 1934',field:'Physics & Chemistry',initials:'MC',desc:'First woman to win a Nobel Prize — and the only person to win in two different sciences. Pioneered radioactivity research.',works:['Discovery of Radium','Discovery of Polonium','Theory of Radioactivity','Nobel Physics 1903','Nobel Chemistry 1911']},
  {name:'Charles Darwin',dates:'1809 – 1882',field:'Biology & Naturalism',initials:'CD',desc:'Proposed the theory of evolution by natural selection, revolutionizing our understanding of all life on Earth.',works:['On the Origin of Species','Natural Selection','Theory of Evolution','The Descent of Man']},
  {name:'Nikola Tesla',dates:'1856 – 1943',field:'Electrical Engineering',initials:'NT',desc:'Invented alternating current (AC) electrical system, the Tesla coil, and made foundational contributions to wireless technology.',works:['AC Electrical System','Tesla Coil','Induction Motor','Radio Technology','Rotating Magnetic Field']},
  {name:'Galileo Galilei',dates:'1564 – 1642',field:'Physics & Astronomy',initials:'GG',desc:'Father of observational astronomy. Confirmed heliocentrism, improved the telescope, and pioneered the scientific method.',works:['Heliocentric Evidence','Telescope Improvements','Laws of Falling Bodies',"Jupiter's Moons",'Dialogue on Two New Sciences']},
  {name:'James Clerk Maxwell',dates:'1831 – 1879',field:'Physics',initials:'JM',desc:"Unified electricity, magnetism, and light into Maxwell's equations — one of physics' greatest achievements.",works:["Maxwell's Equations",'Electromagnetic Theory','Color Photography','Kinetic Theory of Gases']},
  {name:'Dmitri Mendeleev',dates:'1834 – 1907',field:'Chemistry',initials:'DM',desc:'Created the Periodic Table, predicting the existence and properties of elements not yet discovered.',works:['Periodic Table of Elements','Periodic Law','Principles of Chemistry']},
  {name:'Alan Turing',dates:'1912 – 1954',field:'Computer Science & AI',initials:'AT',desc:'Father of computer science and AI. Created the Turing machine concept, broke Enigma, and defined computational theory.',works:['Turing Machine','Turing Test','Breaking Enigma','Computation Theory','Artificial Intelligence']},
  {name:'Richard Feynman',dates:'1918 – 1988',field:'Theoretical Physics',initials:'RF',desc:'Nobel laureate who revolutionized quantum electrodynamics (QED) and made physics accessible to everyone.',works:['Quantum Electrodynamics','Feynman Diagrams','Path Integral','Nanotechnology Vision','The Feynman Lectures']},
  {name:'Niels Bohr',dates:'1885 – 1962',field:'Quantum Physics',initials:'NB',desc:'Developed the Bohr model of the atom and the Copenhagen interpretation of quantum mechanics. Nobel Prize 1922.',works:['Bohr Model of Atom','Copenhagen Interpretation','Complementarity Principle','Quantum Theory']},
  {name:'Stephen Hawking',dates:'1942 – 2018',field:'Cosmology & Physics',initials:'SH',desc:'Pioneered research on black holes, Hawking radiation, and the Big Bang singularity theorems.',works:['Hawking Radiation','A Brief History of Time','Black Hole Theorems','Singularity Theorems','The Grand Design']},
  {name:'Max Planck',dates:'1858 – 1947',field:'Quantum Physics',initials:'MP',desc:'Originated quantum theory by discovering that energy is emitted in discrete quanta. Nobel Prize 1918.',works:["Planck's Constant",'Quantum Theory','Blackbody Radiation',"Planck's Law"]},
  {name:'Werner Heisenberg',dates:'1901 – 1976',field:'Quantum Mechanics',initials:'WH',desc:'Formulated the uncertainty principle and developed matrix mechanics. Nobel Prize 1932.',works:['Uncertainty Principle','Matrix Mechanics','Quantum Mechanics','Nuclear Force Theory']},
  {name:'Carl Friedrich Gauss',dates:'1777 – 1855',field:'Mathematics & Physics',initials:'CG',desc:'Prince of Mathematics. Made revolutionary contributions to algebra, statistics, number theory, and electromagnetism.',works:['Gaussian Distribution','Non-Euclidean Geometry','Number Theory',"Gauss's Law",'Disquisitiones Arithmeticae']},
  {name:'Erwin Schrödinger',dates:'1887 – 1961',field:'Quantum Physics',initials:'ES',desc:"Developed wave mechanics and the Schrödinger equation. Known for Schrödinger's cat thought experiment.",works:["Schrödinger Equation",'Wave Mechanics',"Schrödinger's Cat",'What is Life?']},
  {name:'Paul Dirac',dates:'1902 – 1984',field:'Theoretical Physics',initials:'PD',desc:'Predicted antimatter and created the Dirac equation reconciling quantum mechanics with special relativity.',works:['Dirac Equation','Antimatter Prediction','Quantum Field Theory','Dirac Delta Function']}
];

// ============================================
// --- VISION: AI MODAL ---
// ============================================
let aiInitialized = false;
function renderAIModal() {
  if (aiInitialized) return;
  aiInitialized = true;
  const nav = document.getElementById('aiCatsNav');
  const emojis = {Image:'📷',Video:'🎬',Coding:'💻',Writing:'✍️',Music:'🎵',Design:'🎨',Research:'🔬',Chat:'💬',Data:'📊',Audio:'🔊'};
  Object.keys(aiData).forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className = 'ai-cat-btn' + (i === 0 ? ' active' : '');
    btn.innerHTML = `${emojis[cat] || '🤖'} ${cat}`;
    btn.onclick = () => {
      document.querySelectorAll('.ai-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAITools(cat);
    };
    nav.appendChild(btn);
  });
  renderAITools(Object.keys(aiData)[0]);
}

function renderAITools(cat) {
  const grid = document.getElementById('aiToolsGrid');
  grid.innerHTML = '';
  (aiData[cat] || []).forEach(tool => {
    const a = document.createElement('a');
    a.className = 'ai-tool-card';
    a.href = tool.url; a.target = '_blank';
    a.innerHTML = `<div class="ai-tool-emoji">${tool.emoji}</div><div class="ai-tool-name">${tool.name}</div><div class="ai-tool-desc">${tool.desc}</div><span class="ai-tool-badge badge-${tool.badge}">${tool.badge.charAt(0).toUpperCase() + tool.badge.slice(1)}</span>`;
    grid.appendChild(a);
  });
}

// ============================================
// --- VISION: PERIODIC TABLE ---
// ============================================
let ptInitialized = false;
function renderPeriodicTable() {
  if (ptInitialized) return;
  ptInitialized = true;
  const legend = document.getElementById('ptLegend');
  Object.entries(catNames).forEach(([cat, name]) => {
    const item = document.createElement('div');
    item.className = 'pt-legend-item';
    item.innerHTML = `<div class="pt-legend-dot" style="background:${catColors[cat]};opacity:0.8;"></div><span>${name}</span>`;
    legend.appendChild(item);
  });
  const container = document.getElementById('ptFull');
  const lp = document.createElement('div'); lp.className = 'pt-placeholder'; lp.style.cssText = 'grid-column:3;grid-row:6;'; lp.textContent = '57-71'; container.appendChild(lp);
  const ap = document.createElement('div'); ap.className = 'pt-placeholder'; ap.style.cssText = 'grid-column:3;grid-row:7;'; ap.textContent = '89-103'; container.appendChild(ap);
  const gap = document.createElement('div'); gap.className = 'pt-gap'; gap.style.cssText = 'grid-column:1/-1;grid-row:8;'; container.appendChild(gap);
  const ll = document.createElement('div'); ll.className = 'pt-fblock-label'; ll.style.cssText = `grid-column:1/3;grid-row:9;color:${catColors['lanthanide']};`; ll.textContent = 'Lanthanides'; container.appendChild(ll);
  const al = document.createElement('div'); al.className = 'pt-fblock-label'; al.style.cssText = `grid-column:1/3;grid-row:10;color:${catColors['actinide']};`; al.textContent = 'Actinides'; container.appendChild(al);
  const tooltip = document.getElementById('ptTooltip');
  elementsData.forEach(el => {
    const cell = document.createElement('div');
    cell.className = `pt-element cat-${el.cat}`;
    cell.style.cssText = `grid-column:${el.c};grid-row:${el.r};`;
    cell.innerHTML = `<span class="pt-num">${el.n}</span><span class="pt-sym">${el.sym}</span><span class="pt-name">${el.name}</span>`;
    cell.addEventListener('mouseenter', (e) => {
      document.getElementById('ttSym').textContent = el.sym;
      document.getElementById('ttSym').style.color = catColors[el.cat];
      document.getElementById('ttName').textContent = el.name;
      document.getElementById('ttMeta').textContent = `Z=${el.n} · ${catNames[el.cat]} · ${el.mass} u`;
      document.getElementById('ttDesc').textContent = el.desc;
      tooltip.classList.add('active');
      positionTooltip(e);
    });
    cell.addEventListener('mousemove', positionTooltip);
    cell.addEventListener('mouseleave', () => tooltip.classList.remove('active'));
    container.appendChild(cell);
  });
}

function positionTooltip(e) {
  const t = document.getElementById('ptTooltip');
  t.style.left = Math.min(e.clientX + 18, window.innerWidth - 320) + 'px';
  t.style.top  = Math.min(e.clientY - 10, window.innerHeight - 220) + 'px';
}

// Mini preview
function renderPtMini() {
  const c = document.getElementById('ptMiniPreview');
  if (!c) return;
  const g = document.createElement('div');
  g.className = 'pt-mini';
  for (let row = 1; row <= 7; row++) {
    for (let col = 1; col <= 18; col++) {
      const el = elementsData.find(e => e.c === col && e.r === row);
      const cell = document.createElement('div');
      cell.className = 'pt-mini-cell';
      cell.style.cssText = `grid-column:${col};grid-row:${row};`;
      if (el) { cell.style.background = catColors[el.cat]; cell.style.opacity = '0.75'; }
      g.appendChild(cell);
    }
  }
  for (let col = 1; col <= 18; col++) {
    const el = elementsData.find(e => e.c === col && e.r === 9);
    const cell = document.createElement('div');
    cell.className = 'pt-mini-cell';
    cell.style.cssText = `grid-column:${col};grid-row:9;`;
    if (el) { cell.style.background = catColors[el.cat]; cell.style.opacity = '0.75'; }
    g.appendChild(cell);
  }
  c.appendChild(g);
}

// ============================================
// --- VISION: SCIENTISTS ---
// ============================================
let sciInitialized = false;
function renderScientists() {
  if (sciInitialized) return;
  sciInitialized = true;
  const c = document.getElementById('sciGrid');
  scientistsData.forEach(s => {
    const card = document.createElement('div');
    card.className = 'sci-card';
    card.innerHTML = `
      <div class="sci-avatar">${s.initials}</div>
      <div class="sci-name">${s.name}</div>
      <div class="sci-dates">${s.dates}</div>
      <div class="sci-field">${s.field}</div>
      <div class="sci-desc">${s.desc}</div>
      <div class="sci-works">${s.works.map(w => `<span class="sci-work-tag">${w}</span>`).join('')}</div>
    `;
    c.appendChild(card);
  });
}

function renderSciPreview() {
  const c = document.getElementById('sciPreviewList');
  if (!c) return;
  [{name:'Isaac Newton',dates:'1643–1727',field:'Physics',initials:'IN'},
   {name:'Albert Einstein',dates:'1879–1955',field:'Theoretical Physics',initials:'AE'},
   {name:'Marie Curie',dates:'1867–1934',field:'Chemistry',initials:'MC'},
   {name:'Charles Darwin',dates:'1809–1882',field:'Biology',initials:'CD'},
   {name:'Alan Turing',dates:'1912–1954',field:'Computer Science',initials:'AT'}
  ].forEach(s => {
    const div = document.createElement('div');
    div.className = 'sci-prev-item';
    div.innerHTML = `<div class="sci-prev-avatar">${s.initials}</div><div><div class="sci-prev-name">${s.name}</div><div class="sci-prev-dates">${s.dates} · ${s.field}</div></div>`;
    c.appendChild(div);
  });
}

// ============================================
// --- VISION: MODAL CONTROLS ---
// ============================================
window.openVisionModal = function (type) {
  if (type === 'ai')         { document.getElementById('visionModalAI').classList.add('active');         renderAIModal(); }
  else if (type === 'periodic')   { document.getElementById('visionModalPeriodic').classList.add('active');   renderPeriodicTable(); }
  else if (type === 'scientists') { document.getElementById('visionModalScientists').classList.add('active'); renderScientists(); }
  document.body.style.overflow = 'hidden';
};

window.closeVisionModal = function (type) {
  document.getElementById('visionModal' + type).classList.remove('active');
  document.body.style.overflow = '';
};

['visionModalAI', 'visionModalPeriodic', 'visionModalScientists'].forEach(id => {
  document.getElementById(id).addEventListener('click', function (e) {
    if (e.target === this) closeVisionModal(id.replace('visionModal', ''));
  });
});

// ============================================
// --- INIT ---
// ============================================
window.addEventListener('load', () => {
  setTimeout(triggerLogoAnimation, 500);
  setTimeout(() => { renderPtMini(); renderSciPreview(); }, 300);
  revealOnScroll();
});
