// ================================================================
// mtk-wc.js  —  MTK Web Components  (Bootstrap 5 Edition)
// 24 Custom Elements — each a real HTMLElement subclass.
// Requires Bootstrap 5.3 JS loaded on the page.
// https://github.com/NYCMEL/ui5
// ================================================================

(function () {
  'use strict';

  // ── publish bus ────────────────────────────────────────────────
  window.wc = window.wc || {
    log: (...a) => console.log('[mtk-wc]', ...a),
    publish: (t, d) => window.dispatchEvent(new CustomEvent('mtk:' + t, { detail: d, bubbles: true }))
  };
  function pub(t, d) { wc.log(t, d); wc.publish(t, d); }

  // ── utility: initialise Bootstrap components after render ───────
  function initBS(root) {
    root.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el =>
      new bootstrap.Tooltip(el));
    root.querySelectorAll('[data-bs-toggle="popover"]').forEach(el =>
      new bootstrap.Popover(el));
  }

  // ================================================================
  // 1. mtk-accordion
  // ================================================================
  class MtkAccordion extends HTMLElement {
    static get observedAttributes() { return ['items', 'flush', 'always-open']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const items = JSON.parse(this.getAttribute('items') || '[]');
      const flush = this.hasAttribute('flush');
      const alwaysOpen = this.hasAttribute('always-open');
      const id = this.id || ('acc-' + Math.random().toString(36).slice(2, 7));
      if (!this.id) this.id = id;

      this.innerHTML = `
        <div class="accordion${flush ? ' accordion-flush' : ''}" id="${id}">
          ${items.map((it, i) => `
            <div class="accordion-item">
              <h2 class="accordion-header">
                <button class="accordion-button${i === 0 ? '' : ' collapsed'}"
                  type="button" data-bs-toggle="collapse"
                  data-bs-target="#${id}-c${i}"
                  aria-expanded="${i === 0}"
                  ${alwaysOpen ? '' : `data-bs-parent="#${id}"`}>
                  ${it.title}
                </button>
              </h2>
              <div id="${id}-c${i}" class="accordion-collapse collapse${i === 0 ? ' show' : ''}">
                <div class="accordion-body">${it.body}</div>
              </div>
            </div>`).join('')}
        </div>`;

      this.querySelectorAll('.accordion-collapse').forEach(el => {
        el.addEventListener('show.bs.collapse', () =>
          pub('mtk-accordion', { action: 'open', id: el.id }));
        el.addEventListener('hide.bs.collapse', () =>
          pub('mtk-accordion', { action: 'close', id: el.id }));
      });
    }
  }

  // ================================================================
  // 2. mtk-alert
  // ================================================================
  class MtkAlert extends HTMLElement {
    static get observedAttributes() { return ['type', 'dismissible', 'icon', 'message']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const type        = this.getAttribute('type') || 'info';
      const message     = this.getAttribute('message') || this.textContent.trim() || 'Alert message';
      const dismissible = this.hasAttribute('dismissible');
      const icon        = this.getAttribute('icon') || { info:'ℹ️', success:'✅', warning:'⚠️', danger:'❌' }[type] || 'ℹ️';

      const map = { info:'alert-info', success:'alert-success', warning:'alert-warning', danger:'alert-danger' };
      const cls = map[type] || 'alert-info';

      this.innerHTML = `
        <div class="alert ${cls}${dismissible ? ' alert-dismissible' : ''} d-flex align-items-center gap-2 mb-0" role="alert">
          <span>${icon}</span>
          <div class="flex-grow-1">${message}</div>
          ${dismissible ? `<button type="button" class="btn-close" aria-label="Close"></button>` : ''}
        </div>`;

      if (dismissible) {
        this.querySelector('.btn-close').addEventListener('click', () => {
          const alert = this.querySelector('.alert');
          alert.classList.add('mtk-alert-dismissing');
          setTimeout(() => { this.innerHTML = ''; pub('mtk-alert', { action: 'dismiss', type }); }, 220);
        });
      }
    }

    // Public API
    show(message, type = 'info') {
      this.setAttribute('message', message);
      this.setAttribute('type', type);
    }
  }

  // ================================================================
  // 3. mtk-badge
  // ================================================================
  class MtkBadge extends HTMLElement {
    static get observedAttributes() { return ['label', 'variant', 'pill', 'count']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const label   = this.getAttribute('label') || this.textContent.trim() || 'Badge';
      const variant = this.getAttribute('variant') || 'primary';
      const pill    = this.hasAttribute('pill');
      const count   = this.getAttribute('count');

      this.innerHTML = `
        <span class="badge bg-${variant}${pill ? ' rounded-pill' : ''}">
          ${label}${count !== null ? ` <span class="badge bg-light text-dark ms-1">${count}</span>` : ''}
        </span>`;
    }
  }

  // ================================================================
  // 4. mtk-breadcrumb
  // ================================================================
  class MtkBreadcrumb extends HTMLElement {
    static get observedAttributes() { return ['items', 'divider']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const items   = JSON.parse(this.getAttribute('items') || '[]');
      const divider = this.getAttribute('divider') || '/';

      this.innerHTML = `
        <nav aria-label="breadcrumb" style="--bs-breadcrumb-divider: '${divider}'">
          <ol class="breadcrumb mb-0">
            ${items.map((it, i) => {
              const isLast = i === items.length - 1;
              return `<li class="breadcrumb-item${isLast ? ' active' : ''}" ${isLast ? 'aria-current="page"' : ''}>
                ${isLast ? it.label : `<a href="${it.href || '#'}">${it.label}</a>`}
              </li>`;
            }).join('')}
          </ol>
        </nav>`;

      this.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', e => {
          e.preventDefault();
          pub('mtk-breadcrumb', { action: 'navigate', label: a.textContent.trim(), href: a.href });
        });
      });
    }
  }

  // ================================================================
  // 5. mtk-button
  // ================================================================
  class MtkButton extends HTMLElement {
    static get observedAttributes() { return ['label', 'variant', 'size', 'disabled', 'outline', 'loading', 'icon']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const label    = this.getAttribute('label') || this.textContent.trim() || 'Button';
      const variant  = this.getAttribute('variant') || 'primary';
      const size     = this.getAttribute('size');
      const disabled = this.hasAttribute('disabled');
      const outline  = this.hasAttribute('outline');
      const loading  = this.hasAttribute('loading');
      const icon     = this.getAttribute('icon') || '';

      const cls = [
        'btn',
        outline ? `btn-outline-${variant}` : `btn-${variant}`,
        size ? `btn-${size}` : ''
      ].filter(Boolean).join(' ');

      const inner = loading
        ? `<span class="spinner-border spinner-border-sm me-1" role="status"></span> Loading…`
        : `${icon ? icon + ' ' : ''}${label}`;

      this.innerHTML = `<button class="${cls}" ${disabled || loading ? 'disabled' : ''}>${inner}</button>`;

      this.querySelector('button').addEventListener('click', (e) => {
        if (disabled || loading) return;
        const btn = e.currentTarget;
        btn.style.transform = 'scale(.97)';
        setTimeout(() => { btn.style.transform = ''; }, 100);
        pub('mtk-button', { action: 'click', label, variant });
        this.dispatchEvent(new CustomEvent('mtk-click', { bubbles: true, detail: { label, variant } }));
      });
    }

    // Public
    setLoading(state) {
      state ? this.setAttribute('loading', '') : this.removeAttribute('loading');
    }
  }

  // ================================================================
  // 6. mtk-button-group
  // ================================================================
  class MtkButtonGroup extends HTMLElement {
    static get observedAttributes() { return ['buttons', 'variant', 'size', 'vertical']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const buttons  = JSON.parse(this.getAttribute('buttons') || '[]');
      const variant  = this.getAttribute('variant') || 'outline-secondary';
      const size     = this.getAttribute('size');
      const vertical = this.hasAttribute('vertical');

      const groupCls = ['btn-group', vertical ? 'btn-group-vertical' : '', size ? `btn-group-${size}` : ''].filter(Boolean).join(' ');

      this.innerHTML = `
        <div class="${groupCls}" role="group">
          ${buttons.map((b, i) => `
            <button type="button" class="btn btn-${b.variant || variant}${b.active ? ' active' : ''}" data-idx="${i}">
              ${b.icon ? b.icon + ' ' : ''}${b.label}
            </button>`).join('')}
        </div>`;

      this.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', function () {
          pub('mtk-button-group', { action: 'click', index: +this.dataset.idx, label: this.textContent.trim() });
        });
      });
    }
  }

  // ================================================================
  // 7. mtk-card
  // ================================================================
  class MtkCard extends HTMLElement {
    static get observedAttributes() { return ['title', 'subtitle', 'body', 'footer', 'image', 'variant']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const title    = this.getAttribute('title') || '';
      const subtitle = this.getAttribute('subtitle') || '';
      const body     = this.getAttribute('body') || this.querySelector('[slot="body"]')?.innerHTML || 'Card content here.';
      const footer   = this.getAttribute('footer') || '';
      const image    = this.getAttribute('image') || '';
      const variant  = this.getAttribute('variant') || '';

      this.innerHTML = `
        <div class="card${variant ? ' text-bg-' + variant : ''}">
          ${image ? `<img src="${image}" class="card-img-top" alt="" style="height:160px;object-fit:cover" />` : ''}
          <div class="card-body">
            ${title    ? `<h5 class="card-title">${title}</h5>` : ''}
            ${subtitle ? `<h6 class="card-subtitle mb-2 text-muted">${subtitle}</h6>` : ''}
            <div class="card-text">${body}</div>
          </div>
          ${footer ? `<div class="card-footer text-muted small">${footer}</div>` : ''}
        </div>`;
    }
  }

  // ================================================================
  // 8. mtk-carousel
  // ================================================================
  class MtkCarousel extends HTMLElement {
    static get observedAttributes() { return ['slides', 'interval', 'controls', 'indicators']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const slides     = JSON.parse(this.getAttribute('slides') || '[]');
      const interval   = this.getAttribute('interval') || '4000';
      const controls   = !this.hasAttribute('no-controls');
      const indicators = !this.hasAttribute('no-indicators');
      const id         = this.id || ('car-' + Math.random().toString(36).slice(2, 7));
      if (!this.id) this.id = id;

      this.innerHTML = `
        <div id="${id}" class="carousel slide" data-bs-ride="carousel" data-bs-interval="${interval}">
          ${indicators ? `
          <div class="carousel-indicators">
            ${slides.map((_, i) => `
              <button type="button" data-bs-target="#${id}" data-bs-slide-to="${i}"
                ${i === 0 ? 'class="active" aria-current="true"' : ''}></button>`).join('')}
          </div>` : ''}
          <div class="carousel-inner">
            ${slides.map((s, i) => `
              <div class="carousel-item${i === 0 ? ' active' : ''}">
                <div class="d-flex align-items-center justify-content-center flex-column text-center py-5"
                  style="min-height:220px;background:${s.bg || 'linear-gradient(135deg,#e8f4ff,#d3e8fd)'}">
                  ${s.emoji ? `<div style="font-size:48px">${s.emoji}</div>` : ''}
                  <h4 class="mt-3 fw-bold">${s.title}</h4>
                  ${s.text ? `<p class="text-muted mb-0">${s.text}</p>` : ''}
                </div>
              </div>`).join('')}
          </div>
          ${controls ? `
          <button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev">
            <span class="carousel-control-prev-icon"></span>
          </button>
          <button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next">
            <span class="carousel-control-next-icon"></span>
          </button>` : ''}
        </div>`;

      const carEl = this.querySelector('.carousel');
      carEl.addEventListener('slide.bs.carousel', e =>
        pub('mtk-carousel', { action: 'slide', from: e.from, to: e.to, direction: e.direction }));

      new bootstrap.Carousel(carEl);
    }
  }

  // ================================================================
  // 9. mtk-close-button
  // ================================================================
  class MtkCloseButton extends HTMLElement {
    static get observedAttributes() { return ['label', 'white', 'disabled']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const label    = this.getAttribute('label') || '';
      const white    = this.hasAttribute('white');
      const disabled = this.hasAttribute('disabled');

      this.innerHTML = `
        ${label ? `<span class="me-2 small text-muted">${label}</span>` : ''}
        <button type="button" class="btn-close${white ? ' btn-close-white' : ''}"
          ${disabled ? 'disabled aria-disabled="true"' : ''}
          aria-label="Close"></button>`;

      this.querySelector('.btn-close')?.addEventListener('click', () =>
        pub('mtk-close-button', { action: 'close', label }));
    }
  }

  // ================================================================
  // 10. mtk-collapse
  // ================================================================
  class MtkCollapse extends HTMLElement {
    static get observedAttributes() { return ['label', 'open', 'horizontal']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const label      = this.getAttribute('label') || 'Toggle';
      const open       = this.hasAttribute('open');
      const horizontal = this.hasAttribute('horizontal');
      const id         = this.id || ('col-' + Math.random().toString(36).slice(2, 7));
      if (!this.id) this.id = id;
      const content    = this.getAttribute('content') || this.querySelector('[slot="content"]')?.innerHTML || '<p class="p-3 mb-0">Collapsed content goes here.</p>';

      this.innerHTML = `
        <div>
          <button class="btn btn-outline-primary collapse-trigger" type="button"
            data-bs-toggle="collapse" data-bs-target="#${id}-body"
            aria-expanded="${open}" aria-controls="${id}-body">
            ${label}
          </button>
          <div id="${id}-body" class="collapse${open ? ' show' : ''}${horizontal ? ' collapse-horizontal' : ''} mt-2">
            <div class="card card-body">${content}</div>
          </div>
        </div>`;

      const colEl = this.querySelector('.collapse');
      colEl.addEventListener('show.bs.collapse',  () => pub('mtk-collapse', { action: 'open',  label }));
      colEl.addEventListener('hide.bs.collapse',  () => pub('mtk-collapse', { action: 'close', label }));
    }

    toggle() { bootstrap.Collapse.getOrCreateInstance(this.querySelector('.collapse')).toggle(); }
  }

  // ================================================================
  // 11. mtk-dropdown
  // ================================================================
  class MtkDropdown extends HTMLElement {
    static get observedAttributes() { return ['label', 'variant', 'items', 'direction', 'split']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const label     = this.getAttribute('label') || 'Dropdown';
      const variant   = this.getAttribute('variant') || 'secondary';
      const items     = JSON.parse(this.getAttribute('items') || '[]');
      const direction = this.getAttribute('direction') || '';
      const split     = this.hasAttribute('split');
      const id        = 'dd-' + Math.random().toString(36).slice(2, 7);

      const dirClass = direction ? `drop${direction}` : 'dropdown';

      this.innerHTML = `
        <div class="${dirClass}${split ? ' btn-group' : ''}">
          ${split ? `
            <button type="button" class="btn btn-${variant}">${label}</button>
            <button type="button" class="btn btn-${variant} dropdown-toggle dropdown-toggle-split"
              data-bs-toggle="dropdown" aria-expanded="false">
              <span class="visually-hidden">Toggle</span>
            </button>
          ` : `
            <button type="button" class="btn btn-${variant} dropdown-toggle"
              id="${id}" data-bs-toggle="dropdown" aria-expanded="false">
              ${label}
            </button>
          `}
          <ul class="dropdown-menu">
            ${items.map(it => {
              if (it === '-') return '<li><hr class="dropdown-divider" /></li>';
              if (it.header) return `<li><h6 class="dropdown-header">${it.header}</h6></li>`;
              return `<li><a class="dropdown-item${it.disabled ? ' disabled' : ''}" href="#">
                ${it.icon ? it.icon + ' ' : ''}${it.label}
              </a></li>`;
            }).join('')}
          </ul>
        </div>`;

      this.querySelectorAll('.dropdown-item:not(.disabled)').forEach(a => {
        a.addEventListener('click', e => {
          e.preventDefault();
          pub('mtk-dropdown', { action: 'select', label: a.textContent.trim() });
          this.dispatchEvent(new CustomEvent('mtk-select', { bubbles: true, detail: { label: a.textContent.trim() } }));
        });
      });
    }
  }

  // ================================================================
  // 12. mtk-list-group
  // ================================================================
  class MtkListGroup extends HTMLElement {
    static get observedAttributes() { return ['items', 'flush', 'numbered', 'horizontal']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const items      = JSON.parse(this.getAttribute('items') || '[]');
      const flush      = this.hasAttribute('flush');
      const numbered   = this.hasAttribute('numbered');
      const horizontal = this.getAttribute('horizontal') || '';

      const listCls = [
        'list-group',
        flush      ? 'list-group-flush'      : '',
        numbered   ? 'list-group-numbered'   : '',
        horizontal ? `list-group-horizontal-${horizontal}` : ''
      ].filter(Boolean).join(' ');

      this.innerHTML = `
        <${numbered ? 'ol' : 'ul'} class="${listCls}">
          ${items.map((it, i) => `
            <li class="list-group-item${it.action ? ' list-group-item-action' : ''}
              ${it.active ? ' active' : ''}
              ${it.disabled ? ' disabled' : ''}
              ${it.variant ? ' list-group-item-' + it.variant : ''}"
              data-idx="${i}" ${it.disabled ? 'aria-disabled="true"' : ''}>
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  ${it.icon ? `<span class="me-2">${it.icon}</span>` : ''}
                  ${it.label}
                  ${it.sub ? `<div class="text-muted small mt-1">${it.sub}</div>` : ''}
                </div>
                ${it.badge ? `<span class="badge bg-primary rounded-pill">${it.badge}</span>` : ''}
              </div>
            </li>`).join('')}
        </${numbered ? 'ol' : 'ul'}>`;

      this.querySelectorAll('.list-group-item:not(.disabled)').forEach(li => {
        li.style.cursor = 'pointer';
        li.addEventListener('click', function () {
          this.closest('ul,ol').querySelectorAll('.list-group-item').forEach(i => i.classList.remove('active'));
          this.classList.add('active');
          pub('mtk-list-group', { action: 'select', index: +this.dataset.idx });
        });
      });
    }
  }

  // ================================================================
  // 13. mtk-modal
  // ================================================================
  class MtkModal extends HTMLElement {
    static get observedAttributes() { return ['title', 'body', 'size', 'scrollable', 'centered', 'fullscreen']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const title      = this.getAttribute('title') || 'Dialog';
      const body       = this.getAttribute('body') || 'Modal content goes here.';
      const size       = this.getAttribute('size') || '';
      const scrollable = this.hasAttribute('scrollable');
      const centered   = this.hasAttribute('centered');
      const fullscreen = this.getAttribute('fullscreen') || '';
      const triggerId  = 'modal-trigger-' + Math.random().toString(36).slice(2, 7);
      const modalId    = 'modal-' + Math.random().toString(36).slice(2, 7);

      const dialogCls = [
        'modal-dialog',
        size       ? `modal-${size}` : '',
        scrollable ? 'modal-dialog-scrollable' : '',
        centered   ? 'modal-dialog-centered' : '',
        fullscreen ? `modal-fullscreen${fullscreen !== 'true' ? '-' + fullscreen : ''}` : ''
      ].filter(Boolean).join(' ');

      this.innerHTML = `
        <button type="button" class="btn btn-primary" id="${triggerId}"
          data-bs-toggle="modal" data-bs-target="#${modalId}">
          ${this.getAttribute('trigger-label') || 'Open ' + title}
        </button>

        <div class="modal fade" id="${modalId}" tabindex="-1" aria-labelledby="${modalId}-title" aria-hidden="true">
          <div class="${dialogCls}">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title" id="${modalId}-title">${title}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body">${body}</div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                <button type="button" class="btn btn-primary" id="${modalId}-save">Save changes</button>
              </div>
            </div>
          </div>
        </div>`;

      const modalEl = this.querySelector('.modal');
      modalEl.addEventListener('show.bs.modal',  () => pub('mtk-modal', { action: 'open',  title }));
      modalEl.addEventListener('hide.bs.modal',  () => pub('mtk-modal', { action: 'close', title }));
      this.querySelector(`#${modalId}-save`).addEventListener('click', () => {
        bootstrap.Modal.getInstance(modalEl)?.hide();
        pub('mtk-modal', { action: 'save', title });
        this.dispatchEvent(new CustomEvent('mtk-save', { bubbles: true }));
      });
    }

    open()  { bootstrap.Modal.getOrCreateInstance(this.querySelector('.modal')).show(); }
    close() { bootstrap.Modal.getInstance(this.querySelector('.modal'))?.hide(); }
  }

  // ================================================================
  // 14. mtk-navbar
  // ================================================================
  class MtkNavbar extends HTMLElement {
    static get observedAttributes() { return ['brand', 'variant', 'expand', 'links']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const brand   = this.getAttribute('brand') || '🌐 Brand';
      const variant = this.getAttribute('variant') || 'primary';
      const expand  = this.getAttribute('expand') || 'lg';
      const links   = JSON.parse(this.getAttribute('links') || '[]');
      const id      = 'nav-' + Math.random().toString(36).slice(2, 7);

      const isDark = ['primary','dark','secondary','danger','success'].includes(variant);

      this.innerHTML = `
        <nav class="navbar navbar-expand-${expand} navbar-${isDark ? 'dark' : 'light'} bg-${variant}">
          <div class="container-fluid">
            <a class="navbar-brand" href="#">${brand}</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
              data-bs-target="#${id}" aria-controls="${id}" aria-expanded="false">
              <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="${id}">
              <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                ${links.map((l, i) => `
                  <li class="nav-item">
                    <a class="nav-link${i === 0 ? ' active' : ''}${l.disabled ? ' disabled' : ''}"
                      href="${l.href || '#'}">${l.icon ? l.icon + ' ' : ''}${l.label}</a>
                  </li>`).join('')}
              </ul>
              <div class="d-flex gap-2">
                <input class="form-control me-2" type="search" placeholder="Search…" style="max-width:200px" />
                <button class="btn btn-outline-${isDark ? 'light' : 'primary'}" type="submit">Search</button>
              </div>
            </div>
          </div>
        </nav>`;

      this.querySelectorAll('.nav-link').forEach(a => {
        a.addEventListener('click', e => {
          e.preventDefault();
          this.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
          a.classList.add('active');
          pub('mtk-navbar', { action: 'navigate', label: a.textContent.trim() });
        });
      });
    }
  }

  // ================================================================
  // 15. mtk-navs  (tabs + pills + underline)
  // ================================================================
  class MtkNavs extends HTMLElement {
    static get observedAttributes() { return ['type', 'tabs', 'fill', 'justified', 'vertical']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const type       = this.getAttribute('type') || 'tabs';
      const tabs       = JSON.parse(this.getAttribute('tabs') || '[]');
      const fill       = this.hasAttribute('fill');
      const justified  = this.hasAttribute('justified');
      const vertical   = this.hasAttribute('vertical');
      const id         = 'navs-' + Math.random().toString(36).slice(2, 7);

      const navCls = ['nav', `nav-${type}`, fill ? 'nav-fill' : '', justified ? 'nav-justified' : ''].filter(Boolean).join(' ');

      if (vertical) {
        this.innerHTML = `
          <div class="d-flex gap-3">
            <div class="nav flex-column nav-pills" id="${id}" role="tablist" aria-orientation="vertical" style="min-width:140px">
              ${tabs.map((t, i) => `
                <button class="nav-link${i === 0 ? ' active' : ''}" id="${id}-tab-${i}"
                  data-bs-toggle="pill" data-bs-target="#${id}-pane-${i}"
                  type="button" role="tab">${t.label}</button>`).join('')}
            </div>
            <div class="tab-content flex-grow-1">
              ${tabs.map((t, i) => `
                <div class="tab-pane fade${i === 0 ? ' show active' : ''}" id="${id}-pane-${i}" role="tabpanel">
                  <div class="p-3">${t.content || '<p class="mb-0">' + t.label + ' content.</p>'}</div>
                </div>`).join('')}
            </div>
          </div>`;
      } else {
        this.innerHTML = `
          <ul class="${navCls}" id="${id}" role="tablist">
            ${tabs.map((t, i) => `
              <li class="nav-item" role="presentation">
                <button class="nav-link${i === 0 ? ' active' : ''}${t.disabled ? ' disabled' : ''}"
                  id="${id}-tab-${i}" data-bs-toggle="${type === 'pills' ? 'pill' : 'tab'}"
                  data-bs-target="#${id}-pane-${i}" type="button" role="tab"
                  ${t.disabled ? 'disabled' : ''}>
                  ${t.icon ? t.icon + ' ' : ''}${t.label}
                </button>
              </li>`).join('')}
          </ul>
          <div class="tab-content">
            ${tabs.map((t, i) => `
              <div class="tab-pane fade${i === 0 ? ' show active' : ''}" id="${id}-pane-${i}" role="tabpanel">
                <div class="p-3">${t.content || '<p class="mb-0">' + t.label + ' content.</p>'}</div>
              </div>`).join('')}
          </div>`;
      }

      this.querySelectorAll('.nav-link:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () =>
          pub('mtk-navs', { action: 'select', label: btn.textContent.trim(), type }));
      });
    }
  }

  // ================================================================
  // 16. mtk-offcanvas
  // ================================================================
  class MtkOffcanvas extends HTMLElement {
    static get observedAttributes() { return ['title', 'placement', 'body', 'backdrop', 'scroll']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const title     = this.getAttribute('title') || 'Offcanvas';
      const placement = this.getAttribute('placement') || 'start';
      const body      = this.getAttribute('body') || 'Offcanvas content here.';
      const backdrop  = this.getAttribute('backdrop') !== 'false';
      const scroll    = this.hasAttribute('scroll');
      const id        = 'oc-' + Math.random().toString(36).slice(2, 7);

      this.innerHTML = `
        <button class="btn btn-primary" type="button"
          data-bs-toggle="offcanvas" data-bs-target="#${id}" aria-controls="${id}">
          ${this.getAttribute('trigger-label') || 'Open ' + title}
        </button>

        <div class="offcanvas offcanvas-${placement}" tabindex="-1" id="${id}"
          data-bs-backdrop="${backdrop}"
          ${scroll ? 'data-bs-scroll="true"' : ''}>
          <div class="offcanvas-header">
            <h5 class="offcanvas-title">${title}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
          </div>
          <div class="offcanvas-body">${body}</div>
        </div>`;

      const ocEl = this.querySelector('.offcanvas');
      ocEl.addEventListener('show.bs.offcanvas',  () => pub('mtk-offcanvas', { action: 'open',  title }));
      ocEl.addEventListener('hide.bs.offcanvas',  () => pub('mtk-offcanvas', { action: 'close', title }));
    }

    open()  { bootstrap.Offcanvas.getOrCreateInstance(this.querySelector('.offcanvas')).show(); }
    close() { bootstrap.Offcanvas.getInstance(this.querySelector('.offcanvas'))?.hide(); }
  }

  // ================================================================
  // 17. mtk-pagination
  // ================================================================
  class MtkPagination extends HTMLElement {
    static get observedAttributes() { return ['total', 'page', 'size', 'align']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    get currentPage() { return parseInt(this.getAttribute('page') || '1'); }
    get totalPages()  { return parseInt(this.getAttribute('total') || '5'); }

    _render() {
      const total = this.totalPages;
      const cur   = this.currentPage;
      const size  = this.getAttribute('size') || '';
      const align = this.getAttribute('align') || 'start';

      const pages = [];
      // Always show first, last, cur-1, cur, cur+1
      const shown = new Set([1, total, cur - 1, cur, cur + 1].filter(p => p >= 1 && p <= total));
      [...shown].sort((a, b) => a - b).forEach((p, i, arr) => {
        if (i > 0 && p - arr[i - 1] > 1) pages.push('...');
        pages.push(p);
      });

      this.innerHTML = `
        <nav aria-label="Pagination">
          <ul class="pagination${size ? ' pagination-' + size : ''} justify-content-${align} mb-0">
            <li class="page-item${cur <= 1 ? ' disabled' : ''}">
              <a class="page-link" href="#" data-page="${cur - 1}" aria-label="Previous">«</a>
            </li>
            ${pages.map(p => p === '...'
              ? `<li class="page-item disabled"><span class="page-link">…</span></li>`
              : `<li class="page-item${p === cur ? ' active' : ''}">
                  <a class="page-link" href="#" data-page="${p}">${p}</a>
                </li>`
            ).join('')}
            <li class="page-item${cur >= total ? ' disabled' : ''}">
              <a class="page-link" href="#" data-page="${cur + 1}" aria-label="Next">»</a>
            </li>
          </ul>
        </nav>`;

      this.querySelectorAll('.page-link[data-page]').forEach(a => {
        a.addEventListener('click', e => {
          e.preventDefault();
          const p = +a.dataset.page;
          if (p < 1 || p > total) return;
          this.setAttribute('page', p);
          pub('mtk-pagination', { action: 'navigate', page: p, total });
          this.dispatchEvent(new CustomEvent('mtk-page', { bubbles: true, detail: { page: p } }));
        });
      });
    }
  }

  // ================================================================
  // 18. mtk-placeholder
  // ================================================================
  class MtkPlaceholder extends HTMLElement {
    static get observedAttributes() { return ['type', 'animation', 'lines']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const type      = this.getAttribute('type') || 'text';
      const animation = this.getAttribute('animation') || 'glow';
      const lines     = parseInt(this.getAttribute('lines') || '3');

      if (type === 'card') {
        this.innerHTML = `
          <div class="card" aria-hidden="true" style="max-width:300px">
            <div class="placeholder-${animation}">
              <div class="placeholder" style="width:100%;height:160px;border-radius:4px 4px 0 0"></div>
            </div>
            <div class="card-body">
              <h5 class="card-title placeholder-${animation}">
                <span class="placeholder col-7"></span>
              </h5>
              <p class="card-text placeholder-${animation}">
                <span class="placeholder col-7"></span>
                <span class="placeholder col-4"></span>
                <span class="placeholder col-4"></span>
                <span class="placeholder col-6"></span>
              </p>
              <a class="btn btn-primary placeholder col-6 disabled" tabindex="-1"></a>
            </div>
          </div>`;
      } else {
        const widths = ['col-7', 'col-4', 'col-6', 'col-8', 'col-5', 'col-9', 'col-3'];
        this.innerHTML = `
          <div class="placeholder-${animation}" aria-hidden="true">
            ${Array.from({ length: lines }, (_, i) =>
              `<p><span class="placeholder ${widths[i % widths.length]}"></span></p>`
            ).join('')}
          </div>`;
      }
    }
  }

  // ================================================================
  // 19. mtk-popover  (wrapper; Bootstrap handles positioning)
  // ================================================================
  class MtkPopover extends HTMLElement {
    static get observedAttributes() { return ['trigger-label', 'title', 'content', 'placement', 'trigger-type', 'variant']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const triggerLabel = this.getAttribute('trigger-label') || 'Show Popover';
      const title        = this.getAttribute('title') || 'Popover title';
      const content      = this.getAttribute('content') || 'Popover body content.';
      const placement    = this.getAttribute('placement') || 'top';
      const triggerType  = this.getAttribute('trigger-type') || 'click';
      const variant      = this.getAttribute('variant') || 'primary';

      this.innerHTML = `
        <button type="button" class="btn btn-${variant}"
          data-bs-toggle="popover"
          data-bs-title="${title}"
          data-bs-content="${content}"
          data-bs-placement="${placement}"
          data-bs-trigger="${triggerType}"
          tabindex="0">
          ${triggerLabel}
        </button>`;

      const btn = this.querySelector('[data-bs-toggle="popover"]');
      const pop = new bootstrap.Popover(btn);
      btn.addEventListener('show.bs.popover',  () => pub('mtk-popover', { action: 'show', title }));
      btn.addEventListener('hide.bs.popover',  () => pub('mtk-popover', { action: 'hide', title }));
    }
  }

  // ================================================================
  // 20. mtk-progress
  // ================================================================
  class MtkProgress extends HTMLElement {
    static get observedAttributes() { return ['value', 'max', 'variant', 'label', 'striped', 'animated', 'stacked']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    get value() { return +this.getAttribute('value') || 0; }
    get max()   { return +this.getAttribute('max')   || 100; }

    _render() {
      const value    = this.value;
      const max      = this.max;
      const pct      = Math.min(100, Math.round(value / max * 100));
      const variant  = this.getAttribute('variant') || 'primary';
      const label    = this.getAttribute('label');
      const striped  = this.hasAttribute('striped');
      const animated = this.hasAttribute('animated');
      const stacked  = this.getAttribute('stacked');

      if (stacked) {
        const segments = JSON.parse(stacked);
        this.innerHTML = `
          <div class="progress" style="height:20px">
            ${segments.map(s => `
              <div class="progress-bar bg-${s.variant || 'primary'}" role="progressbar"
                style="width:${s.value}%" aria-valuenow="${s.value}" aria-valuemin="0" aria-valuemax="100">
                ${s.label || ''}
              </div>`).join('')}
          </div>`;
        return;
      }

      const barCls = ['progress-bar', `bg-${variant}`, striped ? 'progress-bar-striped' : '', animated ? 'progress-bar-animated' : ''].filter(Boolean).join(' ');

      this.innerHTML = `
        <div class="progress" style="height:20px">
          <div class="${barCls}" role="progressbar"
            style="width:${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            ${label !== null ? (label || pct + '%') : ''}
          </div>
        </div>`;
    }

    // Animate to a value
    animateTo(target, duration = 1200) {
      const start = this.value, startTime = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const v = Math.round(start + (target - start) * t);
        this.setAttribute('value', v);
        if (t < 1) requestAnimationFrame(tick);
        else pub('mtk-progress', { action: 'complete', value: target });
      };
      requestAnimationFrame(tick);
    }
  }

  // ================================================================
  // 21. mtk-scrollspy
  // ================================================================
  class MtkScrollspy extends HTMLElement {
    static get observedAttributes() { return ['sections']; }

    connectedCallback() { this._render(); this._initSpy(); }
    attributeChangedCallback() { this._render(); this._initSpy(); }

    _render() {
      const sections = JSON.parse(this.getAttribute('sections') || '[]');
      const id       = 'spy-' + Math.random().toString(36).slice(2, 7);

      this.innerHTML = `
        <div class="d-flex gap-4">
          <nav class="spy-nav d-flex flex-column" style="min-width:160px;position:sticky;top:16px;height:fit-content">
            ${sections.map((s, i) => `
              <a class="nav-link${i === 0 ? ' active' : ''}" href="#${id}-${i}">${s.title}</a>`).join('')}
          </nav>
          <div class="spy-content flex-grow-1" id="${id}-scroll">
            ${sections.map((s, i) => `
              <div id="${id}-${i}" class="mb-4">
                <h5 class="fw-bold">${s.title}</h5>
                <p>${s.content || 'Content for ' + s.title}</p>
              </div>`).join('')}
          </div>
        </div>`;

      const scrollEl = this.querySelector('.spy-content');
      const links    = this.querySelectorAll('.spy-nav .nav-link');
      const targets  = [...this.querySelectorAll('[id^="' + id + '-"]')];

      scrollEl.addEventListener('scroll', () => {
        let active = 0;
        targets.forEach((t, i) => {
          if (t.offsetTop - scrollEl.offsetTop - scrollEl.scrollTop <= 30) active = i;
        });
        links.forEach((l, i) => l.classList.toggle('active', i === active));
        pub('mtk-scrollspy', { action: 'spy', section: sections[active]?.title });
      });

      links.forEach((l, i) => {
        l.addEventListener('click', e => {
          e.preventDefault();
          targets[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }

    _initSpy() {} // native scrollspy wired above via scroll event
  }

  // ================================================================
  // 22. mtk-spinner
  // ================================================================
  class MtkSpinner extends HTMLElement {
    static get observedAttributes() { return ['type', 'variant', 'size', 'label', 'visible']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const type    = this.getAttribute('type') || 'border';
      const variant = this.getAttribute('variant') || 'primary';
      const size    = this.getAttribute('size') || '';
      const label   = this.getAttribute('label') || '';
      const visible = this.getAttribute('visible') !== 'false';

      this.style.display = visible ? 'inline-flex' : 'none';
      this.style.flexDirection = 'column';
      this.style.alignItems = 'center';

      const cls = [`spinner-${type}`, `text-${variant}`, size ? `spinner-${type}-${size}` : ''].filter(Boolean).join(' ');

      this.innerHTML = `
        <div class="${cls}" role="status">
          <span class="visually-hidden">Loading…</span>
        </div>
        ${label ? `<span class="spinner-label">${label}</span>` : ''}`;
    }

    show() { this.setAttribute('visible', 'true'); }
    hide() { this.setAttribute('visible', 'false'); }
  }

  // ================================================================
  // 23. mtk-toast
  // ================================================================
  class MtkToast extends HTMLElement {
    static get observedAttributes() { return ['title', 'message', 'variant', 'delay', 'autohide', 'position']; }

    connectedCallback() { this._renderContainer(); }

    _renderContainer() {
      const position = this.getAttribute('position') || 'bottom-0 end-0';
      this.innerHTML = `
        <div class="d-flex gap-2 flex-wrap mb-2">
          <button class="btn btn-primary btn-sm toast-trigger" data-variant="primary">Primary</button>
          <button class="btn btn-success btn-sm toast-trigger" data-variant="success">Success</button>
          <button class="btn btn-warning btn-sm toast-trigger" data-variant="warning">Warning</button>
          <button class="btn btn-danger btn-sm toast-trigger" data-variant="danger">Error</button>
        </div>
        <div class="toast-container position-fixed ${position} p-3" id="tc-${this.id || 'default'}"></div>`;

      this.querySelectorAll('.toast-trigger').forEach(btn => {
        btn.addEventListener('click', () => this.fire({
          variant: btn.dataset.variant,
          title: btn.dataset.variant.charAt(0).toUpperCase() + btn.dataset.variant.slice(1),
          message: `This is a ${btn.dataset.variant} notification.`
        }));
      });
    }

    fire({ title, message, variant = 'primary', delay = 4000 }) {
      const container = this.querySelector('.toast-container');
      const id  = 'toast-' + Date.now();
      const icons = { primary: 'ℹ️', success: '✅', warning: '⚠️', danger: '❌', info: 'ℹ️' };
      const toastEl = document.createElement('div');
      toastEl.id = id;
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'alert');
      toastEl.innerHTML = `
        <div class="toast-header">
          <span class="me-2">${icons[variant] || 'ℹ️'}</span>
          <strong class="me-auto">${title}</strong>
          <small class="text-muted">just now</small>
          <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">${message}</div>`;
      container.appendChild(toastEl);

      const toast = new bootstrap.Toast(toastEl, { delay, autohide: delay > 0 });
      toast.show();
      pub('mtk-toast', { action: 'show', title, variant });
      toastEl.addEventListener('hidden.bs.toast', () => { toastEl.remove(); pub('mtk-toast', { action: 'hide', title }); });
      return toast;
    }
  }

  // ================================================================
  // 24. mtk-tooltip
  // ================================================================
  class MtkTooltip extends HTMLElement {
    static get observedAttributes() { return ['items']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    _render() {
      const items = JSON.parse(this.getAttribute('items') || '[]');

      this.innerHTML = items.map(it => `
        <button type="button"
          class="btn btn-${it.variant || 'outline-secondary'}"
          data-bs-toggle="tooltip"
          data-bs-placement="${it.placement || 'top'}"
          data-bs-title="${it.tooltip}"
          ${it.html ? 'data-bs-html="true"' : ''}>
          ${it.label}
        </button>`).join('');

      this.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
        const tip = new bootstrap.Tooltip(el);
        el.addEventListener('show.bs.tooltip',  () => pub('mtk-tooltip', { action: 'show',  tooltip: el.dataset.bsTitle }));
        el.addEventListener('hide.bs.tooltip',  () => pub('mtk-tooltip', { action: 'hide',  tooltip: el.dataset.bsTitle }));
        el.addEventListener('click', () => pub('mtk-tooltip', { action: 'click', label: el.textContent.trim() }));
      });
    }
  }

  // ── Register all custom elements ────────────────────────────────
  const REGISTRY = {
    'mtk-accordion':    MtkAccordion,
    'mtk-alert':        MtkAlert,
    'mtk-badge':        MtkBadge,
    'mtk-breadcrumb':   MtkBreadcrumb,
    'mtk-button':       MtkButton,
    'mtk-button-group': MtkButtonGroup,
    'mtk-card':         MtkCard,
    'mtk-carousel':     MtkCarousel,
    'mtk-close-button': MtkCloseButton,
    'mtk-collapse':     MtkCollapse,
    'mtk-dropdown':     MtkDropdown,
    'mtk-list-group':   MtkListGroup,
    'mtk-modal':        MtkModal,
    'mtk-navbar':       MtkNavbar,
    'mtk-navs':         MtkNavs,
    'mtk-offcanvas':    MtkOffcanvas,
    'mtk-pagination':   MtkPagination,
    'mtk-placeholder':  MtkPlaceholder,
    'mtk-popover':      MtkPopover,
    'mtk-progress':     MtkProgress,
    'mtk-scrollspy':    MtkScrollspy,
    'mtk-spinner':      MtkSpinner,
    'mtk-toast':        MtkToast,
    'mtk-tooltip':      MtkTooltip,
  };

  Object.entries(REGISTRY).forEach(([tag, cls]) => {
    if (!customElements.get(tag)) customElements.define(tag, cls);
  });

  // Expose for programmatic use
  window.MtkWC = REGISTRY;

})();
