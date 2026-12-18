import type { PostProps } from '../types/feed';

export const SEED_POSTS: PostProps[] = [
  {
    _id: 'dossier-himass-01',
    author: 'Himass',
    authorRole: 'Player',
    verified: true,
    matchTag: 'PGC-R14 · Erangel',
    timestamp: '2026-12-18 14:10',
    caption:
      'Uploaded 240fps overhead handcam POV synced millisecond-for-millisecond with server tick #48210. Mouse flick latency matches baseline LAN hardware telemetry with zero macro anomalies.',
    likes: 142,
    verifications: 29,
    shares: 48,
    liked: false,
    verifiedByMe: false,
  },
  {
    _id: 'dossier-tanvuu-02',
    author: 'TanVuu',
    authorRole: 'Player',
    verified: true,
    matchTag: 'PGC-R14 · Miramar',
    timestamp: '2026-12-18 14:22',
    caption:
      'Complete USB peripheral hardware hash dump and clean driver audit submitted prior to Round 14 restart. Audio comms confirm team callout occurred 1.4s before smoke spray.',
    likes: 118,
    verifications: 24,
    shares: 37,
    liked: false,
    verifiedByMe: false,
  },
  {
    _id: 'dossier-mod-03',
    author: 'S3T_IntegrityMod',
    authorRole: 'Moderator',
    verified: true,
    matchTag: 'AUDIT-PANEL · #JusticeForHimassTanVuu',
    timestamp: '2026-12-18 14:35',
    caption:
      'Independent community replay check completed: cross-referenced spectator fog-of-war replay bug with raw client demo files. Dossiers #01 and #02 marked verified pending final organizer review.',
    likes: 205,
    verifications: 53,
    shares: 91,
    liked: false,
    verifiedByMe: false,
  },
];
