import bcrypt from 'bcryptjs'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client'

const url = (process.env.DATABASE_URL ?? 'file:./dev.db').replace(/^file:/, '')
const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) })

const CITY_COORDS: Record<string, [number, number]> = {
  'Austin, TX': [30.2672, -97.7431],
  'Portland, OR': [45.5152, -122.6784],
  'Denver, CO': [39.7392, -104.9903],
  'New Orleans, LA': [29.9511, -90.0715],
  'Chicago, IL': [41.8781, -87.6298],
  'Nashville, TN': [36.1627, -86.7816],
}

function jitter([lat, lng]: [number, number], i: number): [number, number] {
  return [lat + i * 0.004, lng + i * 0.004]
}

async function main() {
  console.log('Clearing existing data...')
  await db.vote.deleteMany()
  await db.session.deleteMany()
  await db.trackStat.deleteMany()
  await db.voteTrendPoint.deleteMany()
  await db.sessionVolumePoint.deleteMany()
  await db.connectedCatalog.deleteMany()
  await db.queueEntry.deleteMany()
  await db.track.deleteMany()
  await db.catalogSync.deleteMany()
  await db.alert.deleteMany()
  await db.blacklistEntry.deleteMany()
  await db.invoice.deleteMany()
  await db.paymentMethod.deleteMany()
  await db.user.deleteMany()
  await db.instance.deleteMany()
  await db.clientAccount.deleteMany()
  await db.platformSettings.deleteMany()

  console.log('Seeding platform settings + admin user...')
  await db.platformSettings.create({
    data: { id: 1, defaultGeofenceRadiusMeters: 100, defaultSessionDurationHours: 4, adminName: 'Demo Admin' },
  })

  const adminPasswordHash = await bcrypt.hash('admin123', 10)
  await db.user.create({
    data: {
      email: 'admin@musiccrawd.app',
      passwordHash: adminPasswordHash,
      name: 'Demo Admin',
      role: 'ADMIN',
    },
  })

  console.log('Seeding client accounts...')
  const clientsData = [
    { slug: 'pulse', name: 'Pulse Fitness Group', contactEmail: 'ops@pulsefitness.com', plan: 'GROWTH', paymentStatus: 'PAID', nextPaymentDate: '2026-09-01', accountStatus: 'ACTIVE', createdAt: '2025-11-03', notes: '' },
    { slug: 'anchor', name: 'Anchor Cafe Co.', contactEmail: 'hello@anchorcafe.com', plan: 'STARTER', paymentStatus: 'PAID', nextPaymentDate: '2026-09-04', accountStatus: 'ACTIVE', createdAt: '2026-01-14', notes: '' },
    { slug: 'ironclad', name: 'Ironclad Gyms', contactEmail: 'billing@ironcladgyms.com', plan: 'GROWTH', paymentStatus: 'OVERDUE', nextPaymentDate: '2026-08-20', accountStatus: 'ACTIVE', createdAt: '2025-09-22', notes: 'Payment failed on the 8/20 renewal — card expired. Reached out to billing contact, awaiting updated card details before the account is auto-suspended.' },
    { slug: 'velvet', name: 'Velvet Lounge', contactEmail: 'manager@velvetlounge.com', plan: 'STARTER', paymentStatus: 'PAID', nextPaymentDate: '2026-09-09', accountStatus: 'ACTIVE', createdAt: '2026-02-27', notes: '' },
    { slug: 'summit', name: 'Summit Wellness Chain', contactEmail: 'it@summitwellness.com', plan: 'ENTERPRISE', paymentStatus: 'PAID', nextPaymentDate: '2026-09-01', accountStatus: 'ACTIVE', createdAt: '2025-06-10', notes: '' },
    { slug: 'brew', name: 'Brew & Barbell', contactEmail: 'owner@brewandbarbell.com', plan: 'STARTER', paymentStatus: 'FAILED', nextPaymentDate: '2026-08-05', accountStatus: 'SUSPENDED', createdAt: '2025-12-18', notes: 'Suspended after two consecutive failed charges. Instance is offline until payment is resolved.' },
    { slug: 'nova', name: 'Nova Coworking Lounge', contactEmail: 'front-desk@novacoworking.com', plan: 'STARTER', paymentStatus: 'PAID', nextPaymentDate: '2026-09-19', accountStatus: 'ACTIVE', createdAt: '2026-07-19', notes: '' },
  ] as const

  const clientIdBySlug: Record<string, string> = {}
  for (const c of clientsData) {
    const created = await db.clientAccount.create({
      data: {
        name: c.name,
        contactEmail: c.contactEmail,
        plan: c.plan,
        paymentStatus: c.paymentStatus,
        nextPaymentDate: new Date(c.nextPaymentDate),
        accountStatus: c.accountStatus,
        notes: c.notes,
        createdAt: new Date(c.createdAt),
      },
    })
    clientIdBySlug[c.slug] = created.id
  }

  console.log('Seeding invoices + payment methods...')
  const invoicesData = [
    { slug: 'pulse', amount: 149, date: '2026-08-01', status: 'PAID', plan: 'GROWTH' },
    { slug: 'pulse', amount: 149, date: '2026-07-01', status: 'PAID', plan: 'GROWTH' },
    { slug: 'anchor', amount: 49, date: '2026-08-04', status: 'PAID', plan: 'STARTER' },
    { slug: 'ironclad', amount: 149, date: '2026-08-20', status: 'FAILED', plan: 'GROWTH' },
    { slug: 'ironclad', amount: 149, date: '2026-07-20', status: 'PAID', plan: 'GROWTH' },
    { slug: 'velvet', amount: 49, date: '2026-08-09', status: 'PAID', plan: 'STARTER' },
    { slug: 'summit', amount: 399, date: '2026-08-01', status: 'PAID', plan: 'ENTERPRISE' },
    { slug: 'summit', amount: 399, date: '2026-07-01', status: 'PAID', plan: 'ENTERPRISE' },
    { slug: 'brew', amount: 49, date: '2026-07-05', status: 'FAILED', plan: 'STARTER' },
    { slug: 'brew', amount: 49, date: '2026-06-05', status: 'PAID', plan: 'STARTER' },
  ] as const
  for (const inv of invoicesData) {
    await db.invoice.create({
      data: {
        clientId: clientIdBySlug[inv.slug],
        amount: inv.amount,
        date: new Date(inv.date),
        status: inv.status,
        plan: inv.plan,
      },
    })
  }
  await db.paymentMethod.create({
    data: { clientId: clientIdBySlug.pulse, brand: 'visa', last4: '4242', expMonth: 11, expYear: 2027 },
  })

  console.log('Seeding demo client-owner logins...')
  const clientPasswordHash = await bcrypt.hash('client123', 10)
  await db.user.create({
    data: { email: 'owner@pulsefitness.com', passwordHash: clientPasswordHash, name: 'Pulse Fitness Owner', role: 'CLIENT', clientAccountId: clientIdBySlug.pulse },
  })
  await db.user.create({
    data: { email: 'owner@anchorcafe.com', passwordHash: clientPasswordHash, name: 'Anchor Cafe Owner', role: 'CLIENT', clientAccountId: clientIdBySlug.anchor },
  })

  console.log('Seeding instances...')
  const instancesData = [
    { slug: 'pulse-downtown', name: 'Pulse Fitness — Downtown', clientSlug: 'pulse', city: 'Austin, TX', engineStatus: 'ACTIVE', geofenceRadiusMeters: 100, allowedGenres: ['House', 'Pop', 'Hip-Hop', 'Top 40'], bpmMin: 96, bpmMax: 128, energyMin: 50, energyMax: 90 },
    { slug: 'pulse-uptown', name: 'Pulse Fitness — Uptown', clientSlug: 'pulse', city: 'Austin, TX', engineStatus: 'ACTIVE', geofenceRadiusMeters: 80, allowedGenres: ['House', 'Techno', 'Pop'], bpmMin: 100, bpmMax: 132, energyMin: 55, energyMax: 95 },
    { slug: 'pulse-eastside', name: 'Pulse Fitness — Eastside', clientSlug: 'pulse', city: 'Austin, TX', engineStatus: 'OFFLINE', geofenceRadiusMeters: 100, allowedGenres: ['House', 'Pop', 'Hip-Hop'], bpmMin: 96, bpmMax: 128, energyMin: 50, energyMax: 90 },
    { slug: 'anchor-main', name: 'Anchor Cafe — Main St', clientSlug: 'anchor', city: 'Portland, OR', engineStatus: 'ACTIVE', geofenceRadiusMeters: 60, allowedGenres: ['Indie', 'Jazz', 'Lo-Fi'], bpmMin: 70, bpmMax: 110, energyMin: 20, energyMax: 60 },
    { slug: 'ironclad-central', name: 'Ironclad Gyms — Central', clientSlug: 'ironclad', city: 'Denver, CO', engineStatus: 'IDLE', geofenceRadiusMeters: 90, allowedGenres: ['Hip-Hop', 'House', 'Trap'], bpmMin: 100, bpmMax: 140, energyMin: 60, energyMax: 100 },
    { slug: 'ironclad-north', name: 'Ironclad Gyms — North', clientSlug: 'ironclad', city: 'Denver, CO', engineStatus: 'ACTIVE', geofenceRadiusMeters: 90, allowedGenres: ['Hip-Hop', 'House', 'Trap'], bpmMin: 100, bpmMax: 140, energyMin: 60, energyMax: 100 },
    { slug: 'velvet-main', name: 'Velvet Lounge', clientSlug: 'velvet', city: 'New Orleans, LA', engineStatus: 'ACTIVE', geofenceRadiusMeters: 70, allowedGenres: ['R&B', 'Jazz', 'Deep House'], bpmMin: 85, bpmMax: 120, energyMin: 30, energyMax: 75 },
    { slug: 'summit-riverside', name: 'Summit Wellness — Riverside', clientSlug: 'summit', city: 'Chicago, IL', engineStatus: 'ACTIVE', geofenceRadiusMeters: 110, allowedGenres: ['Pop', 'House', 'Top 40'], bpmMin: 95, bpmMax: 130, energyMin: 45, energyMax: 90 },
    { slug: 'summit-harbor', name: 'Summit Wellness — Harbor', clientSlug: 'summit', city: 'Chicago, IL', engineStatus: 'OFFLINE', geofenceRadiusMeters: 110, allowedGenres: ['Pop', 'House', 'Top 40'], bpmMin: 95, bpmMax: 130, energyMin: 45, energyMax: 90 },
    { slug: 'brew-flagship', name: 'Brew & Barbell — Flagship', clientSlug: 'brew', city: 'Nashville, TN', engineStatus: 'OFFLINE', geofenceRadiusMeters: 100, allowedGenres: ['Country', 'Hip-Hop', 'Rock'], bpmMin: 90, bpmMax: 135, energyMin: 40, energyMax: 90 },
  ] as const

  const instanceIdBySlug: Record<string, string> = {}
  const cityCounter: Record<string, number> = {}
  for (const inst of instancesData) {
    const i = (cityCounter[inst.city] = (cityCounter[inst.city] ?? 0) + 1)
    const [lat, lng] = jitter(CITY_COORDS[inst.city], i)
    const created = await db.instance.create({
      data: {
        name: inst.name,
        city: inst.city,
        clientId: clientIdBySlug[inst.clientSlug],
        lat,
        lng,
        geofenceRadiusMeters: inst.geofenceRadiusMeters,
        shareableSlug: inst.slug,
        engineStatus: inst.engineStatus,
        allowedGenres: JSON.stringify(inst.allowedGenres),
        bpmMin: inst.bpmMin,
        bpmMax: inst.bpmMax,
        energyMin: inst.energyMin,
        energyMax: inst.energyMax,
      },
    })
    instanceIdBySlug[inst.slug] = created.id
  }

  console.log('Seeding blacklist entries (Pulse Downtown)...')
  await db.blacklistEntry.createMany({
    data: [
      { instanceId: instanceIdBySlug['pulse-downtown'], type: 'ARTIST', name: 'Nightshade Collective' },
      { instanceId: instanceIdBySlug['pulse-downtown'], type: 'TRACK', name: 'Slow Burn', artist: 'Coral Static' },
      { instanceId: instanceIdBySlug['pulse-downtown'], type: 'ARTIST', name: 'Bassline Ritual' },
    ],
  })

  console.log('Seeding catalog syncs...')
  const catalogSyncData = [
    { slug: 'pulse-downtown', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 460, errorMessage: null, accountEmail: 'ops@pulsefitness.com' },
    { slug: 'pulse-uptown', provider: 'SPOTIFY', status: 'SYNCING', trackCount: 288, errorMessage: null, accountEmail: 'ops@pulsefitness.com' },
    { slug: 'pulse-eastside', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 460, errorMessage: null, accountEmail: 'ops@pulsefitness.com' },
    { slug: 'anchor-main', provider: 'YOUTUBE_MUSIC', status: 'ERROR', trackCount: 96, errorMessage: 'YouTube Music token expired — reconnect the account in Client Panel Settings to resume syncing.', accountEmail: 'hello@anchorcafe.com' },
    { slug: 'ironclad-central', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 512, errorMessage: null, accountEmail: 'billing@ironcladgyms.com' },
    { slug: 'ironclad-north', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 340, errorMessage: null, accountEmail: 'billing@ironcladgyms.com' },
    { slug: 'velvet-main', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 610, errorMessage: null, accountEmail: 'manager@velvetlounge.com' },
    { slug: 'summit-riverside', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 375, errorMessage: null, accountEmail: 'it@summitwellness.com' },
    { slug: 'summit-harbor', provider: 'SPOTIFY', status: 'SYNCED', trackCount: 290, errorMessage: null, accountEmail: 'it@summitwellness.com' },
    { slug: 'brew-flagship', provider: 'SPOTIFY', status: 'ERROR', trackCount: 0, errorMessage: 'Account suspended — catalog sync paused until the client\'s payment issue is resolved.', accountEmail: 'owner@brewandbarbell.com' },
  ] as const
  for (const cs of catalogSyncData) {
    await db.catalogSync.create({
      data: {
        instanceId: instanceIdBySlug[cs.slug],
        provider: cs.provider,
        status: cs.status,
        lastSyncedAt: new Date(),
        trackCount: cs.trackCount,
        errorMessage: cs.errorMessage,
        connected: cs.status !== 'ERROR',
        accountEmail: cs.accountEmail,
      },
    })
  }

  await db.connectedCatalog.createMany({
    data: [
      { instanceId: instanceIdBySlug['pulse-downtown'], name: 'Pulse Downtown — Workout Mix', trackCount: 340 },
      { instanceId: instanceIdBySlug['pulse-downtown'], name: 'Top 40 Now', trackCount: 120 },
    ],
  })

  console.log('Seeding shared track catalog...')
  const tracksData = [
    { slug: 'trk-golden-hour', title: 'Golden Hour', artist: 'Solstice Parade', genre: 'Pop', bpm: 118, energyScore: 72, albumArtUrl: '/album-art/golden-hour.jpg' },
    { slug: 'trk-neon-drift', title: 'Neon Drift', artist: 'Kilowatt Youth', genre: 'House', bpm: 124, energyScore: 80, albumArtUrl: '/album-art/neon-drift.jpg' },
    { slug: 'trk-overdrive', title: 'Overdrive', artist: 'Faultline', genre: 'Hip-Hop', bpm: 96, energyScore: 65, albumArtUrl: '/album-art/overdrive.jpg' },
    { slug: 'trk-late-checkout', title: 'Late Checkout', artist: 'Marina Low', genre: 'Pop', bpm: 110, energyScore: 58, albumArtUrl: '' },
    { slug: 'trk-runway-lights', title: 'Runway Lights', artist: 'Solstice Parade', genre: 'Top 40', bpm: 122, energyScore: 77, albumArtUrl: '/album-art/runway-lights.jpg' },
    { slug: 'trk-concrete-bloom', title: 'Concrete Bloom', artist: 'Halo Static', genre: 'House', bpm: 126, energyScore: 84, albumArtUrl: '/album-art/concrete-bloom.jpg' },
    { slug: 'trk-fast-forward', title: 'Fast Forward', artist: 'Kilowatt Youth', genre: 'Hip-Hop', bpm: 98, energyScore: 61, albumArtUrl: '' },
    { slug: 'trk-afterglow', title: 'Afterglow', artist: 'Marina Low', genre: 'Pop', bpm: 112, energyScore: 55, albumArtUrl: '' },
    { slug: 'trk-skyline-pulse', title: 'Skyline Pulse', artist: 'Faultline', genre: 'Top 40', bpm: 120, energyScore: 79, albumArtUrl: '' },
    { slug: 'trk-static-hallway', title: 'Static Hallway', artist: 'Coral Static', genre: 'Indie', bpm: 104, energyScore: 40, albumArtUrl: '' },
    { slug: 'trk-gray-commute', title: 'Gray Commute', artist: 'Nightshade Collective', genre: 'Indie', bpm: 90, energyScore: 35, albumArtUrl: '' },
    { slug: 'trk-low-battery', title: 'Low Battery', artist: 'Faultline', genre: 'Hip-Hop', bpm: 92, energyScore: 38, albumArtUrl: '' },
    { slug: 'trk-waiting-room', title: 'Waiting Room', artist: 'Marina Low', genre: 'Pop', bpm: 88, energyScore: 33, albumArtUrl: '' },
    { slug: 'trk-dead-air', title: 'Dead Air', artist: 'Halo Static', genre: 'Indie', bpm: 86, energyScore: 30, albumArtUrl: '' },
    { slug: 'trk-thousand-sunsets', title: 'The Sound of a Thousand Sunsets (Extended Midnight Rework)', artist: 'An Orchestra of Strangers featuring Halo Static', genre: 'Indie', bpm: 102, energyScore: 58, albumArtUrl: '/album-art/thousand-sunsets.jpg' },
    { slug: 'trk-static-bloom', title: 'Static Bloom', artist: 'Halo Static', genre: 'House', bpm: 121, energyScore: 78, albumArtUrl: '' },
    { slug: 'trk-low-tide', title: 'Low Tide', artist: 'Coral Static', genre: 'Deep House', bpm: 108, energyScore: 62, albumArtUrl: '' },
    { slug: 'trk-wire-and-bone', title: 'Wire & Bone', artist: 'Faultline', genre: 'House', bpm: 118, energyScore: 70, albumArtUrl: '' },
    { slug: 'trk-paper-planes', title: 'Paper Planes', artist: 'Kilowatt Youth', genre: 'Hip-Hop', bpm: 94, energyScore: 55, albumArtUrl: '' },
    { slug: 'trk-slow-fade', title: 'Slow Fade', artist: 'Marina Low', genre: 'Pop', bpm: 86, energyScore: 42, albumArtUrl: '' },
    { slug: 'trk-bitter-grounds', title: 'Bitter Grounds', artist: 'Porchlight', genre: 'Jazz', bpm: 82, energyScore: 45, albumArtUrl: '' },
    { slug: 'trk-rainy-window', title: 'Rainy Window', artist: 'Coral Static', genre: 'Indie', bpm: 78, energyScore: 38, albumArtUrl: '' },
    { slug: 'trk-espresso-line', title: 'Espresso Line', artist: 'Porchlight', genre: 'Jazz', bpm: 90, energyScore: 50, albumArtUrl: '' },
    { slug: 'trk-corner-table', title: 'Corner Table', artist: 'Marina Low', genre: 'Lo-Fi', bpm: 72, energyScore: 28, albumArtUrl: '' },
    { slug: 'trk-warm-mugs', title: 'Warm Mugs', artist: 'Halo Static', genre: 'Lo-Fi', bpm: 68, energyScore: 22, albumArtUrl: '' },
    { slug: 'trk-second-pour', title: 'Second Pour', artist: 'Coral Static', genre: 'Jazz', bpm: 75, energyScore: 30, albumArtUrl: '' },
    { slug: 'trk-grinder-song', title: 'Grinder Song', artist: 'Porchlight', genre: 'Lo-Fi', bpm: 65, energyScore: 20, albumArtUrl: '' },
    { slug: 'trk-iron-will', title: 'Iron Will', artist: 'Bassline Ritual', genre: 'Trap', bpm: 140, energyScore: 96, albumArtUrl: '' },
    { slug: 'trk-heavy-set', title: 'Heavy Set', artist: 'Kilowatt Youth', genre: 'Hip-Hop', bpm: 132, energyScore: 90, albumArtUrl: '' },
    { slug: 'trk-last-rep', title: 'Last Rep', artist: 'Faultline', genre: 'House', bpm: 128, energyScore: 85, albumArtUrl: '' },
    { slug: 'trk-chalk-dust', title: 'Chalk Dust', artist: 'Halo Static', genre: 'Trap', bpm: 124, energyScore: 78, albumArtUrl: '' },
    { slug: 'trk-cold-plate', title: 'Cold Plate', artist: 'Bassline Ritual', genre: 'Trap', bpm: 118, energyScore: 70, albumArtUrl: '' },
    { slug: 'trk-velvet-rope', title: 'Velvet Rope', artist: 'Marina Low', genre: 'R&B', bpm: 100, energyScore: 68, albumArtUrl: '' },
    { slug: 'trk-low-light', title: 'Low Light', artist: 'Coral Static', genre: 'Deep House', bpm: 106, energyScore: 64, albumArtUrl: '' },
    { slug: 'trk-second-round', title: 'Second Round', artist: 'Solstice Parade', genre: 'R&B', bpm: 96, energyScore: 60, albumArtUrl: '' },
    { slug: 'trk-smoke-signal', title: 'Smoke Signal', artist: 'Halo Static', genre: 'Jazz', bpm: 84, energyScore: 48, albumArtUrl: '' },
    { slug: 'trk-after-hours', title: 'After Hours', artist: 'Faultline', genre: 'Deep House', bpm: 112, energyScore: 66, albumArtUrl: '' },
    { slug: 'trk-back-booth', title: 'Back Booth', artist: 'Marina Low', genre: 'R&B', bpm: 88, energyScore: 40, albumArtUrl: '' },
    { slug: 'trk-house-pour', title: 'House Pour', artist: 'Coral Static', genre: 'Deep House', bpm: 102, energyScore: 58, albumArtUrl: '' },
    { slug: 'trk-last-call', title: 'Last Call', artist: 'Kilowatt Youth', genre: 'R&B', bpm: 80, energyScore: 34, albumArtUrl: '' },
    { slug: 'trk-nightcap', title: 'Nightcap', artist: 'Halo Static', genre: 'Jazz', bpm: 76, energyScore: 25, albumArtUrl: '' },
  ] as const

  const trackIdBySlug: Record<string, string> = {}
  for (const t of tracksData) {
    const created = await db.track.create({
      data: {
        title: t.title,
        artist: t.artist,
        genre: t.genre,
        bpm: t.bpm,
        energyScore: t.energyScore,
        albumArtUrl: t.albumArtUrl,
        durationSeconds: 180 + Math.round(t.bpm * 0.4),
      },
    })
    trackIdBySlug[t.slug] = created.id
  }

  console.log('Seeding live queues (with score breakdowns)...')
  type QueueRow = { slug: string; score: number; voteScore: number; historyScore: number; ruleFitScore: number }
  const queues: Record<string, QueueRow[]> = {
    'pulse-downtown': [
      { slug: 'trk-golden-hour', score: 91, voteScore: 94, historyScore: 88, ruleFitScore: 92 },
      { slug: 'trk-neon-drift', score: 87, voteScore: 90, historyScore: 82, ruleFitScore: 89 },
      { slug: 'trk-concrete-bloom', score: 84, voteScore: 85, historyScore: 83, ruleFitScore: 84 },
      { slug: 'trk-skyline-pulse', score: 79, voteScore: 76, historyScore: 81, ruleFitScore: 80 },
      { slug: 'trk-runway-lights', score: 74, voteScore: 71, historyScore: 78, ruleFitScore: 73 },
      { slug: 'trk-overdrive', score: 68, voteScore: 63, historyScore: 70, ruleFitScore: 71 },
      { slug: 'trk-fast-forward', score: 62, voteScore: 58, historyScore: 65, ruleFitScore: 63 },
      { slug: 'trk-late-checkout', score: 55, voteScore: 49, historyScore: 60, ruleFitScore: 56 },
      { slug: 'trk-afterglow', score: 50, voteScore: 44, historyScore: 55, ruleFitScore: 51 },
    ],
    'pulse-uptown': [
      { slug: 'trk-afterglow', score: 88, voteScore: 92, historyScore: 84, ruleFitScore: 88 },
      { slug: 'trk-static-bloom', score: 80, voteScore: 79, historyScore: 82, ruleFitScore: 79 },
      { slug: 'trk-low-tide', score: 73, voteScore: 70, historyScore: 75, ruleFitScore: 74 },
      { slug: 'trk-wire-and-bone', score: 66, voteScore: 61, historyScore: 69, ruleFitScore: 68 },
      { slug: 'trk-paper-planes', score: 59, voteScore: 54, historyScore: 62, ruleFitScore: 61 },
      { slug: 'trk-slow-fade', score: 51, voteScore: 44, historyScore: 56, ruleFitScore: 53 },
    ],
    'pulse-eastside': [],
    'anchor-main': [
      { slug: 'trk-bitter-grounds', score: 82, voteScore: 85, historyScore: 80, ruleFitScore: 81 },
      { slug: 'trk-rainy-window', score: 76, voteScore: 74, historyScore: 77, ruleFitScore: 77 },
      { slug: 'trk-espresso-line', score: 69, voteScore: 65, historyScore: 71, ruleFitScore: 71 },
      { slug: 'trk-corner-table', score: 61, voteScore: 55, historyScore: 64, ruleFitScore: 64 },
      { slug: 'trk-warm-mugs', score: 54, voteScore: 47, historyScore: 58, ruleFitScore: 57 },
      { slug: 'trk-second-pour', score: 47, voteScore: 39, historyScore: 51, ruleFitScore: 51 },
      { slug: 'trk-grinder-song', score: 40, voteScore: 31, historyScore: 45, ruleFitScore: 44 },
    ],
    'ironclad-central': [
      { slug: 'trk-iron-will', score: 95, voteScore: 97, historyScore: 93, ruleFitScore: 95 },
      { slug: 'trk-heavy-set', score: 90, voteScore: 92, historyScore: 87, ruleFitScore: 91 },
      { slug: 'trk-last-rep', score: 85, voteScore: 83, historyScore: 86, ruleFitScore: 86 },
      { slug: 'trk-chalk-dust', score: 78, voteScore: 74, historyScore: 80, ruleFitScore: 80 },
      { slug: 'trk-cold-plate', score: 70, voteScore: 64, historyScore: 74, ruleFitScore: 72 },
    ],
    'ironclad-north': [
      { slug: 'trk-heavy-set', score: 88, voteScore: 90, historyScore: 85, ruleFitScore: 89 },
      { slug: 'trk-iron-will', score: 83, voteScore: 80, historyScore: 84, ruleFitScore: 85 },
      { slug: 'trk-chalk-dust', score: 75, voteScore: 71, historyScore: 77, ruleFitScore: 77 },
    ],
    'velvet-main': [
      { slug: 'trk-velvet-rope', score: 89, voteScore: 91, historyScore: 86, ruleFitScore: 90 },
      { slug: 'trk-low-light', score: 83, voteScore: 81, historyScore: 84, ruleFitScore: 84 },
      { slug: 'trk-second-round', score: 77, voteScore: 73, historyScore: 79, ruleFitScore: 79 },
      { slug: 'trk-smoke-signal', score: 71, voteScore: 66, historyScore: 74, ruleFitScore: 73 },
      { slug: 'trk-after-hours', score: 64, voteScore: 58, historyScore: 68, ruleFitScore: 66 },
      { slug: 'trk-back-booth', score: 57, voteScore: 50, historyScore: 61, ruleFitScore: 60 },
      { slug: 'trk-house-pour', score: 50, voteScore: 42, historyScore: 55, ruleFitScore: 53 },
      { slug: 'trk-last-call', score: 43, voteScore: 34, historyScore: 48, ruleFitScore: 47 },
      { slug: 'trk-nightcap', score: 36, voteScore: 26, historyScore: 41, ruleFitScore: 41 },
    ],
    'summit-riverside': [],
    'summit-harbor': [],
    'brew-flagship': [],
  }

  for (const [instSlug, rows] of Object.entries(queues)) {
    let position = 0
    for (const row of rows) {
      await db.queueEntry.create({
        data: {
          instanceId: instanceIdBySlug[instSlug],
          trackId: trackIdBySlug[row.slug],
          position,
          isCurrent: position === 0,
          score: row.score,
          voteScore: row.voteScore,
          historyScore: row.historyScore,
          ruleFitScore: row.ruleFitScore,
        },
      })
      if (position === 0) {
        await db.instance.update({ where: { id: instanceIdBySlug[instSlug] }, data: { currentTrackId: trackIdBySlug[row.slug] } })
      }
      position += 1
    }
  }

  console.log('Seeding alerts (Client Panel)...')
  await db.alert.createMany({
    data: [
      {
        instanceId: instanceIdBySlug['pulse-downtown'],
        severity: 'WARNING',
        message: 'The 100m geofence radius appears to overlap the shared parking lot with the coffee shop next door — a few sessions have joined from cars idling outside rather than inside the gym. Consider narrowing the radius to 60–70m if this keeps happening.',
      },
      {
        instanceId: instanceIdBySlug['pulse-downtown'],
        severity: 'INFO',
        message: '3 tracks were skipped this week for falling outside the BPM range.',
      },
      {
        instanceId: instanceIdBySlug['pulse-eastside'],
        severity: 'CRITICAL',
        message: 'Instance has been offline for 6 days — no active sessions recently.',
      },
    ],
  })

  console.log('Seeding track stats (like/dislike tallies)...')
  const trackStatsData: Record<string, { slug: string; likes: number; dislikes: number }[]> = {
    'pulse-downtown': [
      { slug: 'trk-golden-hour', likes: 412, dislikes: 18 },
      { slug: 'trk-concrete-bloom', likes: 389, dislikes: 24 },
      { slug: 'trk-neon-drift', likes: 371, dislikes: 29 },
      { slug: 'trk-skyline-pulse', likes: 344, dislikes: 21 },
      { slug: 'trk-runway-lights', likes: 318, dislikes: 33 },
      { slug: 'trk-overdrive', likes: 180, dislikes: 60 },
      { slug: 'trk-fast-forward', likes: 150, dislikes: 70 },
      { slug: 'trk-late-checkout', likes: 120, dislikes: 90 },
      { slug: 'trk-afterglow', likes: 100, dislikes: 95 },
      { slug: 'trk-static-hallway', likes: 42, dislikes: 198 },
      { slug: 'trk-gray-commute', likes: 55, dislikes: 171 },
      { slug: 'trk-low-battery', likes: 61, dislikes: 149 },
      { slug: 'trk-waiting-room', likes: 74, dislikes: 132 },
      { slug: 'trk-dead-air', likes: 88, dislikes: 120 },
      { slug: 'trk-thousand-sunsets', likes: 64, dislikes: 52 },
    ],
  }
  for (const [instSlug, rows] of Object.entries(trackStatsData)) {
    for (const r of rows) {
      await db.trackStat.create({
        data: { instanceId: instanceIdBySlug[instSlug], trackId: trackIdBySlug[r.slug], likes: r.likes, dislikes: r.dislikes },
      })
    }
  }
  // Light default stats for every other instance's queued tracks, proportional to score.
  for (const [instSlug, rows] of Object.entries(queues)) {
    if (trackStatsData[instSlug]) continue
    for (const row of rows) {
      const likes = Math.round(row.score * 3.2)
      const dislikes = Math.round((100 - row.score) * 0.9)
      await db.trackStat.upsert({
        where: { instanceId_trackId: { instanceId: instanceIdBySlug[instSlug], trackId: trackIdBySlug[row.slug] } },
        create: { instanceId: instanceIdBySlug[instSlug], trackId: trackIdBySlug[row.slug], likes, dislikes },
        update: {},
      })
    }
  }

  console.log('Seeding vote trend + session volume history...')
  // Anchored to "today" (whenever the seed actually runs) rather than a fixed calendar
  // date, so the last-14/last-30-day windows on the Analytics and Voting Stats pages are
  // always fully populated instead of half-empty depending on when this script runs.
  function daysAgoDate(n: number) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - n)
    return d
  }

  const pulseDowntownVoteTrend = [
    [612, 84], [588, 91], [705, 77], [540, 102],
    [621, 88], [674, 79], [730, 68], [812, 73],
    [690, 95], [655, 101], [720, 82], [748, 76],
    [803, 69], [512, 58],
  ] as const
  const pulseDowntownSessionVolume = [
    210, 198, 245, 187, 220, 238, 262, 290, 251, 233, 260, 268, 284, 176,
  ] as const

  for (const [i, [likes, dislikes]] of pulseDowntownVoteTrend.entries()) {
    await db.voteTrendPoint.create({
      data: { instanceId: instanceIdBySlug['pulse-downtown'], date: daysAgoDate(13 - i), likes, dislikes },
    })
  }
  for (const [i, sessions] of pulseDowntownSessionVolume.entries()) {
    await db.sessionVolumePoint.create({
      data: { instanceId: instanceIdBySlug['pulse-downtown'], date: daysAgoDate(13 - i), sessions },
    })
  }

  // Light synthetic 14-day history for every other instance, scaled by queue size / activity.
  // Each instance gets a distinct deterministic size/phase so totals don't collide across instances.
  function hashSlug(slug: string) {
    let h = 0
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0
    return h
  }
  for (const inst of instancesData) {
    if (inst.slug === 'pulse-downtown') continue
    const scale = inst.engineStatus === 'OFFLINE' ? 0 : inst.engineStatus === 'IDLE' ? 0.3 : 1
    const hash = hashSlug(inst.slug)
    const sizeFactor = 0.6 + (hash % 100) / 100 // ~0.6 - 1.6x, distinct per instance
    const phase = (hash % 10) / 10 // 0 - 0.9, distinct wave offset per instance
    for (let i = 0; i < 14; i++) {
      const date = daysAgoDate(13 - i)
      const likes = Math.round(scale * sizeFactor * (150 + 40 * Math.sin(i / 2 + phase) + i * 4))
      const dislikes = Math.round(likes * 0.12)
      const sessions = Math.round(scale * sizeFactor * (60 + 15 * Math.sin(i / 2 + phase) + i * 2))
      await db.voteTrendPoint.create({ data: { instanceId: instanceIdBySlug[inst.slug], date, likes, dislikes } })
      await db.sessionVolumePoint.create({ data: { instanceId: instanceIdBySlug[inst.slug], date, sessions } })
    }
  }

  console.log('Seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
