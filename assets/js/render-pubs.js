(() => {
  const root = document.getElementById('pubs-root');
  if (!root || !window.PUBLICATIONS) return;

  const SCHOLAR_PROFILE = 'https://scholar.google.com/citations?user=_GI3BXMAAAAJ&hl=en';

  const searchInput = document.querySelector('[data-pub-search]');
  const chipsWrap = document.querySelector('[data-pub-chips]');

  const esc = (s='') => String(s).replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));

  const pubsObj = window.PUBLICATIONS || {};
  const journals = pubsObj.journals || [];
  const underReview = pubsObj.underReview || pubsObj.under_review || [];
  const conferences = pubsObj.conferences || [];
  const confUnderReview = pubsObj.confUnderReview || pubsObj.conference_under_review || [];

  const groups = [
    { key: 'all', label: 'All' },
    { key: 'journals', label: 'Journals' },
    { key: 'underReview', label: 'Under review / submitted' },
    { key: 'conferences', label: 'Conferences' },
    { key: 'confUnderReview', label: 'Conference under review' },
  ];
  let activeGroup = 'all';

  const scholarSearch = (title) =>
    `https://scholar.google.com/scholar?hl=en&q=${encodeURIComponent(title)}`;

  const withType = (arr, type) => (arr || []).map(p => ({ ...p, _type: type }));

  const byGroup = (key) => {
    if (key === 'journals') return withType(journals, 'Journal');
    if (key === 'underReview') return withType(underReview, 'Under review');
    if (key === 'conferences') return withType(conferences, 'Conference');
    if (key === 'confUnderReview') return withType(confUnderReview, 'Conf. under review');
    return [
      ...withType(journals, 'Journal'),
      ...withType(underReview, 'Under review'),
      ...withType(conferences, 'Conference'),
      ...withType(confUnderReview, 'Conf. under review'),
    ];
  };

  const makeChip = (label, key) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = label;
    b.type = 'button';
    b.addEventListener('click', () => {
      activeGroup = key;
      [...chipsWrap.querySelectorAll('.chip')].forEach(c => c.classList.remove('active'));
      b.classList.add('active');
      render();
    });
    return b;
  };

  if (chipsWrap) {
    chipsWrap.innerHTML = '';
    groups.forEach((g, idx) => {
      const chip = makeChip(g.label, g.key);
      if (idx === 0) chip.classList.add('active');
      chipsWrap.appendChild(chip);
    });
  }

  const itemHTML = (p) => {
    const title = esc(p.title || '');
    const venue = esc(p.venue || '');
    const badges = `
      <div class="pills">
        <span class="badge">${esc(p._type || '')}</span>
        ${p.notes ? `<span class="badge">${esc(p.notes)}</span>` : ''}
      </div>`;

    return `
      <article class="card pad">
        <div style="display:flex;justify-content:space-between;gap:14px;align-items:flex-start;">
          <div>
            <h3 class="item-title">${title}</h3>
            <p class="small">${venue}</p>
          </div>
          ${badges}
        </div>
        <div class="pub-actions">
          <a class="btn btn-ghost btn-sm" href="${esc(scholarSearch(p.title || ''))}" target="_blank" rel="noreferrer">Scholar</a>
          <a class="btn btn-ghost btn-sm" href="${SCHOLAR_PROFILE}" target="_blank" rel="noreferrer">Profile</a>
        </div>
      </article>
    `;
  };

  const render = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const list = byGroup(activeGroup).filter(p => {
      if (!q) return true;
      const blob = `${p.title||''} ${p.venue||''} ${p.notes||''}`.toLowerCase();
      return blob.includes(q);
    });
    root.innerHTML = `
      <div class="cards">
        ${list.map(itemHTML).join('') || `<div class="card pad"><p class="muted">No publications found.</p></div>`}
      </div>
    `;
  };

  searchInput?.addEventListener('input', render);
  render();
})();
