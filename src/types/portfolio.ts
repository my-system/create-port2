export type Locale = 'en' | 'id';

export type ProjectCategory = 'all' | 'product-cro' | 'data-bi' | 'creative-webgl';

export type ActId = 'act-01' | 'act-02' | 'act-03' | 'act-05';

export type ProjectVisualKey =
  | 'gargantua-3d'
  | 'antariksa-gate'
  | 'advan-air'
  | 'zero-hour'
  | 'waroeng-kopi'
  | 'lunara-parfum'
  | 'anime-vn'
  | 'ccve-engine';

export interface LocalizedText {
  en: string;
  id: string;
}

export interface ProjectDossier {
  brief: LocalizedText;
  loadout: LocalizedText;
  obstacle: LocalizedText;
  outcome: LocalizedText;
}

export interface ProjectItem {
  id: string;
  sceneNumber: string; // e.g. "SCENE 01"
  shortIndex: string; // e.g. "01"
  frameCode: string; // e.g. "35A"
  timecode: string; // e.g. "00:04:12:08"
  title: string;
  shortLabel: LocalizedText;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: LocalizedText;
  year: string;
  role: LocalizedText;
  summary: LocalizedText;
  metric: LocalizedText;
  stack: string[];
  thumbnailUrl: string;
  videoUrl?: string;
  visualKey: ProjectVisualKey;
  ambientColor: string;
  liveUrl: string;
  sourceUrl: string;
  dossier: ProjectDossier;
}

export interface CapabilityItem {
  index: string;
  title: LocalizedText;
  disciplines: LocalizedText;
  detail: LocalizedText;
  deliverable: LocalizedText;
}

export interface CreditTimelineItem {
  period: string;
  role: LocalizedText;
  organization: LocalizedText;
  location: LocalizedText;
  creditTag: LocalizedText;
}

export interface DirectorNotePin {
  id: string;
  number: string; // "01".."05"
  anchorId: 'hero' | 'filmstrip' | 'works' | 'capabilities' | 'clapperboard';
  title: LocalizedText;
  category: LocalizedText;
  body: LocalizedText;
}
