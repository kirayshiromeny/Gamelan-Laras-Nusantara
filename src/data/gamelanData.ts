export type LarasType = 'pelog' | 'slendro';
export type InstrumentType = 'saron' | 'bonang';

export interface GamelanNote {
  key: '1' | '2' | '3' | '4' | '5' | '6';
  kepatihan: string;
  javaneseName: string;
  freqHz: number;
  barWidthPercent: number;
}

export interface SongStep {
  key: '1' | '2' | '3' | '4' | '5' | '6';
  kepatihan: string;
  lyric: string;
  gong?: boolean;
}

export interface SongPhrase {
  title: string;
  steps: SongStep[];
}

export interface GamelanSong {
  id: string;
  title: string;
  region: string;
  laras: LarasType;
  tempoMs: number;
  character: string;
  phrases: SongPhrase[];
}

export interface HistoryEpoch {
  period: string;
  title: string;
  summary: string;
  detail: string;
}

export interface InstrumentEntry {
  name: string;
  role: string;
  material: string;
  description: string;
}

export const GAMELAN_SCALES: Record<LarasType, GamelanNote[]> = {
  pelog: [
    { key: '1', kepatihan: '1', javaneseName: 'Ji', freqHz: 262, barWidthPercent: 100 },
    { key: '2', kepatihan: '2', javaneseName: 'Ro', freqHz: 294, barWidthPercent: 94 },
    { key: '3', kepatihan: '3', javaneseName: 'Lu', freqHz: 330, barWidthPercent: 89 },
    { key: '4', kepatihan: '4', javaneseName: 'Pat', freqHz: 356, barWidthPercent: 84 },
    { key: '5', kepatihan: '5', javaneseName: 'Ma', freqHz: 394, barWidthPercent: 79 },
    { key: '6', kepatihan: '6', javaneseName: 'Nem', freqHz: 444, barWidthPercent: 74 },
  ],
  slendro: [
    { key: '1', kepatihan: '1', javaneseName: 'Ji', freqHz: 268, barWidthPercent: 100 },
    { key: '2', kepatihan: '2', javaneseName: 'Ro', freqHz: 308, barWidthPercent: 94 },
    { key: '3', kepatihan: '3', javaneseName: 'Lu', freqHz: 354, barWidthPercent: 89 },
    { key: '4', kepatihan: '5', javaneseName: 'Ma', freqHz: 408, barWidthPercent: 84 },
    { key: '5', kepatihan: '6', javaneseName: 'Nem', freqHz: 469, barWidthPercent: 79 },
    { key: '6', kepatihan: '1̇', javaneseName: 'Ji Alit', freqHz: 536, barWidthPercent: 74 },
  ],
};

export const GAMELAN_SONGS: GamelanSong[] = [
  {
    id: 'suwe-ora-jamu',
    title: 'Suwe Ora Jamu',
    region: 'Yogyakarta & Jawa Tengah · Cipt. R.C. Hardjosubroto',
    laras: 'pelog',
    tempoMs: 520,
    character: 'Ringan, akrab, dan mudah diikuti pemula',
    phrases: [
      {
        title: 'Baris 1',
        steps: [
          { key: '3', kepatihan: '3', lyric: 'Su-' },
          { key: '4', kepatihan: '4', lyric: 'we' },
          { key: '3', kepatihan: '3', lyric: 'o-' },
          { key: '4', kepatihan: '4', lyric: 'ra' },
          { key: '2', kepatihan: '2', lyric: 'ja-' },
          { key: '3', kepatihan: '3', lyric: 'mu' },
        ],
      },
      {
        title: 'Baris 2',
        steps: [
          { key: '2', kepatihan: '2', lyric: 'Ja-' },
          { key: '3', kepatihan: '3', lyric: 'mu' },
          { key: '4', kepatihan: '4', lyric: 'go-' },
          { key: '3', kepatihan: '3', lyric: 'dhong' },
          { key: '2', kepatihan: '2', lyric: 'te-' },
          { key: '1', kepatihan: '1', lyric: 'la', gong: true },
        ],
      },
      {
        title: 'Baris 3',
        steps: [
          { key: '3', kepatihan: '3', lyric: 'Su-' },
          { key: '4', kepatihan: '4', lyric: 'we' },
          { key: '3', kepatihan: '3', lyric: 'o-' },
          { key: '4', kepatihan: '4', lyric: 'ra' },
          { key: '2', kepatihan: '2', lyric: 'ke-' },
          { key: '2', kepatihan: '2', lyric: 'te-' },
          { key: '3', kepatihan: '3', lyric: 'mu' },
        ],
      },
      {
        title: 'Baris 4',
        steps: [
          { key: '2', kepatihan: '2', lyric: 'Ke-' },
          { key: '3', kepatihan: '3', lyric: 'te-' },
          { key: '4', kepatihan: '4', lyric: 'mu' },
          { key: '5', kepatihan: '5', lyric: 'pi-' },
          { key: '4', kepatihan: '4', lyric: 'san' },
          { key: '3', kepatihan: '3', lyric: 'ga-' },
          { key: '2', kepatihan: '2', lyric: 'we' },
          { key: '2', kepatihan: '2', lyric: 'ge-' },
          { key: '1', kepatihan: '1', lyric: 'la', gong: true },
        ],
      },
    ],
  },
  {
    id: 'gundhul-pacul',
    title: 'Gundhul-Gundhul Pacul',
    region: 'Jawa Tengah · Tembang Dolanan',
    laras: 'pelog',
    tempoMs: 450,
    character: 'Ceria, berirama tegas, sarat nasihat kepemimpinan',
    phrases: [
      {
        title: 'Baris 1',
        steps: [
          { key: '1', kepatihan: '1', lyric: 'Gun-' },
          { key: '3', kepatihan: '3', lyric: 'dhul' },
          { key: '1', kepatihan: '1', lyric: 'gun-' },
          { key: '3', kepatihan: '3', lyric: 'dhul' },
          { key: '4', kepatihan: '4', lyric: 'pa-' },
          { key: '5', kepatihan: '5', lyric: 'cul' },
          { key: '5', kepatihan: '5', lyric: 'cul' },
        ],
      },
      {
        title: 'Baris 2',
        steps: [
          { key: '6', kepatihan: '6', lyric: 'Gem-' },
          { key: '5', kepatihan: '5', lyric: 'be-' },
          { key: '4', kepatihan: '4', lyric: 'le-' },
          { key: '3', kepatihan: '3', lyric: 'ngan' },
          { key: '1', kepatihan: '1', lyric: '·', gong: true },
        ],
      },
      {
        title: 'Baris 3',
        steps: [
          { key: '1', kepatihan: '1', lyric: 'Nyung-' },
          { key: '3', kepatihan: '3', lyric: 'gi' },
          { key: '1', kepatihan: '1', lyric: 'nyung-' },
          { key: '3', kepatihan: '3', lyric: 'gi' },
          { key: '4', kepatihan: '4', lyric: 'wa-' },
          { key: '5', kepatihan: '5', lyric: 'kul' },
          { key: '5', kepatihan: '5', lyric: 'kul' },
        ],
      },
      {
        title: 'Baris 4',
        steps: [
          { key: '6', kepatihan: '6', lyric: 'Gem-' },
          { key: '5', kepatihan: '5', lyric: 'be-' },
          { key: '4', kepatihan: '4', lyric: 'le-' },
          { key: '3', kepatihan: '3', lyric: 'ngan' },
          { key: '1', kepatihan: '1', lyric: '·', gong: true },
        ],
      },
    ],
  },
  {
    id: 'lir-ilir',
    title: 'Lir-Ilir',
    region: 'Pesisir Jawa · Sunan Kalijaga',
    laras: 'slendro',
    tempoMs: 580,
    character: 'Syahdu, meditatif, dan menggunakan laras Slendro',
    phrases: [
      {
        title: 'Baris 1',
        steps: [
          { key: '2', kepatihan: '2', lyric: 'Lir' },
          { key: '2', kepatihan: '2', lyric: 'i-' },
          { key: '3', kepatihan: '3', lyric: 'lir' },
          { key: '2', kepatihan: '2', lyric: 'lir' },
          { key: '2', kepatihan: '2', lyric: 'i-' },
          { key: '3', kepatihan: '3', lyric: 'lir' },
        ],
      },
      {
        title: 'Baris 2',
        steps: [
          { key: '3', kepatihan: '3', lyric: 'Tan-' },
          { key: '4', kepatihan: '5', lyric: 'du-' },
          { key: '4', kepatihan: '5', lyric: 're' },
          { key: '5', kepatihan: '6', lyric: 'wis' },
          { key: '4', kepatihan: '5', lyric: 'su-' },
          { key: '3', kepatihan: '3', lyric: 'mi-' },
          { key: '2', kepatihan: '2', lyric: 'lir', gong: true },
        ],
      },
      {
        title: 'Baris 3',
        steps: [
          { key: '3', kepatihan: '3', lyric: 'Tak' },
          { key: '4', kepatihan: '5', lyric: 'i-' },
          { key: '5', kepatihan: '6', lyric: 'jo' },
          { key: '4', kepatihan: '5', lyric: 'ro-' },
          { key: '3', kepatihan: '3', lyric: 'yo' },
          { key: '2', kepatihan: '2', lyric: 'ro-' },
          { key: '1', kepatihan: '1', lyric: 'yo', gong: true },
        ],
      },
    ],
  },
];

export const HISTORY_EPOCHS: HistoryEpoch[] = [
  {
    period: 'Abad ke-8 – 9 M',
    title: 'Jejak Relief Candi Borobudur',
    summary: 'Bukti visual paling awal ansambel perkusi Nusantara.',
    detail:
      'Panel relief Karmawibhangga dan Lalitavistara di Borobudur menggambarkan instrumen logam berpencu, gendang, dan suling yang dimainkan bersama dalam upacara kerajaan Medang.',
  },
  {
    period: 'Abad ke-13 – 15 M',
    title: 'Kejayaan Perunggu Majapahit',
    summary: 'Standarisasi gangsa dari paduan tembaga dan timah.',
    detail:
      'Para pande gong mulai menyempurnakan campuran perunggu (sekitar 10 bagian tembaga dan 3 bagian timah) untuk menghasilkan dengung panjang serta getaran ombak yang stabil.',
  },
  {
    period: 'Abad ke-17 – 19 M',
    title: 'Kodifikasi Karawitan Keraton',
    summary: 'Lahirnya notasi Kepatihan dan pembagian pathet.',
    detail:
      'Keraton Surakarta dan Yogyakarta membakukan susunan gamelan ageng berlaras Slendro dan Pelog, lengkap dengan sistem penulisan angka Kepatihan untuk mendokumentasikan ratusan gending.',
  },
  {
    period: '15 Desember 2021',
    title: 'Warisan Budaya Takbenda UNESCO',
    summary: 'Pengakuan global atas filosofi kebersamaan gamelan.',
    detail:
      'UNESCO menetapkan gamelan Indonesia sebagai Warisan Budaya Takbenda Kemanusiaan karena memadukan keahlian metalurgi, akustik matematis, dan harmoni sosial dalam bermusik.',
  },
];

export const INSTRUMENT_CATALOG: InstrumentEntry[] = [
  {
    name: 'Saron Barung',
    role: 'Pembawa Balungan',
    material: '6–7 Bilah Perunggu · Rancakan Kayu Jati',
    description:
      'Memainkan kerangka melodi utama (balungan). Pemain memukul bilah dengan tabuh kayu sambil meredam bilah sebelumnya memakai ibu jari dan telunjuk agar nada tetap jernih.',
  },
  {
    name: 'Bonang Barung',
    role: 'Pemimpin Melodi & Sekaran',
    material: '10–14 Pencon Perunggu · Tali Pluntur',
    description:
      'Deretan cerek perunggu berpencu yang disusun dua baris. Berfungsi membuka gending, memberi aba-aba perubahan irama, dan mengisi variasi melodi di sekitar balungan.',
  },
  {
    name: 'Gong Ageng',
    role: 'Penanda Siklus Gongan',
    material: 'Perunggu Tempa · Gayor Ukir',
    description:
      'Instrumen paling sakral dengan frekuensi terendah. Pukulan gong menandai akhir sekaligus awal siklus musik (gongan) dengan dengung ombak yang beresonansi lama.',
  },
  {
    name: 'Kendhang',
    role: 'Pengatur Tempo & Irama',
    material: 'Kayu Nangka · Kulit Kambing/Sapi',
    description:
      'Bertindak sebagai konduktor ansambel. Tanpa dirigen visual, seluruh penabuh gamelan mendengarkan pola kendhang untuk mempercepat, memperlambat, atau menghentikan gending.',
  },
  {
    name: 'Gender Barung',
    role: 'Penghias Harmoni',
    material: '14 Bilah Tipis · Tabung Resonator Bambu/Seng',
    description:
      'Menghasilkan suara lembut dan mengalir lewat permainan dua tangan secara polifonik, memberi kedalaman atmosfer terutama dalam iringan wayang kulit.',
  },
  {
    name: 'Rebab & Suling',
    role: 'Penuntun Rasa Pathet',
    material: 'Kayu, Kulit, Dawai & Bambu',
    description:
      'Satu-satunya kelompok pembawa melodi berkesinambungan yang mampu menggeser intonasi secara mikrotonal guna mempertegas suasana sedih, agung, atau tenang.',
  },
];

export const SCALE_COMPARISON = [
  {
    aspect: 'Jumlah Nada per Oktaf',
    slendro: '5 nada pokok (1, 2, 3, 5, 6)',
    pelog: '7 nada pokok (1, 2, 3, 4, 5, 6, 7)',
  },
  {
    aspect: 'Karakter Jarak Interval',
    slendro: 'Relatif seragam (~240 cents antar nada), terasa terbuka dan seimbang.',
    pelog: 'Asimetris (kombinasi jarak sempit dan lebar), menciptakan ketegangan melodis.',
  },
  {
    aspect: 'Suasana Rasa (Pathet)',
    slendro: 'Ceria, mantap, agung, sigrak; sering mengiringi wayang semalam suntuk.',
    pelog: 'Khidmat, syahdu, reflektif, hingga megah untuk upacara keraton.',
  },
  {
    aspect: 'Contoh Lagu & Gending',
    slendro: 'Lir-Ilir, Gambang Suling, Ladrang Pangkur Slendro.',
    pelog: 'Suwe Ora Jamu, Gundhul-Gundul Pacul, Ketawang Puspawarna.',
  },
];
