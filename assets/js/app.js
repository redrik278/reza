(() => {
  const drawer = document.querySelector('[data-drawer]');
  const openBtn = document.querySelector('[data-drawer-open]');
  const closeBtn = document.querySelector('[data-drawer-close]');
  const dropdown = document.querySelector('.dropdown');
  const dropdownToggle = document.querySelector('[data-dropdown-toggle]');

  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-links a, .mobile-links a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href && href === path) a.classList.add('active');
    if (path === '' && href === 'index.html') a.classList.add('active');
  });

  function openDrawer(){
    if (!drawer) return;
    drawer.style.display = 'block';
  }
  function closeDrawer(){
    if (!drawer) return;
    drawer.style.display = 'none';
  }

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });

  // Dropdown (desktop)
  dropdownToggle?.addEventListener('click', (e) => {
    e.preventDefault();
    dropdown?.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!dropdown) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (!dropdown.contains(t)) dropdown.classList.remove('open');
  });
})();
