/* ===== Particle Canvas ===== */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let mouse = { x: null, y: null, radius: 120 };

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}

function createParticles() {
  const count = Math.floor((canvas.width * canvas.height) / 12000);
  particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.5 + 0.2,
    });
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, i) => {
    // Move
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    // Draw
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
    ctx.fill();
  });

  // Draw connections
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 100)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  // Mouse interaction
  if (mouse.x !== null && mouse.y !== null) {
    particles.forEach(p => {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        p.x += dx * force * 0.03;
        p.y += dy * force * 0.03;
      }
    });
  }

  requestAnimationFrame(drawParticles);
}

window.addEventListener('resize', () => {
  resizeCanvas();
  createParticles();
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

// Touch
canvas.addEventListener('touchmove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.touches[0].clientX - rect.left;
  mouse.y = e.touches[0].clientY - rect.top;
}, { passive: true });

canvas.addEventListener('touchend', () => {
  mouse.x = null;
  mouse.y = null;
});

resizeCanvas();
createParticles();
drawParticles();

/* ===== Custom Cursor ===== */
const cursor = document.querySelector('.custom-cursor');
document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

const hoverTargets = document.querySelectorAll('a, button, input, textarea, .tilt-card, .stat-card, .skill-tag, .contact-item');
hoverTargets.forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

/* ===== Navbar Scroll Effect ===== */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

/* ===== Mobile Nav Toggle ===== */
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('active');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('active');
  });
});

/* ===== Scroll Reveal ===== */
const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll('.section-title, .timeline-item, .stat-card, .project-card, .skill-category, .edu-card, .contact-item, .about-terminal').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

/* ===== Counter Animation ===== */
function animateCounters() {
  document.querySelectorAll('.stat-card[data-target]').forEach(card => {
    const target = parseInt(card.getAttribute('data-target'));
    const numberEl = card.querySelector('.stat-number');
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      if (target >= 1000) {
        numberEl.textContent = (current / 1000).toFixed(1) + 'K+';
      } else {
        numberEl.textContent = current + (target > 20 ? '+' : '');
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        numberEl.textContent = target >= 1000
          ? (target / 1000).toFixed(1) + 'K+'
          : target + (target > 20 ? '+' : '');
      }
    }

    requestAnimationFrame(update);
  });
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      counterObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.about-stats');
if (statsSection) counterObserver.observe(statsSection);

/* ===== Skill Bar Animation ===== */
function animateSkillBars() {
  document.querySelectorAll('.skill-bar-fill[data-width]').forEach(bar => {
    const width = bar.getAttribute('data-width');
    bar.style.width = width + '%';
  });
}

const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateSkillBars();
      skillObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const skillsGrid = document.querySelector('.skills-grid');
if (skillsGrid) skillObserver.observe(skillsGrid);

/* ===== 3D Tilt Effect ===== */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / centerY * -8;
    const rotateY = (x - centerX) / centerX * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
  });

  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease';
  });
});

/* ===== Glitch Effect Trigger ===== */
const glitchEl = document.querySelector('.glitch');
if (glitchEl) {
  setInterval(() => {
    glitchEl.style.animation = 'none';
    glitchEl.offsetHeight; // reflow
    glitchEl.style.animation = '';
  }, 5000);
}

/* ===== Typing Effect for Title ===== */
(function typeHeroTitle() {
  const titleEl = document.querySelector('.hero-title');
  if (!titleEl) return;
  const fullText = titleEl.textContent;
  titleEl.textContent = '';
  let i = 0;

  function type() {
    if (i < fullText.length) {
      titleEl.textContent += fullText.charAt(i);
      i++;
      setTimeout(type, 80 + Math.random() * 40);
    }
  }

  const titleObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      setTimeout(type, 500);
      titleObserver.disconnect();
    }
  }, { threshold: 0.5 });

  titleObserver.observe(titleEl);
})();

/* ===== Terminal Animation ===== */
(function animateTerminal() {
  const terminalBody = document.querySelector('.terminal-body');
  if (!terminalBody) return;

  const allLines = terminalBody.querySelectorAll('.terminal-line');
  allLines.forEach(line => line.style.display = 'none');

  const terminalObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      let delay = 400;
      allLines.forEach((line, idx) => {
        setTimeout(() => {
          line.style.display = 'block';
          line.style.animation = 'fadeInTerminal 0.3s ease forwards';
        }, delay);
        delay += 600;
      });
      terminalObserver.disconnect();
    }
  }, { threshold: 0.4 });

  terminalObserver.observe(terminalBody);
})();

// Terminal line fade-in style
const terminalStyle = document.createElement('style');
terminalStyle.textContent = `
  @keyframes fadeInTerminal {
    from { opacity: 0; transform: translateX(-10px); }
    to { opacity: 1; transform: translateX(0); }
  }
`;
document.head.appendChild(terminalStyle);

/* ===== Contact Form Handler ===== */
function handleSubmit(event) {
  event.preventDefault();
  const btn = event.target.querySelector('.btn-submit');
  const btnText = btn.querySelector('.btn-text');
  const originalText = btnText.textContent;

  btnText.textContent = '发送中...';
  btn.disabled = true;

  setTimeout(() => {
    btnText.textContent = '消息已送达 ✓';
    btn.style.background = '#22c55e';
    btn.style.borderColor = '#22c55e';
    event.target.reset();

    setTimeout(() => {
      btnText.textContent = originalText;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.disabled = false;
    }, 3000);
  }, 1000);

  return false;
}

/* ===== Parallax on Scroll ===== */
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    heroVisual.style.transform = `translateY(${scrolled * 0.15}px)`;
  }
});

/* ===== Active Nav Link on Scroll ===== */
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.pageYOffset >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === '#' + current) {
      link.style.color = 'var(--primary)';
    }
  });
});

console.log('%c🚀 Ready. %cBuilt with vanilla JS — no frameworks, no bloat.',
  'font-size: 1.2em; font-weight: bold; color: #6366f1;',
  'color: #94a3b8;');
console.log('%c   Code is poetry. Make it beautiful.', 'color: #64748b; font-style: italic;');
