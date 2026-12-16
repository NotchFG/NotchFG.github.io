/* ============================================
   NOTCH Portfolio - Main JS
   ============================================ */
(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = menu ? menu.querySelectorAll('a[href^="#"]') : [];

  // Header scroll
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menú');
      });
    });
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const setActive = () => {
    let current = '';
    const offset = 120;
    sections.forEach(sec => {
      const top = sec.offsetTop - offset;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === '#' + current;
      link.classList.toggle('active', isActive);
    });
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // GitHub repos
  const reposGrid = document.getElementById('repos-grid');
  const repoCount = document.getElementById('repo-count');
  const USERNAME = 'NotchFG';

  const langColors = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c',
    Python: '#3572A5', Kotlin: '#A97BFF', Java: '#b07219', Dart: '#00B4AB',
    Shell: '#89e051', Vue: '#41b883', PHP: '#4F5D95'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-PE', { year: 'numeric', month: 'short' });
    } catch { return ''; }
  }

  async function loadRepos() {
    if (!reposGrid) return;
    try {
      const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`, {
        headers: { 'Accept': 'application/vnd.github.v3+json' }
      });
      if (!res.ok) throw new Error('GitHub API error');
      const repos = await res.json();
      const publicRepos = repos
        .filter(r => !r.fork && !r.archived)
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

      if (repoCount) repoCount.textContent = repos.filter(r => !r.fork).length;

      if (publicRepos.length === 0) {
        reposGrid.innerHTML = '<p class="repos-empty">No hay repositorios públicos por mostrar ahora mismo.</p>';
        return;
      }

      reposGrid.innerHTML = publicRepos.map(repo => {
        const name = escapeHtml(repo.name);
        const desc = escapeHtml(repo.description || 'Sin descripción');
        const lang = repo.language ? escapeHtml(repo.language) : '';
        const dotColor = langColors[repo.language] || '#722f37';
        const url = escapeHtml(repo.html_url);
        const stars = repo.stargazers_count || 0;
        const updated = formatDate(repo.updated_at);
        return `
          <article class="repo-card">
            <a class="repo-card-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Abrir repositorio ${name} en GitHub">
              <div class="repo-card-head">
                <h3>${name}</h3>
                ${lang ? `<span class="repo-lang"><span class="lang-dot" style="background:${dotColor}"></span>${lang}</span>` : ''}
              </div>
              <p>${desc}</p>
              <div class="repo-meta">
                ${stars > 0 ? `<span>★ ${stars}</span>` : `<span>GitHub</span>`}
                ${updated ? `<span>${updated}</span>` : ''}
                <span class="repo-open">Ver repo ↗</span>
              </div>
            </a>
          </article>
        `;      }).join('');
    } catch (err) {
      reposGrid.innerHTML = `
        <p class="repos-empty">
          No se pudieron cargar los repos ahora. 
          <a href="https://github.com/${USERNAME}?tab=repositories" target="_blank" rel="noopener noreferrer" style="color:var(--wine-bright);text-decoration:underline">Ver en GitHub</a>.
        </p>`;
      if (repoCount) repoCount.textContent = '—';
    }
  }

  loadRepos();

  // Reveal on scroll (subtle)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.project-card, .service-card, .repo-card, .about-panel-inner, .contact-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.05}s, transform 0.5s ease ${(i % 4) * 0.05}s, border-color 0.3s ease, box-shadow 0.3s ease, background 0.3s ease`;
    observer.observe(el);
  });
})();
