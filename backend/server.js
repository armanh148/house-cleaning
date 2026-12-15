import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = Number(process.env.PORT) || 3000
const DIST_DIR = path.resolve(__dirname, '../frontend/dist')
const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

const VALID_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled']

const DEFAULT_IMAGES = [
  { id: 'img-1', label: 'Fresh Linen Bedroom', url: '/images/bedroom-fresh.jpg' },
  { id: 'img-2', label: 'Limestone & Oak Kitchen', url: '/images/kitchen-clean.jpg' },
  { id: 'img-3', label: 'Marble Hand-Polishing', url: '/images/detail-craft.jpg' },
  { id: 'img-4', label: 'Organic Linen & Stone', url: '/images/linen-texture.jpg' },
  { id: 'img-5', label: 'Specialist Portrait (Marcus)', url: '/images/team-marcus.jpg' },
]

const DEFAULT_SITE = {
  brandName: 'Vera Home',
  studioTitle: 'Vera Home · Studio',
  phone: '+1 (512) 555-0194',
  phoneShort: '(512) 555-0194',
  email: 'hello@verahomecare.com',
  addressLine1: '412 West Monroe Ave, Suite 2B',
  addressLine2: 'Austin, TX 78704',
  hoursWeekdays: 'Monday – Friday: 8 AM – 7 PM',
  hoursSaturday: 'Saturday: 9 AM – 5 PM',
  hoursSunday: 'Sunday: Closed',
  ratingScore: '4.9',
  ratingCaption: 'Trusted by 640+ local households.',
  heroHeadline: 'Quiet, meticulous care for every room you live in.',
  heroBody:
    'Thoughtful residential house cleaning powered by non-toxic botanical formulas, unhurried checklists, and dedicated home specialists who respect your space.',
  heroPrimaryCta: 'Book a Clean',
  heroSecondaryCta: 'Our Services',
  heroOverlayHeadline: 'Fresh linen, sunlit floors, effortless calm.',
  heroImage: '/images/bedroom-fresh.jpg',
  aboutEyebrow: 'Our Philosophy · Austin & Surrounding Neighborhoods',
  aboutStatement:
    'We believe a clean home is not rushed—it is restored with quiet precision, safe ingredients, and genuine respect for daily life.',
  aboutHighlight1:
    'Plant-derived, hypoallergenic cleaning formulas gentle on natural stone, oak, pets, and bare feet.',
  aboutHighlight2:
    'Consistent, W-2 employed and background-checked specialists assigned to know your home.',
  aboutHighlight3:
    '60-point room-by-room sanctuary checklist verified before we step out the front door.',
  principlesHeadline: 'Our Principles, Guiding Every Visit.',
  principlesSubheadline:
    'Every cloth, natural bristle brush, and finish-safe formula is chosen to protect your home’s materials and restore stillness to your day.',
  servicesHeadline: 'Our Services',
  resultsHeadline: 'Real Spaces, Thoughtfully Restored',
  resultsSubtitle:
    'Material-safe standards developed for natural stone, hardwood, and lived-in family rooms.',
  experienceHeadline: 'Designed Around Your Home',
  experienceSubcopy:
    'Every step, thoughtfully considered—from quiet shoe covers at the foyer to the final linen fold.',
  experienceOverlayStatement:
    'Walk through the door to linen-fresh air, clear counters, and zero lingering tasks.',
  teamsHeadline: 'The Specialists Behind Your Home',
  teamsSubheadline:
    'Every Vera Home specialist is W-2 employed, background-checked, insured, and trained in natural stone, hardwood, and fine textile care.',
  testimonialsHeadline: 'What Our Clients Say',
  ctaScrubHeadline: 'A calmer home begins here.',
  ctaCardTitle: 'Return Home To Quiet Order',
  ctaCardDesc:
    'Reserve a one-time deep clean or recurring sanctuary plan with instant transparent pricing.',
  ctaCardButton: 'Book Your Clean',
  footerSubscribeTitle: 'Seasonal Home Care Notes',
  footerSubscribeDesc:
    'Receive our quarterly stone & linen maintenance guide plus priority seasonal deep-clean openings.',
  copyrightText: '© 2026 Vera Home Care LLC. All rights reserved.',
}

const DEFAULT_PRICING_RULES = {
  sizes: [
    { id: 'size-1', label: 'Studio / 1 Bed', multiplier: 1 },
    { id: 'size-2', label: '2–3 Bedrooms', multiplier: 1.35 },
    { id: 'size-3', label: '4+ Bedrooms', multiplier: 1.75 },
  ],
  frequencies: [
    { id: 'freq-1', label: 'One-Time', multiplier: 1 },
    { id: 'freq-2', label: 'Biweekly (-15%)', multiplier: 0.85 },
    { id: 'freq-3', label: 'Weekly (-25%)', multiplier: 0.75 },
  ],
}

const DEFAULT_PRINCIPLES = [
  {
    id: 'prin-1',
    label: '01 · Surface Integrity',
    title: 'pH-Neutral Stone & Wood Care',
    description:
      'Honed marble, travertine, unlacquered brass, and wide-plank oak receive tailored, non-abrasive treatments—never harsh bleach or ammonia.',
    image: '/images/detail-craft.jpg',
  },
  {
    id: 'prin-2',
    label: '02 · Unhurried Detail',
    title: 'Edges, Trim & Overlooked Corners',
    description:
      'We wipe light switches, cabinet pulls, baseboards, and window sills by hand so every room feels quietly reset, not merely skimmed.',
    image: '/images/kitchen-clean.jpg',
  },
  {
    id: 'prin-3',
    label: '03 · Pure Air & Textiles',
    title: 'HEPA Filtration & Fresh Microfiber',
    description:
      'Color-coded laundered cloths per room and sealed HEPA vacuums capture fine allergens without cross-contamination or synthetic perfume.',
    image: '/images/linen-texture.jpg',
  },
  {
    id: 'prin-4',
    label: '04 · Trusted Continuity',
    title: 'Same Familiar Team Every Visit',
    description:
      'Your home notes, alarm preferences, and pet routines stay on file so every return feels effortless from the first morning arrival.',
    image: '/images/bedroom-fresh.jpg',
  },
]

const DEFAULT_RESULTS = [
  {
    id: 'res-1',
    badge: 'Stone & Marble · pH 7.0',
    title: 'Streak-Free Honed Countertops',
    image: '/images/detail-craft.jpg',
    featured: false,
  },
  {
    id: 'res-2',
    badge: 'Culinary · Food-Safe',
    title: 'Degreased Hoods & Oak Millwork',
    image: '/images/kitchen-clean.jpg',
    featured: false,
  },
  {
    id: 'res-3',
    badge: 'Bath & Linen · Descaled',
    title: 'Spa-Grade Towel & Glass Reset',
    image: '/images/linen-texture.jpg',
    featured: false,
  },
  {
    id: 'res-4',
    badge: 'Hardwood · Low Moisture',
    title: 'Satin-Clean Wide-Plank Floors',
    image: '/images/bedroom-fresh.jpg',
    featured: false,
  },
  {
    id: 'res-5',
    badge: 'Full Home · 60-Point Standard',
    title: 'Morning-Ready Calm Across Every Room',
    image: '/images/bedroom-fresh.jpg',
    featured: true,
  },
]

const DEFAULT_TEAM = [
  {
    id: 'team-1',
    name: 'Marcus Vance',
    role: 'Lead Stone & Surface Specialist',
    experience: '8 Years',
    image: '/images/team-marcus.jpg',
    active: true,
  },
  {
    id: 'team-2',
    name: 'Elena Morales',
    role: 'Founder & Sanctuary Standards Director',
    experience: '10 Years',
    image: '/images/detail-craft.jpg',
    active: true,
  },
  {
    id: 'team-3',
    name: 'Nadia Lin',
    role: 'Residential Team Lead',
    experience: '6 Years',
    image: '/images/linen-texture.jpg',
    active: false,
  },
]

const DEFAULT_TESTIMONIALS = [
  {
    id: 'rev-1',
    quote:
      '“Coming home on Thursdays feels like stepping into a quiet boutique hotel. Even our honed travertine counters look noticeably brighter without a trace of chemical scent.”',
    author: 'Claire & Thomas Mercer',
    meta: 'Biweekly Sanctuary · Zilker Residence',
    active: true,
  },
  {
    id: 'rev-2',
    quote:
      '“After our kitchen remodel, fine plaster dust was everywhere. Marcus’s crew spent six unhurried hours with HEPA vacuums and left every cabinet hinge spotless.”',
    author: 'Hannah Patel',
    meta: 'Post-Renovation Reset · Clarksville',
    active: true,
  },
  {
    id: 'rev-3',
    quote:
      '“Having the exact same two specialists every other week makes all the difference. They know our dog’s routine, our oak floors, and fold the throws just right.”',
    author: 'David & Maya Chen',
    meta: 'Recurring Care · Barton Hills',
    active: true,
  },
  {
    id: 'rev-4',
    quote:
      '“We booked a Move-In Deep Clean before unpacking a single box. Every drawer, pantry shelf, and window track felt brand new.”',
    author: 'Sofia Alvarez',
    meta: 'Move-In Deep Clean · Travis Heights',
    active: true,
  },
]

const DEFAULT_SERVICES = [
  {
    id: 'srv-deep-clean',
    number: '01',
    name: 'Signature Deep Clean',
    basePrice: 240,
    hours: '4.5 – 6 hrs',
    scope:
      'Top-to-bottom seasonal restoration covering hand-washed trim, cabinet fronts, appliance interiors, grout descaling, and upholstery vacuuming.',
    image: '/images/kitchen-clean.jpg',
    active: true,
  },
  {
    id: 'srv-recurring',
    number: '02',
    name: 'Recurring Sanctuary',
    basePrice: 165,
    hours: '2.5 – 3.5 hrs',
    scope: 'Weekly or biweekly rhythm upkeep with fresh bed linens.',
    image: '/images/bedroom-fresh.jpg',
    active: true,
  },
  {
    id: 'srv-move',
    number: '03',
    name: 'Move-In & Move-Out',
    basePrice: 310,
    hours: '5.5 – 7 hrs',
    scope: 'Inside every drawer, closet shelf, oven, and threshold.',
    image: '/images/detail-craft.jpg',
    active: true,
  },
  {
    id: 'srv-kitchen-bath',
    number: '04',
    name: 'Kitchen & Bath Detail',
    basePrice: 185,
    hours: '3 – 4 hrs',
    scope: 'Mineral descaling, brass care, glass polish & hood degreasing.',
    image: '/images/linen-texture.jpg',
    active: true,
  },
  {
    id: 'srv-post-reno',
    number: '05',
    name: 'Post-Renovation',
    basePrice: 360,
    hours: '6 – 8 hrs',
    scope: 'Multi-pass HEPA fine drywall dust removal & fixture reveal.',
    image: '/images/kitchen-clean.jpg',
    active: true,
  },
]

const DEFAULT_DB = {
  site: DEFAULT_SITE,
  pricingRules: DEFAULT_PRICING_RULES,
  principles: DEFAULT_PRINCIPLES,
  results: DEFAULT_RESULTS,
  services: DEFAULT_SERVICES,
  team: DEFAULT_TEAM,
  testimonials: DEFAULT_TESTIMONIALS,
  images: DEFAULT_IMAGES,
  bookings: [
    {
      id: 'VH-1042',
      name: 'Claire Mercer',
      email: 'claire.mercer@example.com',
      service: 'Recurring Sanctuary',
      size: '2–3 Bedrooms',
      frequency: 'Biweekly (-15%)',
      date: '2026-12-17',
      estimate: 189,
      status: 'Confirmed',
      specialist: 'Elena Morales',
      notes: 'Honed travertine kitchen island — use pH-neutral stone formula only.',
      createdAt: '2026-12-12T09:15:00.000Z',
    },
    {
      id: 'VH-1043',
      name: 'Hannah Patel',
      email: 'hannah.p@example.com',
      service: 'Post-Renovation',
      size: '4+ Bedrooms',
      frequency: 'One-Time',
      date: '2026-12-18',
      estimate: 630,
      status: 'Pending',
      specialist: 'Marcus Vance',
      notes: 'New white oak millwork & kitchen hood installation complete; HEPA pass requested.',
      createdAt: '2026-12-13T14:30:00.000Z',
    },
    {
      id: 'VH-1044',
      name: 'David Chen',
      email: 'd.chen@example.com',
      service: 'Signature Deep Clean',
      size: '2–3 Bedrooms',
      frequency: 'One-Time',
      date: '2026-12-16',
      estimate: 324,
      status: 'In Progress',
      specialist: 'Nadia Lin',
      notes: 'Side gate code #4419; golden retriever is friendly.',
      createdAt: '2026-12-11T16:40:00.000Z',
    },
    {
      id: 'VH-1045',
      name: 'Sofia Alvarez',
      email: 'sofia.alvarez@example.com',
      service: 'Move-In & Move-Out',
      size: 'Studio / 1 Bed',
      frequency: 'One-Time',
      date: '2026-12-10',
      estimate: 310,
      status: 'Completed',
      specialist: 'Elena Morales',
      notes: 'Keys left in lockbox; final landlord walk-through passed.',
      createdAt: '2026-12-08T11:05:00.000Z',
    },
  ],
  subscribers: [
    {
      id: 'sub-1',
      email: 'claire.mercer@example.com',
      source: 'Footer Care Guide',
      createdAt: '2026-12-10T10:12:00.000Z',
    },
    {
      id: 'sub-2',
      email: 'architect.monroe@example.com',
      source: 'Footer Care Guide',
      createdAt: '2026-12-11T18:45:00.000Z',
    },
  ],
}

let writeQueue = Promise.resolve()

function hydrateDbShape(rawDb) {
  const db = rawDb && typeof rawDb === 'object' ? rawDb : {}
  db.site = { ...DEFAULT_SITE, ...(db.site || {}) }
  db.pricingRules = {
    sizes:
      Array.isArray(db.pricingRules?.sizes) && db.pricingRules.sizes.length
        ? db.pricingRules.sizes
        : structuredClone(DEFAULT_PRICING_RULES.sizes),
    frequencies:
      Array.isArray(db.pricingRules?.frequencies) && db.pricingRules.frequencies.length
        ? db.pricingRules.frequencies
        : structuredClone(DEFAULT_PRICING_RULES.frequencies),
  }
  db.principles =
    Array.isArray(db.principles) && db.principles.length
      ? db.principles
      : structuredClone(DEFAULT_PRINCIPLES)
  db.results =
    Array.isArray(db.results) && db.results.length
      ? db.results
      : structuredClone(DEFAULT_RESULTS)
  db.services = Array.isArray(db.services)
    ? db.services.map((s, idx) => ({
        image: DEFAULT_SERVICES[idx]?.image || '/images/kitchen-clean.jpg',
        ...s,
      }))
    : structuredClone(DEFAULT_SERVICES)
  db.team =
    Array.isArray(db.team) && db.team.length ? db.team : structuredClone(DEFAULT_TEAM)
  db.testimonials =
    Array.isArray(db.testimonials) && db.testimonials.length
      ? db.testimonials
      : structuredClone(DEFAULT_TESTIMONIALS)
  db.images =
    Array.isArray(db.images) && db.images.length
      ? db.images.map((img, i) => ({
          id: String(img.id || `img-${i + 1}`),
          label: String(img.label || `Image ${i + 1}`),
          url: String(img.url || ''),
        })).filter((img) => img.url)
      : structuredClone(DEFAULT_IMAGES)
  db.bookings = Array.isArray(db.bookings) ? db.bookings : []
  db.subscribers = Array.isArray(db.subscribers) ? db.subscribers : []
  delete db.specialists
  return db
}

async function ensureDb() {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(DB_FILE)
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8')
  }
}

async function readDb() {
  await ensureDb()
  const raw = await fs.readFile(DB_FILE, 'utf8')
  return hydrateDbShape(JSON.parse(raw))
}

function mutateDb(mutator) {
  const next = writeQueue.then(async () => {
    const db = await readDb()
    const result = await mutator(db)
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8')
    return result
  })
  writeQueue = next.catch(() => {})
  return next
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

async function parseJsonBody(req) {
  const chunks = []
  let totalLength = 0
  for await (const chunk of req) {
    totalLength += chunk.length
    if (totalLength > 1024 * 1024) {
      throw new Error('Request payload too large')
    }
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  return JSON.parse(raw)
}

function normalizeLabel(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replaceAll('–', '-')
}

function computeEstimate(db, serviceName, sizeLabel, freqLabel) {
  const svc = db.services.find((s) => s.name === serviceName) || db.services[0]
  const base = svc ? Number(svc.basePrice) : 240
  const sizeObj = db.pricingRules.sizes.find(
    (item) => normalizeLabel(item.label) === normalizeLabel(sizeLabel)
  )
  const freqObj = db.pricingRules.frequencies.find(
    (item) => normalizeLabel(item.label) === normalizeLabel(freqLabel)
  )
  const sizeMult = sizeObj ? Number(sizeObj.multiplier) : 1
  const freqMult = freqObj ? Number(freqObj.multiplier) : 1
  return Math.round(base * sizeMult * freqMult)
}

function buildStats(db) {
  const totalBookings = db.bookings.length
  const pendingBookings = db.bookings.filter((b) => b.status === 'Pending').length
  const activeBookings = db.bookings.filter(
    (b) => b.status === 'Confirmed' || b.status === 'In Progress'
  ).length
  const projectedRevenue = db.bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (Number(b.estimate) || 0), 0)
  const activeServices = db.services.filter((s) => s.active).length
  const subscriberCount = db.subscribers.length

  return {
    totalBookings,
    pendingBookings,
    activeBookings,
    projectedRevenue,
    activeServices,
    subscriberCount,
  }
}

async function handleApi(req, res, url) {
  const pathname = url.pathname
  const method = req.method || 'GET'

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, service: 'vera-home-node' })
    }

    // Public site hydration payload
    if (method === 'GET' && pathname === '/api/site') {
      const db = await readDb()
      return sendJson(res, 200, {
        site: db.site,
        pricingRules: db.pricingRules,
        principles: db.principles,
        results: db.results,
        services: db.services.filter((s) => s.active),
        team: db.team.filter((t) => t.active),
        testimonials: db.testimonials.filter((r) => r.active),
      })
    }

    // Full Admin Studio payload
    if (method === 'GET' && pathname === '/api/dashboard') {
      const db = await readDb()
      const specialistNames = [
        ...db.team.map((t) => t.name),
        'Unassigned',
      ]
      return sendJson(res, 200, {
        stats: buildStats(db),
        site: db.site,
        pricingRules: db.pricingRules,
        principles: db.principles,
        results: db.results,
        services: db.services,
        team: db.team,
        testimonials: db.testimonials,
        images: db.images,
        bookings: db.bookings,
        subscribers: db.subscribers,
        specialists: [...new Set(specialistNames)],
        availableImages: db.images,
      })
    }

    // Site Settings & Copy
    if (method === 'PATCH' && pathname === '/api/site') {
      const body = await parseJsonBody(req)
      const site = await mutateDb((db) => {
        for (const key of Object.keys(DEFAULT_SITE)) {
          if (typeof body[key] === 'string') {
            db.site[key] = body[key].trim()
          }
        }
        return db.site
      })
      return sendJson(res, 200, { site })
    }

    if (method === 'POST' && pathname === '/api/site/reset') {
      const site = await mutateDb((db) => {
        db.site = structuredClone(DEFAULT_SITE)
        db.principles = structuredClone(DEFAULT_PRINCIPLES)
        db.results = structuredClone(DEFAULT_RESULTS)
        return db.site
      })
      return sendJson(res, 200, { site })
    }

    // Pricing Rules (Sizes & Frequencies)
    if (method === 'PUT' && pathname === '/api/pricing-rules') {
      const body = await parseJsonBody(req)
      const pricingRules = await mutateDb((db) => {
        if (Array.isArray(body.sizes) && body.sizes.length) {
          db.pricingRules.sizes = body.sizes
            .map((s, i) => ({
              id: String(s.id || `size-${i + 1}`),
              label: String(s.label || '').trim(),
              multiplier: Number(s.multiplier) || 1,
            }))
            .filter((s) => s.label)
        }
        if (Array.isArray(body.frequencies) && body.frequencies.length) {
          db.pricingRules.frequencies = body.frequencies
            .map((f, i) => ({
              id: String(f.id || `freq-${i + 1}`),
              label: String(f.label || '').trim(),
              multiplier: Number(f.multiplier) || 1,
            }))
            .filter((f) => f.label)
        }
        return db.pricingRules
      })
      return sendJson(res, 200, { pricingRules })
    }

    // Principles
    if (pathname.startsWith('/api/principles/') && method === 'PATCH') {
      const id = decodeURIComponent(pathname.slice('/api/principles/'.length))
      const body = await parseJsonBody(req)
      const updated = await mutateDb((db) => {
        const item = db.principles.find((p) => p.id === id)
        if (!item) return null
        if (typeof body.label === 'string') item.label = body.label.trim()
        if (typeof body.title === 'string') item.title = body.title.trim()
        if (typeof body.description === 'string') item.description = body.description.trim()
        if (typeof body.image === 'string' && body.image.trim()) item.image = body.image.trim()
        return item
      })
      if (!updated) return sendJson(res, 404, { error: 'Principle not found.' })
      return sendJson(res, 200, { principle: updated })
    }

    // Results Tiles
    if (pathname.startsWith('/api/results/') && method === 'PATCH') {
      const id = decodeURIComponent(pathname.slice('/api/results/'.length))
      const body = await parseJsonBody(req)
      const updated = await mutateDb((db) => {
        const item = db.results.find((r) => r.id === id)
        if (!item) return null
        if (typeof body.badge === 'string') item.badge = body.badge.trim()
        if (typeof body.title === 'string') item.title = body.title.trim()
        if (typeof body.image === 'string' && body.image.trim()) item.image = body.image.trim()
        return item
      })
      if (!updated) return sendJson(res, 404, { error: 'Result tile not found.' })
      return sendJson(res, 200, { result: updated })
    }

    // Bookings
    if (method === 'GET' && pathname === '/api/bookings') {
      const db = await readDb()
      const statusFilter = url.searchParams.get('status')
      const query = (url.searchParams.get('q') || '').trim().toLowerCase()

      let items = db.bookings
      if (statusFilter && statusFilter !== 'All') {
        items = items.filter((b) => b.status === statusFilter)
      }
      if (query) {
        items = items.filter(
          (b) =>
            b.name.toLowerCase().includes(query) ||
            b.email.toLowerCase().includes(query) ||
            b.service.toLowerCase().includes(query) ||
            b.id.toLowerCase().includes(query)
        )
      }
      return sendJson(res, 200, { bookings: items })
    }

    if (method === 'POST' && pathname === '/api/bookings') {
      const body = await parseJsonBody(req)
      const name = String(body.name || '').trim()
      const email = String(body.email || '').trim()
      const service = String(body.service || 'Signature Deep Clean').trim()
      const size = String(body.size || '2–3 Bedrooms').trim()
      const frequency = String(body.frequency || 'One-Time').trim()
      const date = String(body.date || '').trim()
      const notes = String(body.notes || '').trim()
      const specialist = String(body.specialist || 'Unassigned').trim()
      const status = VALID_STATUSES.includes(body.status) ? body.status : 'Pending'

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !date) {
        return sendJson(res, 400, {
          error: 'Name, valid email, and preferred date are required.',
        })
      }

      const booking = await mutateDb((db) => {
        const nextNum = 1046 + db.bookings.length
        const customEstimate = Number(body.estimate)
        const item = {
          id: `VH-${nextNum}-${crypto.randomBytes(1).toString('hex').toUpperCase()}`,
          name,
          email,
          service,
          size,
          frequency,
          date,
          estimate:
            Number.isFinite(customEstimate) && customEstimate > 0
              ? Math.round(customEstimate)
              : computeEstimate(db, service, size, frequency),
          status,
          specialist,
          notes,
          createdAt: new Date().toISOString(),
        }
        db.bookings.unshift(item)
        return item
      })

      return sendJson(res, 201, { booking })
    }

    if (pathname.startsWith('/api/bookings/')) {
      const id = decodeURIComponent(pathname.slice('/api/bookings/'.length))
      if (!id) return sendJson(res, 400, { error: 'Booking ID required.' })

      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const item = db.bookings.find((b) => b.id === id)
          if (!item) return null
          if (typeof body.name === 'string' && body.name.trim()) item.name = body.name.trim()
          if (typeof body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
            item.email = body.email.trim()
          }
          if (typeof body.service === 'string' && body.service.trim()) item.service = body.service.trim()
          if (typeof body.size === 'string' && body.size.trim()) item.size = body.size.trim()
          if (typeof body.frequency === 'string' && body.frequency.trim()) {
            item.frequency = body.frequency.trim()
          }
          if (body.status && VALID_STATUSES.includes(body.status)) item.status = body.status
          if (typeof body.specialist === 'string') item.specialist = body.specialist.trim() || 'Unassigned'
          if (typeof body.notes === 'string') item.notes = body.notes.trim()
          if (typeof body.date === 'string' && body.date.trim()) item.date = body.date.trim()
          if (body.recalculateEstimate) {
            item.estimate = computeEstimate(db, item.service, item.size, item.frequency)
          } else if (Number.isFinite(Number(body.estimate)) && Number(body.estimate) > 0) {
            item.estimate = Math.round(Number(body.estimate))
          }
          return item
        })
        if (!updated) return sendJson(res, 404, { error: 'Booking not found.' })
        return sendJson(res, 200, { booking: updated })
      }

      if (method === 'DELETE') {
        const deleted = await mutateDb((db) => {
          const idx = db.bookings.findIndex((b) => b.id === id)
          if (idx === -1) return false
          db.bookings.splice(idx, 1)
          return true
        })
        if (!deleted) return sendJson(res, 404, { error: 'Booking not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    // Services
    if (method === 'GET' && pathname === '/api/services') {
      const db = await readDb()
      return sendJson(res, 200, { services: db.services })
    }

    if (method === 'POST' && pathname === '/api/services') {
      const body = await parseJsonBody(req)
      const name = String(body.name || '').trim()
      const basePrice = Number(body.basePrice)
      const hours = String(body.hours || '3 – 4 hrs').trim()
      const scope = String(body.scope || '').trim()
      const image = String(body.image || '/images/kitchen-clean.jpg').trim()

      if (!name || !Number.isFinite(basePrice) || basePrice <= 0) {
        return sendJson(res, 400, { error: 'Valid service name and base price are required.' })
      }

      const service = await mutateDb((db) => {
        const num = String(body.number || db.services.length + 1).padStart(2, '0')
        const created = {
          id: `srv-${crypto.randomBytes(3).toString('hex')}`,
          number: num,
          name,
          basePrice: Math.round(basePrice),
          hours,
          scope,
          image,
          active: true,
        }
        db.services.push(created)
        return created
      })
      return sendJson(res, 201, { service })
    }

    if (pathname.startsWith('/api/services/')) {
      const id = decodeURIComponent(pathname.slice('/api/services/'.length))
      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const svc = db.services.find((s) => s.id === id)
          if (!svc) return null
          if (typeof body.number === 'string' && body.number.trim()) svc.number = body.number.trim()
          if (typeof body.name === 'string' && body.name.trim()) svc.name = body.name.trim()
          if (Number.isFinite(Number(body.basePrice)) && Number(body.basePrice) > 0) {
            svc.basePrice = Math.round(Number(body.basePrice))
          }
          if (typeof body.hours === 'string' && body.hours.trim()) svc.hours = body.hours.trim()
          if (typeof body.scope === 'string') svc.scope = body.scope.trim()
          if (typeof body.image === 'string' && body.image.trim()) svc.image = body.image.trim()
          if (typeof body.active === 'boolean') svc.active = body.active
          return svc
        })
        if (!updated) return sendJson(res, 404, { error: 'Service not found.' })
        return sendJson(res, 200, { service: updated })
      }

      if (method === 'DELETE') {
        const deleted = await mutateDb((db) => {
          const idx = db.services.findIndex((s) => s.id === id)
          if (idx === -1) return false
          db.services.splice(idx, 1)
          return true
        })
        if (!deleted) return sendJson(res, 404, { error: 'Service not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    // Team / Specialists
    if (method === 'POST' && pathname === '/api/team') {
      const body = await parseJsonBody(req)
      const name = String(body.name || '').trim()
      const role = String(body.role || '').trim()
      const experience = String(body.experience || '').trim()
      const image = String(body.image || '/images/team-marcus.jpg').trim()
      if (!name || !role) {
        return sendJson(res, 400, { error: 'Specialist name and role are required.' })
      }
      const member = await mutateDb((db) => {
        const created = {
          id: `team-${crypto.randomBytes(3).toString('hex')}`,
          name,
          role,
          experience: experience || '5 Years',
          image,
          active: body.active !== false,
        }
        db.team.push(created)
        return created
      })
      return sendJson(res, 201, { member })
    }

    if (pathname.startsWith('/api/team/')) {
      const id = decodeURIComponent(pathname.slice('/api/team/'.length))
      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const member = db.team.find((m) => m.id === id)
          if (!member) return null
          if (typeof body.name === 'string' && body.name.trim()) member.name = body.name.trim()
          if (typeof body.role === 'string' && body.role.trim()) member.role = body.role.trim()
          if (typeof body.experience === 'string') member.experience = body.experience.trim()
          if (typeof body.image === 'string' && body.image.trim()) member.image = body.image.trim()
          if (typeof body.active === 'boolean') member.active = body.active
          return member
        })
        if (!updated) return sendJson(res, 404, { error: 'Specialist not found.' })
        return sendJson(res, 200, { member: updated })
      }

      if (method === 'DELETE') {
        const removed = await mutateDb((db) => {
          const idx = db.team.findIndex((m) => m.id === id)
          if (idx === -1) return false
          db.team.splice(idx, 1)
          return true
        })
        if (!removed) return sendJson(res, 404, { error: 'Specialist not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    // Testimonials
    if (method === 'POST' && pathname === '/api/testimonials') {
      const body = await parseJsonBody(req)
      const quote = String(body.quote || '').trim()
      const author = String(body.author || '').trim()
      const meta = String(body.meta || '').trim()
      if (!quote || !author) {
        return sendJson(res, 400, { error: 'Quote and author are required.' })
      }
      const review = await mutateDb((db) => {
        const created = {
          id: `rev-${crypto.randomBytes(3).toString('hex')}`,
          quote,
          author,
          meta: meta || 'Austin Residence',
          active: body.active !== false,
        }
        db.testimonials.unshift(created)
        return created
      })
      return sendJson(res, 201, { testimonial: review })
    }

    if (pathname.startsWith('/api/testimonials/')) {
      const id = decodeURIComponent(pathname.slice('/api/testimonials/'.length))
      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const rev = db.testimonials.find((r) => r.id === id)
          if (!rev) return null
          if (typeof body.quote === 'string' && body.quote.trim()) rev.quote = body.quote.trim()
          if (typeof body.author === 'string' && body.author.trim()) rev.author = body.author.trim()
          if (typeof body.meta === 'string') rev.meta = body.meta.trim()
          if (typeof body.active === 'boolean') rev.active = body.active
          return rev
        })
        if (!updated) return sendJson(res, 404, { error: 'Testimonial not found.' })
        return sendJson(res, 200, { testimonial: updated })
      }

      if (method === 'DELETE') {
        const removed = await mutateDb((db) => {
          const idx = db.testimonials.findIndex((r) => r.id === id)
          if (idx === -1) return false
          db.testimonials.splice(idx, 1)
          return true
        })
        if (!removed) return sendJson(res, 404, { error: 'Testimonial not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    // Images library
    if (method === 'GET' && pathname === '/api/images') {
      const db = await readDb()
      return sendJson(res, 200, { images: db.images })
    }

    if (method === 'POST' && pathname === '/api/images') {
      const body = await parseJsonBody(req)
      const label = String(body.label || '').trim()
      const imageUrl = String(body.url || '').trim()
      if (!label || !imageUrl) {
        return sendJson(res, 400, { error: 'Image label and URL are required.' })
      }
      const image = await mutateDb((db) => {
        const created = {
          id: `img-${crypto.randomBytes(3).toString('hex')}`,
          label,
          url: imageUrl,
        }
        db.images.push(created)
        return created
      })
      return sendJson(res, 201, { image })
    }

    if (pathname.startsWith('/api/images/')) {
      const id = decodeURIComponent(pathname.slice('/api/images/'.length))
      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const img = db.images.find((i) => i.id === id)
          if (!img) return null
          if (typeof body.label === 'string' && body.label.trim()) img.label = body.label.trim()
          if (typeof body.url === 'string' && body.url.trim()) img.url = body.url.trim()
          return img
        })
        if (!updated) return sendJson(res, 404, { error: 'Image not found.' })
        return sendJson(res, 200, { image: updated })
      }
      if (method === 'DELETE') {
        const removed = await mutateDb((db) => {
          const idx = db.images.findIndex((i) => i.id === id)
          if (idx === -1) return false
          db.images.splice(idx, 1)
          return true
        })
        if (!removed) return sendJson(res, 404, { error: 'Image not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    // Subscribers
    if (method === 'GET' && pathname === '/api/subscribers') {
      const db = await readDb()
      return sendJson(res, 200, { subscribers: db.subscribers })
    }

    if (method === 'POST' && pathname === '/api/subscribers') {
      const body = await parseJsonBody(req)
      const email = String(body.email || '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Valid email address is required.' })
      }

      const subscriber = await mutateDb((db) => {
        const existing = db.subscribers.find((s) => s.email.toLowerCase() === email)
        if (existing) return existing
        const item = {
          id: `sub-${crypto.randomBytes(3).toString('hex')}`,
          email,
          source: String(body.source || 'Footer Care Guide').trim(),
          createdAt: new Date().toISOString(),
        }
        db.subscribers.unshift(item)
        return item
      })
      return sendJson(res, 201, { subscriber })
    }

    if (pathname.startsWith('/api/subscribers/')) {
      const id = decodeURIComponent(pathname.slice('/api/subscribers/'.length))
      if (method === 'PATCH') {
        const body = await parseJsonBody(req)
        const updated = await mutateDb((db) => {
          const sub = db.subscribers.find((s) => s.id === id)
          if (!sub) return null
          if (typeof body.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
            sub.email = body.email.trim().toLowerCase()
          }
          if (typeof body.source === 'string' && body.source.trim()) {
            sub.source = body.source.trim()
          }
          return sub
        })
        if (!updated) return sendJson(res, 404, { error: 'Subscriber not found.' })
        return sendJson(res, 200, { subscriber: updated })
      }

      if (method === 'DELETE') {
        const removed = await mutateDb((db) => {
          const idx = db.subscribers.findIndex((s) => s.id === id)
          if (idx === -1) return false
          db.subscribers.splice(idx, 1)
          return true
        })
        if (!removed) return sendJson(res, 404, { error: 'Subscriber not found.' })
        return sendJson(res, 200, { ok: true })
      }
    }

    return sendJson(res, 404, { error: 'API route not found.' })
  } catch (err) {
    const status = err instanceof SyntaxError ? 400 : 500
    return sendJson(res, status, { error: err.message || 'Server error' })
  }
}

async function serveStatic(res, pathname) {
  let targetRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  if (pathname === '/admin' || pathname === '/admin/') {
    targetRel = 'admin.html'
  }

  const resolved = path.resolve(DIST_DIR, targetRel)
  if (!resolved.startsWith(path.resolve(DIST_DIR))) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }

  try {
    const stat = await fs.stat(resolved)
    if (stat.isFile()) {
      const ext = path.extname(resolved).toLowerCase()
      const data = await fs.readFile(resolved)
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': data.length,
      })
      res.end(data)
      return
    }
  } catch {
    // Fall through
  }

  if (pathname === '/admin' || pathname === '/admin/') {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Admin bundle not built yet. Run "npm run build" first.')
    return
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('Not found')
}

export async function startServer() {
  await ensureDb()

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`)
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url)
      return
    }
    await serveStatic(res, url.pathname)
  })

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Vera Home server running at http://127.0.0.1:${PORT}`)
    console.log(`Admin panel available at http://127.0.0.1:${PORT}/admin`)
  })

  return server
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)
if (isDirectRun) {
  startServer()
}
