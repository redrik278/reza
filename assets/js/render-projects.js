(() => {
  const root = document.getElementById('projects-root');
  if (!root || !window.PROJECTS) return;

  const searchInput = document.querySelector('[data-project-search]');
  const chipsWrap = document.querySelector('[data-project-chips]');

  const esc = (s='') => String(s).replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));

  const data = window.PROJECTS || [];
  const allTags = Array.from(new Set(data.flatMap(p => p.tags || []))).sort();

  const groups = ['All', ...allTags];
  let active = 'All';

  const scholarSearch = (q) => `https://scholar.google.com/scholar?hl=en&q=${encodeURIComponent(q)}`;

  const makeChip = (label) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = label;
    b.type = 'button';
    b.addEventListener('click', () => {
      active = label;
      [...chipsWrap.querySelectorAll('.chip')].forEach(c => c.classList.remove('active'));
      b.classList.add('active');
      render();
    });
    return b;
  };

  if (chipsWrap) {
    chipsWrap.innerHTML = '';
    groups.forEach((g, idx) => {
      const chip = makeChip(g);
      if (idx === 0) chip.classList.add('active');
      chipsWrap.appendChild(chip);
    });
  }

  const cardHTML = (p) => {
    const tags = (p.tags || []).map(t => `<span class="badge">${esc(t)}</span>`).join('');
    const bullets = (p.bullets || []).map(b => `<li>${esc(b)}</li>`).join('');
    return `
      <article class="card pad">
        <div style="display:flex;justify-content:space-between;gap:14px;align-items:flex-start;">
          <div>
            <h3 class="item-title">${esc(p.title || '')}</h3>
            <p class="small">${esc(p.meta || '')}</p>
          </div>
          <div class="pills">${tags}</div>
        </div>
        ${bullets ? `<div class="hr"></div><ul class="list">${bullets}</ul>` : ``}
        <div class="pub-actions">
          <a class="btn btn-ghost btn-sm" href="${esc(scholarSearch(p.title || ''))}" target="_blank" rel="noreferrer">Scholar</a>
        </div>
      </article>
    `;
  };

  const render = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();

    const list = data.filter(p => {
      const matchesTag = (active === 'All') || (p.tags || []).includes(active);
      if (!matchesTag) return false;
      if (!q) return true;
      const blob = `${p.title||''} ${p.meta||''} ${(p.tags||[]).join(' ')} ${(p.bullets||[]).join(' ')}`.toLowerCase();
      return blob.includes(q);
    });

    root.innerHTML = `
      <div class="cards">
        ${list.map(cardHTML).join('') || `<div class="card pad"><p class="muted">No projects found.</p></div>`}
      </div>
    `;
  };

  searchInput?.addEventListener('input', render);
  render();
})();
