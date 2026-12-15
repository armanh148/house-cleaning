import './admin.css'

const VIEW_META = {
  overview: { eyebrow: 'Operations', title: 'Studio Overview' },
  bookings: { eyebrow: 'Schedule & Dispatch', title: 'Client Bookings' },
  services: { eyebrow: 'Catalog & Rates', title: 'Services & Pricing' },
  team: { eyebrow: 'Roster & Assignments', title: 'Home Care Specialists' },
  reviews: { eyebrow: 'Proof & Storytelling', title: 'Reviews, Principles & Results' },
  content: { eyebrow: 'Public Website CMS', title: 'Site Content & Brand' },
  media: { eyebrow: 'Assets', title: 'Media Library' },
  subscribers: { eyebrow: 'Audience', title: 'Care Guide Subscribers' },
}

const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled']

const state = {
  view: 'overview',
  statusFilter: 'All',
  search: '',
  data: {
    stats: {},
    site: {},
    pricingRules: { sizes: [], frequencies: [] },
    principles: [],
    results: [],
    services: [],
    team: [],
    testimonials: [],
    bookings: [],
    subscribers: [],
    specialists: [],
    images: [],
    availableImages: [],
  },
}

const el = (id) => document.getElementById(id)

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function showToast(message, isError = false) {
  const toast = el('admin-toast')
  if (!toast) return
  toast.textContent = message
  toast.classList.toggle('is-error', isError)
  toast.classList.add('is-visible')
  window.clearTimeout(showToast._timer)
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove('is-visible')
  }, 3600)
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`)
  }
  return payload
}

function statusClass(status) {
  if (status === 'Confirmed' || status === 'Completed') return 'is-confirmed'
  if (status === 'Cancelled') return 'is-cancelled'
  return ''
}

function formatDate(iso) {
  if (!iso) return 'â€”'
  return iso.slice(0, 10)
}

function imageOptionsHtml(selectedUrl) {
  const images = state.data.images?.length ? state.data.images : (state.data.availableImages || [])
  const hasMatch = images.some((img) => img.url === selectedUrl)
  const opts = images
    .map(
      (img) =>
        `<option value="${esc(img.url)}" ${img.url === selectedUrl ? 'selected' : ''}>${esc(img.label)}</option>`
    )
    .join('')
  if (selectedUrl && !hasMatch) {
    return `<option value="${esc(selectedUrl)}" selected>Custom (${esc(selectedUrl)})</option>${opts}`
  }
  return opts || '<option value="">No images - add one in Media Library</option>'
}

function populateImageSelects() {
  document.querySelectorAll('select.js-image-select').forEach((sel) => {
    const current = sel.value
    sel.innerHTML = imageOptionsHtml(current)
  })
}

function renderBrandSidebar() {
  const site = state.data.site || {}
  document.querySelectorAll('.js-studio-brand').forEach((node) => {
    node.textContent = site.studioTitle || 'Vera Home Â· Studio'
  })
  const hoursEl = el('sidebar-hours-weekdays')
  const phoneEl = el('sidebar-phone')
  if (hoursEl) hoursEl.textContent = site.hoursWeekdays || ''
  if (phoneEl) phoneEl.textContent = site.phone || ''
}

function renderStats() {
  const { stats } = state.data
  const pendingBadge = el('nav-pending-count')
  if (pendingBadge) pendingBadge.textContent = String(stats.pendingBookings || 0)

  const grid = el('admin-kpi-grid')
  if (!grid) return
  const cards = [
    {
      label: 'Total Bookings',
      value: stats.totalBookings ?? 0,
      sub: `${stats.pendingBookings ?? 0} awaiting confirmation`,
    },
    {
      label: 'Active Visits',
      value: stats.activeBookings ?? 0,
      sub: 'Confirmed or currently in progress',
    },
    {
      label: 'Projected Revenue',
      value: `$${Number(stats.projectedRevenue || 0).toLocaleString()}`,
      sub: 'Excludes cancelled visits',
    },
    {
      label: 'Care Subscribers',
      value: stats.subscriberCount ?? 0,
      sub: `${stats.activeServices ?? 0} active cleaning plans`,
    },
  ]

  grid.innerHTML = cards
    .map(
      (c) => `
      <article class="admin-kpi-card">
        <span class="admin-kpi-label">${esc(c.label)}</span>
        <span class="admin-kpi-value">${esc(c.value)}</span>
        <span class="admin-kpi-sub">${esc(c.sub)}</span>
      </article>`
    )
    .join('')
}

function renderOverview() {
  const tbody = el('overview-bookings-body')
  if (tbody) {
    const recent = state.data.bookings.slice(0, 5)
    tbody.innerHTML = recent.length
      ? recent
          .map(
            (b) => `
          <tr>
            <td>${esc(b.id)}</td>
            <td>
              <div class="admin-cell-primary">${esc(b.name)}</div>
              <div class="admin-cell-sub">${esc(b.email)}</div>
            </td>
            <td>${esc(b.service)}</td>
            <td>${esc(b.date)}</td>
            <td>${esc(b.specialist || 'Unassigned')}</td>
            <td>$${esc(b.estimate)}</td>
            <td><span class="admin-status-tag ${statusClass(b.status)}">${esc(b.status)}</span></td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="7">No bookings yet.</td></tr>`
  }

  const list = el('overview-services-list')
  if (list) {
    list.innerHTML = state.data.services
      .map(
        (s) => `
        <div class="admin-list-row">
          <div>
            <div class="admin-cell-primary">${esc(s.number)} Â· ${esc(s.name)}</div>
            <div class="admin-cell-sub">${esc(s.hours)} Â· ${s.active ? 'Active' : 'Paused'}</div>
          </div>
          <div class="admin-cell-primary">$${esc(s.basePrice)}</div>
        </div>`
      )
      .join('')
  }
}

function filteredBookings() {
  const q = state.search.trim().toLowerCase()
  return state.data.bookings.filter((b) => {
    if (state.statusFilter !== 'All' && b.status !== state.statusFilter) return false
    if (!q) return true
    return (
      b.name.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.service.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q)
    )
  })
}

function renderBookingsTable() {
  const tbody = el('bookings-table-body')
  if (!tbody) return
  const rows = filteredBookings()
  const specialists = state.data.specialists.length ? state.data.specialists : ['Unassigned']

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="7">No bookings match the selected filter.</td></tr>`
    return
  }

  tbody.innerHTML = rows
    .map(
      (b) => `
      <tr data-booking-id="${esc(b.id)}">
        <td>
          <div class="admin-cell-primary">${esc(b.id)}</div>
          <div class="admin-cell-sub">${esc(b.date)}</div>
        </td>
        <td>
          <div class="admin-cell-primary">${esc(b.name)}</div>
          <div class="admin-cell-sub">${esc(b.email)}</div>
        </td>
        <td>
          <div class="admin-cell-primary">${esc(b.service)}</div>
          <div class="admin-cell-sub">${esc(b.size)} Â· ${esc(b.frequency)}</div>
          ${b.notes ? `<div class="admin-cell-sub">Note: ${esc(b.notes)}</div>` : ''}
        </td>
        <td class="admin-cell-primary">$${esc(b.estimate)}</td>
        <td>
          <select class="admin-inline-select js-specialist-select" aria-label="Assign specialist for ${esc(b.name)}">
            ${specialists
              .map(
                (sp) =>
                  `<option value="${esc(sp)}" ${sp === b.specialist ? 'selected' : ''}>${esc(sp)}</option>`
              )
              .join('')}
          </select>
        </td>
        <td>
          <select class="admin-inline-select js-status-select" aria-label="Status for ${esc(b.name)}">
            ${STATUSES.map(
              (st) => `<option value="${esc(st)}" ${st === b.status ? 'selected' : ''}>${esc(st)}</option>`
            ).join('')}
          </select>
        </td>
        <td>
          <div class="admin-row-actions">
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm js-edit-booking">
              Edit
            </button>
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-booking">
              Delete
            </button>
          </div>
        </td>
      </tr>`
    )
    .join('')
}

function renderServicesEditor() {
  const container = el('services-editor-list')
  if (!container) return

  container.innerHTML = state.data.services
    .map(
      (s) => `
      <form class="admin-service-card js-service-form" data-service-id="${esc(s.id)}">
        <div class="admin-service-card-head">
          <h3 class="admin-service-card-title">${esc(s.number)} Â· ${esc(s.name)}</h3>
          <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.84rem;">
            <input type="checkbox" class="js-srv-active" ${s.active ? 'checked' : ''} />
            Active
          </label>
        </div>
        <div class="admin-service-grid-4">
          <div class="admin-field">
            <label>No.</label>
            <input type="text" class="js-srv-number" value="${esc(s.number)}" required />
          </div>
          <div class="admin-field">
            <label>Service Name</label>
            <input type="text" class="js-srv-name" value="${esc(s.name)}" required />
          </div>
          <div class="admin-field">
            <label>Base Price ($)</label>
            <input type="number" min="20" class="js-srv-price" value="${esc(s.basePrice)}" required />
          </div>
          <div class="admin-field">
            <label>Duration</label>
            <input type="text" class="js-srv-hours" value="${esc(s.hours)}" required />
          </div>
        </div>
        <div class="admin-field-row">
          <div class="admin-field">
            <label>Photo</label>
            <select class="js-srv-image">${imageOptionsHtml(s.image)}</select>
          </div>
          <div class="admin-field">
            <label>Scope Description</label>
            <input type="text" class="js-srv-scope" value="${esc(s.scope)}" />
          </div>
        </div>
        <div class="admin-card-footer">
          <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-service">
            Delete Service
          </button>
          <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Changes</button>
        </div>
      </form>`
    )
    .join('')
}

function makeRuleRowHtml(kind, item = { id: '', label: '', multiplier: 1 }) {
  return `
    <div class="admin-rule-row" data-rule-kind="${esc(kind)}" data-rule-id="${esc(item.id)}">
      <input type="text" class="js-rule-label" value="${esc(item.label)}" placeholder="Label" required />
      <input type="number" step="0.05" min="0.1" class="js-rule-mult" value="${esc(item.multiplier)}" required />
      <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-remove-rule" aria-label="Remove rule">âœ•</button>
    </div>`
}

function renderPricingRules() {
  const sizesWrap = el('sizes-rules-list')
  const freqWrap = el('freq-rules-list')
  if (sizesWrap) {
    sizesWrap.innerHTML = (state.data.pricingRules?.sizes || [])
      .map((s) => makeRuleRowHtml('size', s))
      .join('')
  }
  if (freqWrap) {
    freqWrap.innerHTML = (state.data.pricingRules?.frequencies || [])
      .map((f) => makeRuleRowHtml('freq', f))
      .join('')
  }
}

function renderTeamEditor() {
  const container = el('team-editor-list')
  if (!container) return
  container.innerHTML = state.data.team
    .map(
      (m) => `
      <form class="admin-service-card js-team-form" data-team-id="${esc(m.id)}">
        <div class="admin-service-card-head">
          <h3 class="admin-service-card-title">${esc(m.name)}</h3>
          <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.84rem;">
            <input type="checkbox" class="js-team-active" ${m.active ? 'checked' : ''} />
            Show on Site
          </label>
        </div>
        <div class="admin-field-row">
          <div class="admin-field">
            <label>Name</label>
            <input type="text" class="js-team-name" value="${esc(m.name)}" required />
          </div>
          <div class="admin-field">
            <label>Role</label>
            <input type="text" class="js-team-role" value="${esc(m.role)}" required />
          </div>
        </div>
        <div class="admin-field-row">
          <div class="admin-field">
            <label>Experience</label>
            <input type="text" class="js-team-exp" value="${esc(m.experience)}" />
          </div>
          <div class="admin-field">
            <label>Portrait Photo</label>
            <select class="js-team-image">${imageOptionsHtml(m.image)}</select>
          </div>
        </div>
        <div class="admin-card-footer">
          <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-team">
            Remove Specialist
          </button>
          <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Specialist</button>
        </div>
      </form>`
    )
    .join('')
}

function renderReviewsAndCards() {
  const revList = el('reviews-editor-list')
  if (revList) {
    revList.innerHTML = state.data.testimonials
      .map(
        (r) => `
        <form class="admin-service-card js-review-form" data-review-id="${esc(r.id)}">
          <div class="admin-service-card-head">
            <h3 class="admin-service-card-title">${esc(r.author)}</h3>
            <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.84rem;">
              <input type="checkbox" class="js-rev-active" ${r.active ? 'checked' : ''} />
              Active
            </label>
          </div>
          <div class="admin-field-row">
            <div class="admin-field">
              <label>Author</label>
              <input type="text" class="js-rev-author" value="${esc(r.author)}" required />
            </div>
            <div class="admin-field">
              <label>Neighborhood / Service</label>
              <input type="text" class="js-rev-meta" value="${esc(r.meta)}" />
            </div>
          </div>
          <div class="admin-field">
            <label>Quote</label>
            <textarea class="js-rev-quote" rows="2" required>${esc(r.quote)}</textarea>
          </div>
          <div class="admin-card-footer">
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-review">
              Delete
            </button>
            <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Review</button>
          </div>
        </form>`
      )
      .join('')
  }

  const prinList = el('principles-editor-list')
  if (prinList) {
    prinList.innerHTML = (state.data.principles || [])
      .map(
        (p) => `
        <form class="admin-service-card js-principle-form" data-principle-id="${esc(p.id)}">
          <div class="admin-field-row">
            <div class="admin-field">
              <label>Eyebrow Label</label>
              <input type="text" class="js-prin-label" value="${esc(p.label)}" required />
            </div>
            <div class="admin-field">
              <label>Photo</label>
              <select class="js-prin-image">${imageOptionsHtml(p.image)}</select>
            </div>
          </div>
          <div class="admin-field">
            <label>Title</label>
            <input type="text" class="js-prin-title" value="${esc(p.title)}" required />
          </div>
          <div class="admin-field">
            <label>Description</label>
            <textarea class="js-prin-desc" rows="2" required>${esc(p.description)}</textarea>
          </div>
          <div class="admin-card-footer" style="justify-content:flex-end;">
            <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Card</button>
          </div>
        </form>`
      )
      .join('')
  }

  const resList = el('results-editor-list')
  if (resList) {
    resList.innerHTML = (state.data.results || [])
      .map(
        (res) => `
        <form class="admin-service-card js-result-form" data-result-id="${esc(res.id)}">
          <div class="admin-field-row">
            <div class="admin-field">
              <label>Tag Badge</label>
              <input type="text" class="js-res-badge" value="${esc(res.badge)}" required />
            </div>
            <div class="admin-field">
              <label>Photo</label>
              <select class="js-res-image">${imageOptionsHtml(res.image)}</select>
            </div>
          </div>
          <div class="admin-field">
            <label>Tile Title</label>
            <input type="text" class="js-res-title" value="${esc(res.title)}" required />
          </div>
          <div class="admin-card-footer" style="justify-content:flex-end;">
            <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Tile</button>
          </div>
        </form>`
      )
      .join('')
  }
}

function renderSiteContentForm() {
  const form = el('site-content-form')
  if (!form) return
  const site = state.data.site || {}
  Object.entries(site).forEach(([key, val]) => {
    const field = form.elements.namedItem(key)
    if (field) field.value = val ?? ''
  })
}

function renderMediaLibrary() {
  const container = el('media-editor-list')
  if (!container) return
  const images = state.data.images || []
  if (!images.length) {
    container.innerHTML = '<p class="admin-muted">No images in library yet. Add one using the form.</p>'
    return
  }
  container.innerHTML = images
    .map(
      (img) => `
      <form class="admin-service-card js-media-form" data-image-id="${esc(img.id)}">
        <div class="admin-service-card-head">
          <h3 class="admin-service-card-title">${esc(img.label)}</h3>
          <span class="admin-muted" style="font-size:0.75rem;word-break:break-all;">${esc(img.url)}</span>
        </div>
        <div class="admin-field-row">
          <div class="admin-field">
            <label>Label</label>
            <input type="text" class="js-media-label" value="${esc(img.label)}" required />
          </div>
          <div class="admin-field">
            <label>URL / Path</label>
            <input type="text" class="js-media-url" value="${esc(img.url)}" required />
          </div>
        </div>
        <div class="admin-card-footer">
          <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-media">Delete</button>
          <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Image</button>
        </div>
      </form>`
    )
    .join('')
}

function renderSubscribers() {
  const tbody = el('subscribers-table-body')
  if (!tbody) return
  const list = state.data.subscribers

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="4">No subscribers yet.</td></tr>`
    return
  }

  tbody.innerHTML = list
    .map(
      (sub) => `
      <tr data-sub-id="${esc(sub.id)}">
        <td>
          <input type="email" class="admin-inline-select js-sub-email" style="width:100%;" value="${esc(sub.email)}" />
        </td>
        <td>
          <input type="text" class="admin-inline-select js-sub-source" style="width:100%;" value="${esc(sub.source)}" />
        </td>
        <td>${esc(formatDate(sub.createdAt))}</td>
        <td>
          <div class="admin-row-actions">
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm js-save-sub">
              Save
            </button>
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm js-delete-sub">
              Remove
            </button>
          </div>
        </td>
      </tr>`
    )
    .join('')
}

function renderAll() {
  populateImageSelects()
  renderBrandSidebar()
  renderStats()
  renderOverview()
  renderBookingsTable()
  renderServicesEditor()
  renderPricingRules()
  renderTeamEditor()
  renderReviewsAndCards()
  renderSiteContentForm()
  renderMediaLibrary()
  renderSubscribers()
}

function switchView(viewName) {
  state.view = viewName
  const meta = VIEW_META[viewName] || VIEW_META.overview
  const eyebrow = el('admin-view-eyebrow')
  const title = el('admin-page-title')
  if (eyebrow) eyebrow.textContent = meta.eyebrow
  if (title) title.textContent = meta.title

  document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName)
  })

  document.querySelectorAll('.admin-view').forEach((sec) => {
    const active = sec.id === `view-${viewName}`
    sec.hidden = !active
    sec.classList.toggle('is-active', active)
  })

  const sidebar = el('admin-sidebar')
  const menuBtn = el('admin-menu-toggle')
  sidebar?.classList.remove('is-open')
  menuBtn?.setAttribute('aria-expanded', 'false')
}

function openBookingModal(booking = null) {
  const modal = el('admin-booking-modal')
  const serviceSel = el('modal-service')
  const sizeSel = el('modal-size')
  const freqSel = el('modal-frequency')
  const specSel = el('modal-specialist')
  if (!modal || !serviceSel || !sizeSel || !freqSel || !specSel) return

  serviceSel.innerHTML = state.data.services
    .map((s) => `<option value="${esc(s.name)}">${esc(s.name)} ($${esc(s.basePrice)})</option>`)
    .join('')

  sizeSel.innerHTML = (state.data.pricingRules?.sizes || [])
    .map((sz) => `<option value="${esc(sz.label)}">${esc(sz.label)}</option>`)
    .join('')

  freqSel.innerHTML = (state.data.pricingRules?.frequencies || [])
    .map((fr) => `<option value="${esc(fr.label)}">${esc(fr.label)}</option>`)
    .join('')

  const specialists = state.data.specialists.length ? state.data.specialists : ['Unassigned']
  specSel.innerHTML = specialists
    .map((sp) => `<option value="${esc(sp)}">${esc(sp)}</option>`)
    .join('')

  el('admin-modal-title').textContent = booking
    ? `Edit Booking Â· ${booking.id}`
    : 'New Studio Booking'
  el('modal-booking-id').value = booking ? booking.id : ''
  el('modal-client-name').value = booking ? booking.name : ''
  el('modal-client-email').value = booking ? booking.email : ''
  el('modal-service').value = booking ? booking.service : state.data.services[0]?.name || ''
  el('modal-size').value = booking
    ? booking.size
    : state.data.pricingRules?.sizes?.[0]?.label || ''
  el('modal-frequency').value = booking
    ? booking.frequency
    : state.data.pricingRules?.frequencies?.[0]?.label || ''
  el('modal-date').value = booking ? booking.date : new Date().toISOString().slice(0, 10)
  el('modal-estimate').value = booking ? booking.estimate : ''
  el('modal-recalc-estimate').checked = !booking
  el('modal-specialist').value = booking ? booking.specialist : 'Unassigned'
  el('modal-status').value = booking ? booking.status : 'Pending'
  el('modal-notes').value = booking ? booking.notes || '' : ''

  modal.classList.add('is-open')
  modal.setAttribute('aria-hidden', 'false')
  el('admin-modal-close')?.focus()
}

function closeBookingModal() {
  const modal = el('admin-booking-modal')
  if (!modal) return
  modal.classList.remove('is-open')
  modal.setAttribute('aria-hidden', 'true')
}

async function loadDashboard() {
  try {
    const data = await api('/api/dashboard')
    state.data = data
    renderAll()
  } catch (err) {
    showToast(err.message || 'Unable to reach Node.js backend at /api/dashboard', true)
  }
}

function exportSubscribersCsv() {
  const rows = [['Email', 'Source', 'Joined']]
  state.data.subscribers.forEach((s) => {
    rows.push([s.email, s.source, s.createdAt])
  })
  const csv = rows
    .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'vera-home-subscribers.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function bindEvents() {
  document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view))
  })

  document.querySelectorAll('[data-jump-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.jumpView))
  })

  el('admin-menu-toggle')?.addEventListener('click', () => {
    const sidebar = el('admin-sidebar')
    const btn = el('admin-menu-toggle')
    const open = sidebar?.classList.toggle('is-open')
    btn?.setAttribute('aria-expanded', String(Boolean(open)))
  })

  el('admin-refresh-btn')?.addEventListener('click', async () => {
    await loadDashboard()
    showToast('Dashboard synced with server.')
  })

  el('admin-new-booking-btn')?.addEventListener('click', () => openBookingModal(null))
  el('admin-modal-close')?.addEventListener('click', closeBookingModal)
  el('admin-modal-cancel')?.addEventListener('click', closeBookingModal)

  el('admin-booking-modal')?.addEventListener('click', (e) => {
    if (e.target === el('admin-booking-modal')) closeBookingModal()
  })

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el('admin-booking-modal')?.classList.contains('is-open')) {
      closeBookingModal()
    }
  })

  document.querySelectorAll('.admin-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.statusFilter = tab.dataset.status || 'All'
      document.querySelectorAll('.admin-tab').forEach((t) => {
        t.classList.toggle('is-active', t === tab)
      })
      renderBookingsTable()
    })
  })

  el('bookings-search')?.addEventListener('input', (e) => {
    state.search = e.target.value || ''
    renderBookingsTable()
  })

  // Bookings inline actions
  el('bookings-table-body')?.addEventListener('change', async (e) => {
    const row = e.target.closest('tr[data-booking-id]')
    if (!row) return
    const id = row.dataset.bookingId

    try {
      if (e.target.classList.contains('js-status-select')) {
        await api(`/api/bookings/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: e.target.value }),
        })
        await loadDashboard()
        showToast(`Booking ${id} marked ${e.target.value}.`)
      } else if (e.target.classList.contains('js-specialist-select')) {
        await api(`/api/bookings/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ specialist: e.target.value }),
        })
        await loadDashboard()
        showToast(`Assigned ${e.target.value} to ${id}.`)
      }
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('bookings-table-body')?.addEventListener('click', async (e) => {
    const row = e.target.closest('tr[data-booking-id]')
    if (!row) return
    const id = row.dataset.bookingId

    if (e.target.classList.contains('js-edit-booking')) {
      const booking = state.data.bookings.find((b) => b.id === id)
      if (booking) openBookingModal(booking)
    } else if (e.target.classList.contains('js-delete-booking')) {
      try {
        await api(`/api/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' })
        await loadDashboard()
        showToast(`Booking ${id} deleted.`)
      } catch (err) {
        showToast(err.message, true)
      }
    }
  })

  // Booking modal save (all fields editable)
  el('admin-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const id = el('modal-booking-id').value.trim()
    const recalc = el('modal-recalc-estimate').checked
    const estimateVal = Number(el('modal-estimate').value)

    const payload = {
      name: el('modal-client-name').value,
      email: el('modal-client-email').value,
      service: el('modal-service').value,
      size: el('modal-size').value,
      frequency: el('modal-frequency').value,
      date: el('modal-date').value,
      specialist: el('modal-specialist').value,
      status: el('modal-status').value,
      notes: el('modal-notes').value,
      recalculateEstimate: recalc,
      ...(!recalc && Number.isFinite(estimateVal) && estimateVal > 0
        ? { estimate: estimateVal }
        : {}),
    }

    try {
      if (id) {
        await api(`/api/bookings/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        showToast(`Updated booking ${id}.`)
      } else {
        await api('/api/bookings', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        showToast('New booking created.')
      }
      closeBookingModal()
      await loadDashboard()
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Services CRUD
  el('services-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-service-form')) return
    e.preventDefault()
    const form = e.target
    const id = form.dataset.serviceId
    try {
      await api(`/api/services/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          number: form.querySelector('.js-srv-number').value,
          name: form.querySelector('.js-srv-name').value,
          basePrice: Number(form.querySelector('.js-srv-price').value),
          hours: form.querySelector('.js-srv-hours').value,
          image: form.querySelector('.js-srv-image').value,
          scope: form.querySelector('.js-srv-scope').value,
          active: form.querySelector('.js-srv-active').checked,
        }),
      })
      await loadDashboard()
      showToast('Service updated.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('services-editor-list')?.addEventListener('click', async (e) => {
    if (!e.target.classList.contains('js-delete-service')) return
    const form = e.target.closest('.js-service-form')
    if (!form) return
    try {
      await api(`/api/services/${encodeURIComponent(form.dataset.serviceId)}`, {
        method: 'DELETE',
      })
      await loadDashboard()
      showToast('Service deleted.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('add-service-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    try {
      await api('/api/services', {
        method: 'POST',
        body: JSON.stringify({
          number: el('new-srv-number').value,
          name: el('new-srv-name').value,
          basePrice: Number(el('new-srv-price').value),
          hours: el('new-srv-hours').value,
          image: el('new-srv-image').value,
          scope: el('new-srv-scope').value,
        }),
      })
      e.target.reset()
      await loadDashboard()
      showToast('New service added to catalog.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Pricing Rules
  el('add-size-rule-btn')?.addEventListener('click', () => {
    el('sizes-rules-list')?.insertAdjacentHTML('beforeend', makeRuleRowHtml('size'))
  })

  el('add-freq-rule-btn')?.addEventListener('click', () => {
    el('freq-rules-list')?.insertAdjacentHTML('beforeend', makeRuleRowHtml('freq'))
  })

  el('pricing-rules-form')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-remove-rule')) {
      e.target.closest('.admin-rule-row')?.remove()
    }
  })

  el('pricing-rules-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const collect = (containerId) =>
      Array.from(el(containerId)?.querySelectorAll('.admin-rule-row') || []).map((row, idx) => ({
        id: row.dataset.ruleId || `${containerId}-${idx + 1}`,
        label: row.querySelector('.js-rule-label')?.value.trim() || '',
        multiplier: Number(row.querySelector('.js-rule-mult')?.value) || 1,
      }))

    try {
      await api('/api/pricing-rules', {
        method: 'PUT',
        body: JSON.stringify({
          sizes: collect('sizes-rules-list'),
          frequencies: collect('freq-rules-list'),
        }),
      })
      await loadDashboard()
      showToast('Pricing multipliers updated.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Team CRUD
  el('team-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-team-form')) return
    e.preventDefault()
    const form = e.target
    try {
      await api(`/api/team/${encodeURIComponent(form.dataset.teamId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: form.querySelector('.js-team-name').value,
          role: form.querySelector('.js-team-role').value,
          experience: form.querySelector('.js-team-exp').value,
          image: form.querySelector('.js-team-image').value,
          active: form.querySelector('.js-team-active').checked,
        }),
      })
      await loadDashboard()
      showToast('Specialist updated.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('team-editor-list')?.addEventListener('click', async (e) => {
    if (!e.target.classList.contains('js-delete-team')) return
    const form = e.target.closest('.js-team-form')
    if (!form) return
    try {
      await api(`/api/team/${encodeURIComponent(form.dataset.teamId)}`, { method: 'DELETE' })
      await loadDashboard()
      showToast('Specialist removed.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('add-team-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    try {
      await api('/api/team', {
        method: 'POST',
        body: JSON.stringify({
          name: el('new-team-name').value,
          role: el('new-team-role').value,
          experience: el('new-team-exp').value,
          image: el('new-team-image').value,
        }),
      })
      e.target.reset()
      await loadDashboard()
      showToast('Specialist added.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Reviews CRUD
  el('reviews-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-review-form')) return
    e.preventDefault()
    const form = e.target
    try {
      await api(`/api/testimonials/${encodeURIComponent(form.dataset.reviewId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          author: form.querySelector('.js-rev-author').value,
          meta: form.querySelector('.js-rev-meta').value,
          quote: form.querySelector('.js-rev-quote').value,
          active: form.querySelector('.js-rev-active').checked,
        }),
      })
      await loadDashboard()
      showToast('Review updated.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('reviews-editor-list')?.addEventListener('click', async (e) => {
    if (!e.target.classList.contains('js-delete-review')) return
    const form = e.target.closest('.js-review-form')
    if (!form) return
    try {
      await api(`/api/testimonials/${encodeURIComponent(form.dataset.reviewId)}`, {
        method: 'DELETE',
      })
      await loadDashboard()
      showToast('Review deleted.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('add-review-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    try {
      await api('/api/testimonials', {
        method: 'POST',
        body: JSON.stringify({
          author: el('new-rev-author').value,
          meta: el('new-rev-meta').value,
          quote: el('new-rev-quote').value,
        }),
      })
      e.target.reset()
      await loadDashboard()
      showToast('Review added.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Principles & Results Cards
  el('principles-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-principle-form')) return
    e.preventDefault()
    const form = e.target
    try {
      await api(`/api/principles/${encodeURIComponent(form.dataset.principleId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          label: form.querySelector('.js-prin-label').value,
          title: form.querySelector('.js-prin-title').value,
          description: form.querySelector('.js-prin-desc').value,
          image: form.querySelector('.js-prin-image').value,
        }),
      })
      await loadDashboard()
      showToast('Principle card saved.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('results-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-result-form')) return
    e.preventDefault()
    const form = e.target
    try {
      await api(`/api/results/${encodeURIComponent(form.dataset.resultId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          badge: form.querySelector('.js-res-badge').value,
          title: form.querySelector('.js-res-title').value,
          image: form.querySelector('.js-res-image').value,
        }),
      })
      await loadDashboard()
      showToast('Result tile saved.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Site Content & Brand CMS
  el('site-content-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const payload = {}
    new FormData(e.target).forEach((value, key) => {
      payload[key] = String(value)
    })
    try {
      await api('/api/site', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      await loadDashboard()
      showToast('All site content & brand settings saved.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('reset-site-defaults-btn')?.addEventListener('click', async () => {
    try {
      await api('/api/site/reset', { method: 'POST' })
      await loadDashboard()
      showToast('Site copy & cards reset to editorial defaults.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  // Subscribers CRUD
  el('add-subscriber-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    try {
      await api('/api/subscribers', {
        method: 'POST',
        body: JSON.stringify({
          email: el('new-sub-email').value,
          source: el('new-sub-source').value,
        }),
      })
      e.target.reset()
      await loadDashboard()
      showToast('Subscriber added.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('subscribers-table-body')?.addEventListener('click', async (e) => {
    const row = e.target.closest('tr[data-sub-id]')
    if (!row) return
    const id = row.dataset.subId

    if (e.target.classList.contains('js-save-sub')) {
      try {
        await api(`/api/subscribers/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            email: row.querySelector('.js-sub-email').value,
            source: row.querySelector('.js-sub-source').value,
          }),
        })
        await loadDashboard()
        showToast('Subscriber updated.')
      } catch (err) {
        showToast(err.message, true)
      }
    } else if (e.target.classList.contains('js-delete-sub')) {
      try {
        await api(`/api/subscribers/${encodeURIComponent(id)}`, { method: 'DELETE' })
        await loadDashboard()
        showToast('Subscriber removed.')
      } catch (err) {
        showToast(err.message, true)
      }
    }
  })

  // Media Library CRUD
  el('media-editor-list')?.addEventListener('submit', async (e) => {
    if (!e.target.classList.contains('js-media-form')) return
    e.preventDefault()
    const form = e.target
    try {
      await api(`/api/images/${encodeURIComponent(form.dataset.imageId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          label: form.querySelector('.js-media-label').value,
          url: form.querySelector('.js-media-url').value,
        }),
      })
      await loadDashboard()
      showToast('Image updated.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('media-editor-list')?.addEventListener('click', async (e) => {
    if (!e.target.classList.contains('js-delete-media')) return
    const form = e.target.closest('.js-media-form')
    if (!form) return
    try {
      await api(`/api/images/${encodeURIComponent(form.dataset.imageId)}`, { method: 'DELETE' })
      await loadDashboard()
      showToast('Image removed.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('add-media-form')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    try {
      await api('/api/images', {
        method: 'POST',
        body: JSON.stringify({
          label: el('new-media-label').value,
          url: el('new-media-url').value,
        }),
      })
      e.target.reset()
      await loadDashboard()
      showToast('Image added to library.')
    } catch (err) {
      showToast(err.message, true)
    }
  })

  el('export-subscribers-btn')?.addEventListener('click', exportSubscribersCsv)
}

export function initAdmin() {
  bindEvents()
  loadDashboard()
}

if (typeof window !== 'undefined' && !window.__ADMIN_REACT_MOUNT__) {
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAdmin)
  } else {
    initAdmin()
  }
}


