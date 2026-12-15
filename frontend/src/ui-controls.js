const DEFAULT_PRICING = {
  'Signature Deep Clean': { base: 240, hours: '4.5 �?" 6 hrs' },
  'Recurring Sanctuary': { base: 165, hours: '2.5 �?" 3.5 hrs' },
  'Move-In & Move-Out': { base: 310, hours: '5.5 �?" 7 hrs' },
  'Kitchen & Bath Detail': { base: 185, hours: '3 �?" 4 hrs' },
  'Post-Renovation': { base: 360, hours: '6 �?" 8 hrs' },
}

const DEFAULT_SIZE_MULTIPLIER = {
  'Studio / 1 Bed': 1,
  '2�?"3 Bedrooms': 1.35,
  '4+ Bedrooms': 1.75,
}

const DEFAULT_FREQUENCY_DISCOUNT = {
  'One-Time': 1,
  'Biweekly (-15%)': 0.85,
  'Weekly (-25%)': 0.75,
}

const text = (sel, val) => { const n = document.querySelector(sel); if (n && val != null) n.textContent = val }
const html = (sel, val) => { const n = document.querySelector(sel); if (n && val != null) n.innerHTML = val }
const attr = (sel, name, val) => { const n = document.querySelector(sel); if (n && val) n.setAttribute(name, val) }

function escapeHtml(v){return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}

async function fetchSiteData(){
  try{
    const res = await fetch('/api/site')
    if(!res.ok) return null
    return await res.json()
  }catch{ return null }
}

function buildMultipliers(pricingRules){
  const size = {...DEFAULT_SIZE_MULTIPLIER}
  const freq = {...DEFAULT_FREQUENCY_DISCOUNT}
  ;(pricingRules?.sizes||[]).forEach(s=>{ if(s.label) size[s.label]=Number(s.multiplier)||1 })
  ;(pricingRules?.frequencies||[]).forEach(f=>{ if(f.label) freq[f.label]=Number(f.multiplier)||1 })
  return {size,freq}
}

function hydrateStaticSite(site){
  if(!site) return
  // Nav/brand
  text('.nav_brand', site.brandName)
  const navCta = document.querySelector('.nav_cta .button_text.is-static'); if(navCta) navCta.textContent = site.heroPrimaryCta || 'Book a Clean'
  const navCta2 = document.querySelector('.nav_cta .button_text.is-absolute'); if(navCta2) navCta2.textContent = site.heroPrimaryCta || 'Book a Clean'
  text('.nav_contact-link', site.phoneShort || site.phone)
  attr('.nav_contact-link','href', site.phone ? `tel:${site.phone.replace(/[^\d+]/g,'')}` : 'tel:+15125550194')

  // Hero
  text('.home_hero-headline', site.heroHeadline)
  text('.home_hero-bodytext', site.heroBody)
  const heroPrimary = document.querySelector('.home_hero-cta-1 .button_text.is-static'); if(heroPrimary) heroPrimary.textContent = site.heroPrimaryCta || 'Book a Clean'
  const heroPrimaryA = document.querySelector('.home_hero-cta-1 .button_text.is-absolute'); if(heroPrimaryA) heroPrimaryA.textContent = site.heroPrimaryCta || 'Book a Clean'
  const heroSecondary = document.querySelector('.home_hero-cta-2 .button_text.is-static'); if(heroSecondary) heroSecondary.textContent = site.heroSecondaryCta || 'Our Services'
  const heroSecondaryA = document.querySelector('.home_hero-cta-2 .button_text.is-absolute'); if(heroSecondaryA) heroSecondaryA.textContent = site.heroSecondaryCta || 'Our Services'
  text('.home_hero-image-text', site.heroOverlayHeadline)
  const heroImg = document.querySelector('.home_hero-image'); if(heroImg && site.heroImage){ heroImg.src = site.heroImage }
  // hero trust
  text('.home_hero-trust-text', site.ratingCaption)

  // About
  text('.home_about-eyebrow', site.aboutEyebrow)
  text('.home_about-headline', site.aboutStatement)
  const highlights = document.querySelectorAll('.home_about-highlight-text')
  if(highlights[0]) highlights[0].textContent = site.aboutHighlight1 || ''
  if(highlights[1]) highlights[1].textContent = site.aboutHighlight2 || ''
  if(highlights[2]) highlights[2].textContent = site.aboutHighlight3 || ''

  // Section headings
  text('.home_principles-headline', site.principlesHeadline)
  text('.home_principles-subheadline', site.principlesSubheadline)
  text('.home_services-heading', site.servicesHeadline)
  text('.home_results-heading', site.resultsHeadline)
  text('.home_results-subtitle', site.resultsSubtitle)
  text('.home_experience-headline', site.experienceHeadline)
  text('.home_experience-subcopy', site.experienceSubcopy)
  text('.home_experience-fade-text', site.experienceOverlayStatement)
  text('.home_teams-headline', site.teamsHeadline)
  text('.home_teams-subheadline', site.teamsSubheadline)
  text('.home_testimonials-heading', site.testimonialsHeadline)
  text('.section-cta_headline', site.ctaScrubHeadline)
  text('.section-cta_card-copy .heading-style-h3', site.ctaCardTitle)
  text('.section-cta_card-desc', site.ctaCardDesc)
  const ctaBtn = document.querySelector('.section-cta_card .button_text.is-static'); if(ctaBtn) ctaBtn.textContent = site.ctaCardButton || 'Book Your Clean'
  const ctaBtnA = document.querySelector('.section-cta_card .button_text.is-absolute'); if(ctaBtnA) ctaBtnA.textContent = site.ctaCardButton || 'Book Your Clean'

  // Footer/contact
  text('#site-footer-brand', site.brandName)
  text('.footer_subscribe-title', site.footerSubscribeTitle)
  text('.footer_subscribe-desc', site.footerSubscribeDesc)
  const hours = document.querySelectorAll('.footer_left .footer_menu-list')[1]
  if(hours){
    hours.innerHTML = `<span>${escapeHtml(site.hoursWeekdays||'')}</span><span>${escapeHtml(site.hoursSaturday||'')}</span><span>${escapeHtml(site.hoursSunday||'')}</span>`
  }
  const addr = document.querySelectorAll('.footer_info-address > div')[0]
  if(addr){ const ps = addr.querySelectorAll('p'); if(ps[1]) ps[1].textContent = site.addressLine1||''; if(ps[2]) ps[2].textContent = site.addressLine2||'' }
  const contact = document.querySelectorAll('.footer_info-address > div')[1]
  if(contact){ const ps = contact.querySelectorAll('p'); if(ps[1]) ps[1].innerHTML = `<a href="tel:${(site.phone||'').replace(/[^\d+]/g,'')}" style="color:inherit">${escapeHtml(site.phone||'')}</a>`; if(ps[2]) ps[2].innerHTML = `<a href="mailto:${escapeHtml(site.email||'')}" style="color:inherit">${escapeHtml(site.email||'')}</a>` }
  const copyright = document.querySelector('.footer_bottom-left span')
  if(copyright) copyright.textContent = site.copyrightText || ''
  // email icon link
  const mailIcon = document.querySelector('.footer_socials-list a[aria-label="Email Vera Home"]'); if(mailIcon && site.email) mailIcon.href = `mailto:${site.email}`
  const telIcon = document.querySelector('.footer_socials-list a[aria-label="Call Vera Home"]'); if(telIcon && site.phone) telIcon.href = `tel:${site.phone.replace(/[^\d+]/g,'')}`
}

function hydratePrinciples(principles){
  if(!Array.isArray(principles) || !principles.length) return
  const cards = Array.from(document.querySelectorAll('.home_principles-images-sticky'))
  principles.slice(0, cards.length).forEach((p,i)=>{
    const card = cards[i]
    const img = card.querySelector('img'); if(img){ img.src = p.image || img.src; img.alt = p.title || img.alt }
    const num = card.querySelector('.home_principles-card-num'); if(num) num.textContent = p.label || ''
    const title = card.querySelector('.home_principles-card-title'); if(title) title.textContent = p.title || ''
    const desc = card.querySelector('.home_principles-card-desc'); if(desc) desc.textContent = p.description || ''
  })
}

function hydrateResults(results){
  if(!Array.isArray(results) || !results.length) return
  const tiles = Array.from(document.querySelectorAll('.home_results-tile'))
  results.slice(0, tiles.length).forEach((r,i)=>{
    const tile = tiles[i]
    const img = tile.querySelector('img'); if(img){ img.src = r.image || img.src; img.alt = r.title || img.alt }
    const badge = tile.querySelector('.home_results-info-badge'); if(badge) badge.textContent = r.badge || ''
    const title = tile.querySelector('.home_results-title'); if(title) title.textContent = r.title || ''
  })
}

function hydrateTeam(team){
  const wrap = document.querySelector('.home-teams-card-wrapper')
  if(!wrap || !Array.isArray(team)) return
  if(!team.length){ wrap.innerHTML = '<p style="color:var(--olive)">No specialists published yet.</p>'; return }
  wrap.innerHTML = team.map(m=>`
    <article class="home-team-card_component">
      <div class="home-team-card-image-box">
        <span class="home-team-card_bullet" aria-hidden="true"></span>
        <img src="${escapeHtml(m.image||'/images/team-marcus.jpg')}" alt="${escapeHtml(m.name)}" class="home-team-card-image" />
      </div>
      <div>
        <h3 class="home-team-card_name">${escapeHtml(m.name)}</h3>
        <p class="home-team-card_role">${escapeHtml(m.role)}${m.experience?` A� ${escapeHtml(m.experience)}`:''}</p>
      </div>
    </article>`).join('')
}

function hydrateTestimonials(testimonials, ratingScore, ratingCaption){
  const mask = document.querySelector('.home_testimonials-slide-mask')
  if(mask && Array.isArray(testimonials) && testimonials.length){
    mask.innerHTML = testimonials.map(t=>`
      <div class="home_testimonials-slide-item">
        <p class="home_testimonials-quote">${escapeHtml(t.quote)}</p>
        <p class="home_testimonials-author">${escapeHtml(t.author)}</p>
        <p class="home_testimonials-meta">${escapeHtml(t.meta||'')}</p>
      </div>`).join('')
  }
  if(ratingScore) text('.home_testimonials-rating-num', ratingScore)
  if(ratingCaption) text('.home_testimonials-rating-caption', ratingCaption)
}

function hydrateServices(services, servicePricing){
  if(!Array.isArray(services) || !services.length) return
  const featuredWrap = document.querySelector('.home_services-featured')
  const gridWrap = document.querySelector('.home_services-collection-list')
  const active = services.filter(s=>s.active !== false)
  if(!active.length) return
  // refresh pricing map
  Object.keys(servicePricing).forEach(k=>delete servicePricing[k])
  active.forEach(s=>{ servicePricing[s.name] = {base:Number(s.basePrice)||0, hours:s.hours||''} })

  const [featured, ...rest] = active
  if(featuredWrap && featured){
    featuredWrap.innerHTML = `
      <button type="button" class="home_services_item col-4" data-open-booking data-service="${escapeHtml(featured.name)}">
        <div class="home_services-image home_services-image-wrapper">
          <img src="${escapeHtml(featured.image||'/images/kitchen-clean.jpg')}" alt="${escapeHtml(featured.name)}" class="home_services-image" />
        </div>
        <div class="image-overlay-dark" aria-hidden="true"></div>
        <div class="home_services-content">
          <div class="home_services-top-row">
            <span class="home_services-number">${escapeHtml(featured.number||'01')} A� Featured Reset</span>
            <span class="home_services-icon" aria-hidden="true"><span class="home_services-icon-image is-static">↗</span><span class="home_services-icon-image is-absolute">↗</span></span>
          </div>
          <div>
            <h3 class="home_services-title">${escapeHtml(featured.name)}</h3>
            <p class="home_services-desc">${escapeHtml(featured.scope||'')}</p>
            <p class="home_services-meta">From $${escapeHtml(featured.basePrice)} A� ${escapeHtml(featured.hours||'')}</p>
          </div>
        </div>
      </button>`
  }
  if(gridWrap){
    gridWrap.innerHTML = rest.map((s, idx)=>`
      <button type="button" class="home_services_item col-1" data-open-booking data-service="${escapeHtml(s.name)}">
        <div class="home_services-image home_services-image-wrapper">
          <img src="${escapeHtml(s.image||'/images/kitchen-clean.jpg')}" alt="${escapeHtml(s.name)}" class="home_services-image" />
        </div>
        <div class="image-overlay-dark" aria-hidden="true"></div>
        <div class="home_services-content">
          <div class="home_services-top-row">
            <span class="home_services-number">${escapeHtml(s.number || String(idx+2).padStart(2,'0'))}</span>
            <span class="home_services-icon" aria-hidden="true"><span class="home_services-icon-image is-static">�+-</span><span class="home_services-icon-image is-absolute">�+-</span></span>
          </div>
          <div>
            <h3 class="home_services-title">${escapeHtml(s.name)}</h3>
            <p class="home_services-desc">${escapeHtml(s.scope||'')}</p>
            <p class="home_services-meta">From $${escapeHtml(s.basePrice)} A� ${escapeHtml(s.hours||'')}</p>
          </div>
        </div>
      </button>`).join('')
  }
}

export async function initInteractiveUI() {
  const cleanups = []
  const servicePricing = { ...DEFAULT_PRICING }
  let sizeMultiplier = { ...DEFAULT_SIZE_MULTIPLIER }
  let frequencyDiscount = { ...DEFAULT_FREQUENCY_DISCOUNT }

  // Fetch site data and hydrate content BEFORE wiring interactions
  const siteData = await fetchSiteData()
  if(siteData){
    hydrateStaticSite(siteData.site)
    hydratePrinciples(siteData.principles)
    hydrateResults(siteData.results)
    hydrateTeam(siteData.team)
    hydrateTestimonials(siteData.testimonials, siteData.site?.ratingScore, siteData.site?.ratingCaption)
    hydrateServices(siteData.services, servicePricing)
    const m = buildMultipliers(siteData.pricingRules)
    sizeMultiplier = m.size
    frequencyDiscount = m.freq
  }

  // 1. Testimonials Carousel
  const mask = document.querySelector('.home_testimonials-slide-mask')
  let slides = Array.from(document.querySelectorAll('.home_testimonials-slide-item'))
  const prevBtn = document.querySelector('.home_testimonials-slide-left-arrow')
  const nextBtn = document.querySelector('.home_testimonials-slide-right-arrow')
  const counterEl = document.querySelector('.home_testimonials-counter')

  if (mask && slides.length) {
    let index = 0
    mask.style.overflow = 'hidden'
    // clear old track if any
    mask.innerHTML = ''
    const track = document.createElement('div')
    track.style.display = 'flex'
    track.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
    slides.forEach((slide) => {
      slide.style.flex = '0 0 100%'
      slide.style.marginRight = '0'
      track.appendChild(slide)
    })
    mask.appendChild(track)

    const update = () => {
      track.style.transform = `translateX(-${index * 100}%)`
      if (counterEl) {
        counterEl.textContent = `0${index + 1} / 0${slides.length}`
      }
    }

    const onPrev = () => { index = index === 0 ? slides.length - 1 : index - 1; update() }
    const onNext = () => { index = index === slides.length - 1 ? 0 : index + 1; update() }
    prevBtn?.addEventListener('click', onPrev)
    nextBtn?.addEventListener('click', onNext)
    update()
    cleanups.push(() => { prevBtn?.removeEventListener('click', onPrev); nextBtn?.removeEventListener('click', onNext) })
  }

  // 2. Newsletter / Guide Form Feedback (persisted via Node API)
  const form = document.querySelector('#email-form')
  const successBox = document.querySelector('.form_message-success')
  const errorBox = document.querySelector('.form_message-error')

  if (form) {
    const onSubmit = async (e) => {
      e.preventDefault()
      const input = form.querySelector('input[type="email"]')
      const val = input ? input.value.trim() : ''
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      if (!valid) { if (errorBox) errorBox.style.setProperty('display', 'block', 'important'); return }
      try {
        await fetch('/api/subscribers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: val, source: 'Footer Care Guide' }) })
      } catch {}
      form.style.display = 'none'
      if (errorBox) errorBox.style.setProperty('display', 'none', 'important')
      if (successBox) successBox.style.setProperty('display', 'block', 'important')
    }
    form.addEventListener('submit', onSubmit)
    cleanups.push(() => form.removeEventListener('submit', onSubmit))
  }

  // 3. Interactive Booking & Estimate Modal (synced with Node API)
  const modal = document.querySelector('#booking-modal')
  const bookingForm = document.querySelector('#booking-form')
  const bookingSuccess = document.querySelector('#booking-success')
  const bookingServiceSelect = document.querySelector('#booking-service')
  const bookingSizeSelect = document.querySelector('#booking-size')
  const bookingFreqSelect = document.querySelector('#booking-frequency')
  const estimatePriceEl = document.querySelector('#booking-estimate-price')
  const estimateMetaEl = document.querySelector('#booking-estimate-meta')
  const summaryEl = document.querySelector('#booking-summary-text')
  const closeModalBtn = document.querySelector('#booking-modal-close')
  const doneModalBtn = document.querySelector('#booking-done-btn')

  const populateBookingSelects = () => {
    if(bookingServiceSelect && Object.keys(servicePricing).length){
      const current = bookingServiceSelect.value
      bookingServiceSelect.innerHTML = Object.keys(servicePricing).map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('')
      if(servicePricing[current]) bookingServiceSelect.value = current
    }
    if(bookingSizeSelect && siteData?.pricingRules?.sizes?.length){
      const current = bookingSizeSelect.value
      bookingSizeSelect.innerHTML = siteData.pricingRules.sizes.map(s=>`<option value="${escapeHtml(s.label)}">${escapeHtml(s.label)}</option>`).join('')
      if(Array.from(bookingSizeSelect.options).some(o=>o.value===current)) bookingSizeSelect.value = current
    }
    if(bookingFreqSelect && siteData?.pricingRules?.frequencies?.length){
      const current = bookingFreqSelect.value
      bookingFreqSelect.innerHTML = siteData.pricingRules.frequencies.map(f=>`<option value="${escapeHtml(f.label)}">${escapeHtml(f.label)}</option>`).join('')
      if(Array.from(bookingFreqSelect.options).some(o=>o.value===current)) bookingFreqSelect.value = current
    }
  }
  populateBookingSelects()

  const updateEstimate = () => {
    if (!bookingServiceSelect || !bookingSizeSelect || !bookingFreqSelect) return
    const service = servicePricing[bookingServiceSelect.value] || Object.values(servicePricing)[0] || {base:240, hours:'4.5 �?" 6 hrs'}
    const sizeMult = sizeMultiplier[bookingSizeSelect.value] || 1
    const freqDisc = frequencyDiscount[bookingFreqSelect.value] || 1
    const total = Math.round((service.base||240) * sizeMult * freqDisc)
    if (estimatePriceEl) estimatePriceEl.textContent = `$${total}`
    if (estimateMetaEl) { estimateMetaEl.textContent = `${service.hours} A� Botanical formulas & HEPA equipment included` }
  }

  updateEstimate()

  const openModal = (presetService) => {
    if (!modal) return
    if (presetService && bookingServiceSelect && servicePricing[presetService]) bookingServiceSelect.value = presetService
    if (bookingForm) bookingForm.style.display = 'flex'
    if (bookingSuccess) bookingSuccess.classList.remove('is-visible')
    updateEstimate()
    modal.classList.add('is-open')
    modal.setAttribute('aria-hidden', 'false')
    closeModalBtn?.focus()
  }
  const closeModal = () => { if (!modal) return; modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true') }

  // Delegate booking triggers (covers dynamically rendered service cards)
  const onDocClick = (e) => {
    const btn = e.target.closest('[data-open-booking]')
    if(!btn) return
    e.preventDefault()
    openModal(btn.getAttribute('data-service') || '')
  }
  document.addEventListener('click', onDocClick)
  cleanups.push(()=>document.removeEventListener('click', onDocClick))

  if (modal) {
    const onBackdropClick = (e) => { if (e.target === modal) closeModal() }
    const onKeyDown = (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal() }
    modal.addEventListener('click', onBackdropClick)
    window.addEventListener('keydown', onKeyDown)
    closeModalBtn?.addEventListener('click', closeModal)
    doneModalBtn?.addEventListener('click', closeModal)
    cleanups.push(() => { modal.removeEventListener('click', onBackdropClick); window.removeEventListener('keydown', onKeyDown); closeModalBtn?.removeEventListener('click', closeModal); doneModalBtn?.removeEventListener('click', closeModal) })
  }

  ;[bookingServiceSelect, bookingSizeSelect, bookingFreqSelect].forEach((el) => {
    if (!el) return
    el.addEventListener('change', updateEstimate)
    cleanups.push(() => el.removeEventListener('change', updateEstimate))
  })

  if (bookingForm) {
    const onBookingSubmit = async (e) => {
      e.preventDefault()
      const nameInput = document.querySelector('#booking-name')
      const emailInput = document.querySelector('#booking-email')
      const dateInput = document.querySelector('#booking-date')
      const serviceName = bookingServiceSelect?.value || 'Signature Deep Clean'
      const homeSize = bookingSizeSelect?.value || '2�?"3 Bedrooms'
      const freq = bookingFreqSelect?.value || 'One-Time'
      const clientName = nameInput?.value.trim() || 'Guest'
      const clientEmail = emailInput?.value.trim() || ''
      const dateText = dateInput?.value || 'your selected date'
      let refCode = ''
      try {
        const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: clientName, email: clientEmail, service: serviceName, size: homeSize, frequency: freq, date: dateText }) })
        if (res.ok) { const data = await res.json(); refCode = data.booking?.id ? ` (Ref: ${data.booking.id})` : '' }
      } catch {}
      if (summaryEl) summaryEl.textContent = `Thank you, ${clientName}. Your ${serviceName} (${homeSize}, ${freq}) request for ${dateText}${refCode} has been received. Our coordinator will confirm your specialist arrival window shortly.`
      bookingForm.style.display = 'none'
      bookingSuccess?.classList.add('is-visible')
    }
    bookingForm.addEventListener('submit', onBookingSubmit)
    cleanups.push(() => bookingForm.removeEventListener('submit', onBookingSubmit))
  }

  // Smooth anchor scrolling for in-page links
  const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'))
  anchorLinks.forEach((link) => {
    const onAnchor = (e) => {
      const targetId = link.getAttribute('href')
      if (!targetId || targetId === '#') return
      const targetEl = document.querySelector(targetId)
      if (!targetEl) return
      e.preventDefault()
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    link.addEventListener('click', onAnchor)
    cleanups.push(() => link.removeEventListener('click', onAnchor))
  })

  return () => cleanups.forEach((fn) => fn())
}
