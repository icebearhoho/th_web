import type { StoryProps } from '../types/feed';

export const SEED_STORIES: StoryProps[] = [
  {
    _id: 'story-himass-01',
    player: 'Himass',
    title: '240fps Handcam Sync',
    matchCode: 'PGC-R14',
    timestamp: '14:10',
    severity: 'verified',
    summary:
      'Overhead 240fps handcam clip aligned against server tick #48210 confirms natural wrist micro-correction with 0ms artificial snap.',
  },
  {
    _id: 'story-tanvuu-02',
    player: 'TanVuu',
    title: 'USB Checksum Audit',
    matchCode: 'PGC-R14',
    timestamp: '14:22',
    severity: 'verified',
    summary:
      'SHA-256 peripheral driver hash dump verified clean prior to Round 14 restart; zero unsigned HID processes running.',
  },
  {
    _id: 'story-mod-03',
    player: 'Moderator',
    title: 'Fog Replay Desync Bug',
    matchCode: 'DEMO-884',
    timestamp: '14:31',
    severity: 'critical',
    summary:
      'Spectator client smoke particle rendering diverged from live player POV by 1.2s — confirmed engine replay artifact, not wallhack.',
  },
  {
    _id: 'story-himass-04',
    player: 'Himass',
    title: 'Team Comms Timestamp',
    matchCode: 'PGC-R14',
    timestamp: '14:39',
    severity: 'update',
    summary:
      'Voice comms log shows teammate pinged ridge peek 1.4 seconds prior to pre-fire burst across Miramar compound.',
  },
  {
    _id: 'story-mod-05',
    player: 'Moderator',
    title: 'Organizer Appeal Docket',
    matchCode: 'CASE-2026',
    timestamp: '14:46',
    severity: 'update',
    summary:
      'Community dossier package #01-#03 compiled with immutable timestamps and forwarded to tournament integrity panel.',
  },
];
