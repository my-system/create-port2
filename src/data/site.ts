import type { CapabilityItem, CreditTimelineItem, DirectorNotePin } from '../types/portfolio';

export const SITE_META = {
  brand: 'YUSUF',
  fullName: 'Yusuf, B.Stat',
  email: 'yusufdarwis097@gmail.com',
  location: 'Palu, Indonesia',
  links: {
    fastwork: 'https://fastwork.id/',
    github: 'https://github.com/my-system/',
    linkedin: 'https://www.linkedin.com/in/yusuf-s-stat-41420931a/',
    email: 'mailto:yusufdarwis097@gmail.com',
  },
  portraitPaths: ['/images/yusuf-portrait.webp', '/images/yusuf-portrait.jpg'],
};

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: {
      en: 'UI/UX Design & CRO Architecture',
      id: 'Desain UI/UX & Arsitektur CRO',
    },
    disciplines: {
      en: 'Figma Systems · D2C Storefronts · Conversion Audits',
      id: 'Sistem Desain Figma · Etalase D2C · Audit Konversi',
    },
    detail: {
      en: 'Editorial visual hierarchies engineered to reduce decision friction, sharpen perceived luxury, and lift checkout or lead-capture conversion.',
      id: 'Hierarki visual editorial yang dirancang untuk memangkas friksi keputusan, meningkatkan persepsi kemewahan, dan mendongkrak konversi checkout maupun prospek.',
    },
    deliverable: {
      en: 'Design System + CRO Spec',
      id: 'Sistem Desain + Spesifikasi CRO',
    },
  },
  {
    index: '02',
    title: {
      en: 'Creative Frontend & Motion',
      id: 'Frontend Kreatif & Koreografi Gerak',
    },
    disciplines: {
      en: 'React / Next.js · GSAP 60fps · WebGL Shaders · Tactile Micro-interactions',
      id: 'React / Next.js · GSAP 60fps · Shader WebGL · Mikro-interaksi Taktil',
    },
    detail: {
      en: 'Optical, weighted motion choreography synced to scroll and video frames — built with clean TypeScript architecture and strict GPU budgets.',
      id: 'Koreografi gerak optik berbobot yang tersinkronisasi dengan scroll dan frame video — dibangun di atas TypeScript bersih serta anggaran GPU ketat.',
    },
    deliverable: {
      en: 'Production Web App',
      id: 'Aplikasi Web Siap Produksi',
    },
  },
  {
    index: '03',
    title: {
      en: 'Data Analytics & Enterprise BI',
      id: 'Analitik Data & BI Enterprise',
    },
    disciplines: {
      en: 'B.Stat Modeling · Custom SVG Dashboards · Unit Economics · KPI Hierarchy',
      id: 'Pemodelan S.Stat · Dashboard SVG Kustom · Unit Economics · Hierarki KPI',
    },
    detail: {
      en: 'Decision-ready dashboards with bidirectional cross-filtering, CM1–CM3 margin attribution, and statistical anomaly detection engines.',
      id: 'Dashboard siap keputusan dengan cross-filtering dua arah, atribusi margin CM1–CM3, dan mesin deteksi anomali berbasis statistika.',
    },
    deliverable: {
      en: 'Interactive BI Platform',
      id: 'Platform BI Interaktif',
    },
  },
  {
    index: '04',
    title: {
      en: 'AI-Orchestrated Rapid Prototyping',
      id: 'Prototyping Cepat Berbasis Orkestrasi AI',
    },
    disciplines: {
      en: 'Agentic Workflows · Full-Stack MVP Delivery · Automated QA Pipelines',
      id: 'Alur Kerja Agentic · Pengiriman MVP Full-Stack · Pipeline QA Otomatis',
    },
    detail: {
      en: 'Compressing multi-week concept validation into high-craft interactive MVPs without sacrificing code hygiene, accessibility, or security.',
      id: 'Memadatkan validasi konsep berminggu-minggu menjadi MVP interaktif berkualitas tinggi tanpa mengorbankan kebersihan kode, aksesibilitas, maupun keamanan.',
    },
    deliverable: {
      en: 'Launch-Ready MVP',
      id: 'MVP Siap Rilis',
    },
  },
];

export const CAREER_CREDITS: CreditTimelineItem[] = [
  {
    period: '2020–2024',
    role: {
      en: 'Bachelor of Applied Statistics (B.Stat)',
      id: 'Sarjana Terapan Statistika (S.Stat)',
    },
    organization: {
      en: 'Tadulako University',
      id: 'Universitas Tadulako',
    },
    location: {
      en: 'Palu, Indonesia',
      id: 'Palu, Indonesia',
    },
    creditTag: {
      en: 'FOUNDATION',
      id: 'FONDASI',
    },
  },
  {
    period: '2024–2025',
    role: {
      en: 'Web Automation & POS Systems Engineer',
      id: 'Web Automation & POS Systems Engineer',
    },
    organization: {
      en: 'RSB BAZNAS RPA & COPY Coffee KDS',
      id: 'RPA RSB BAZNAS & KDS COPY Coffee',
    },
    location: {
      en: 'Palu, Indonesia',
      id: 'Palu, Indonesia',
    },
    creditTag: {
      en: 'SYSTEMS',
      id: 'SISTEM',
    },
  },
  {
    period: '2025–2026',
    role: {
      en: 'Creative Frontend & WebGL Technologist',
      id: 'Creative Frontend & WebGL Technologist',
    },
    organization: {
      en: 'Independent Cinema Web & 3D Studio Works',
      id: 'Karya Web Sinematik & Studio 3D Independen',
    },
    location: {
      en: 'Remote / Asia-Pacific',
      id: 'Remote / Asia-Pasifik',
    },
    creditTag: {
      en: 'CRAFT',
      id: 'KRIYA',
    },
  },
  {
    period: '2026',
    role: {
      en: 'Global Freelance UI/UX, Web Dev & Data Architect',
      id: 'Freelance Global UI/UX, Web Dev & Arsitek Data',
    },
    organization: {
      en: 'International & B2B Commissions · BPJS Healthkathon Finalist',
      id: 'Klien Internasional & B2B · Inovasi BPJS Healthkathon',
    },
    location: {
      en: 'Palu / Global',
      id: 'Palu / Global',
    },
    creditTag: {
      en: 'PRESENT',
      id: 'SEKARANG',
    },
  },
];

export const DIRECTORS_NOTES: DirectorNotePin[] = [
  {
    id: 'note-hero',
    number: '01',
    anchorId: 'hero',
    category: {
      en: 'TYPOGRAPHY & ENTRY CHOREOGRAPHY',
      id: 'TIPOGRAFI & KOREOGRAFI PEMBUKA',
    },
    title: {
      en: 'Optical Mask Reveal Locked to Video Frame Time',
      id: 'Reveal Masker Optik Terkunci ke Waktu Frame Video',
    },
    body: {
      en: 'Instead of blind timeouts, the hero entrance binds directly to intro-enter.mp4 currentTime via requestAnimationFrame. Pairing Instrument Serif italic cadence with tabular JetBrains Mono creates instant editorial authority above the fold.',
      id: 'Alih-alih setTimeout acak, kemunculan hero terikat langsung ke currentTime video intro-enter.mp4 melalui requestAnimationFrame. Perpaduan ritme italic Instrument Serif dan JetBrains Mono tabular membangun otoritas editorial seketika.',
    },
  },
  {
    id: 'note-filmstrip',
    number: '02',
    anchorId: 'filmstrip',
    category: {
      en: 'CRO & MICRO-ENGAGEMENT',
      id: 'CRO & MIKRO-INTERAKSI',
    },
    title: {
      en: 'Above-the-Fold Proof via 35mm Analog Strip',
      id: 'Bukti Karya di Atas Lipatan Layar lewat Strip 35mm',
    },
    body: {
      en: 'High-ticket B2B buyers decide credibility within 5 seconds. Placing all 8 flagship frames inside a tactile filmstrip directly on the Hero lets prospects preview breadth immediately — while shifting the ambient studio light without repainting layout.',
      id: 'Klien B2B bernilai tinggi menilai kredibilitas dalam 5 detik pertama. Menempatkan 8 karya unggulan dalam strip film taktil langsung di Hero memperlihatkan kapasitas seketika — sambil menggeser cahaya studio ambien tanpa membebani layout.',
    },
  },
  {
    id: 'note-works',
    number: '03',
    anchorId: 'works',
    category: {
      en: 'INFORMATION ARCHITECTURE',
      id: 'ARSITEKTUR INFORMASI',
    },
    title: {
      en: 'Outcome-First Dossiers Instead of Generic Galleries',
      id: 'Dosir Berbasis Dampak, Bukan Galeri Biasa',
    },
    body: {
      en: 'Each scene card highlights one measurable metric upfront, then opens a structured 4-part cinema dossier (Brief, Loadout, Engineering Obstacle, Outcome) so technical leads and founders can evaluate problem-solving depth in under 30 seconds.',
      id: 'Setiap kartu adegan menonjolkan satu metrik terukur sejak awal, lalu membuka dosir 4 bagian (Misi, Teknologi, Tantangan Rekayasa, Hasil) agar tech lead maupun founder dapat menilai kedalaman solusi di bawah 30 detik.',
    },
  },
  {
    id: 'note-capabilities',
    number: '04',
    anchorId: 'capabilities',
    category: {
      en: 'DIFFERENTIATION & POSITIONING',
      id: 'DIFERENSIASI & POSISIONING',
    },
    title: {
      en: 'Bridging Creative Direction with B.Stat Rigor',
      id: 'Menjembatani Arahan Kreatif dengan Ketelitian S.Stat',
    },
    body: {
      en: 'Most portfolios force a trade-off between visual craft and analytical engineering. Structuring capabilities as tight horizontal production rows proves both disciplines live under one director — reducing handoff risk for client teams.',
      id: 'Banyak portofolio memisahkan estetika visual dari rekayasa analitis. Menyusun kapabilitas dalam baris produksi horisontal membuktikan kedua disiplin hidup dalam satu sutradara — mengurangi risiko miskomunikasi bagi tim klien.',
    },
  },
  {
    id: 'note-clapperboard',
    number: '05',
    anchorId: 'clapperboard',
    category: {
      en: 'CONVERSION & TACTILE MEMORY',
      id: 'KONVERSI & MEMORI TAKTIL',
    },
    title: {
      en: 'Clapperboard Slate With Zero-Backend Reliability',
      id: 'Clapperboard Interaktif Andal Tanpa Bergantung Server',
    },
    body: {
      en: 'Replacing a sterile form with a hinged clapperboard, mechanical snap, and Web Audio wooden CLAP! makes inquiry memorable. Pre-selecting project scope & budget pills lowers friction, while instant mailto + copy-brief guarantees zero lost leads.',
      id: 'Mengganti formulir kaku dengan clapperboard berengsel plus efek suara kayu Web Audio membuat momen kontak tak terlupakan. Pilihan jenis proyek & anggaran memangkas friksi, sementara mailto + salin brief menjamin tidak ada prospek terbuang.',
    },
  },
];
