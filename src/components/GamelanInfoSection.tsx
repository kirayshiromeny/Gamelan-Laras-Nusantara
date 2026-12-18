import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { gamelanAudio } from '../audio/gamelanAudio';
import {
  GAMELAN_SCALES,
  HISTORY_EPOCHS,
  INSTRUMENT_CATALOG,
  SCALE_COMPARISON,
  type LarasType,
} from '../data/gamelanData';
import { ResilientImage } from './ResilientImage';

export function GamelanInfoSection() {
  const [activeAudioScale, setActiveAudioScale] = useState<string | null>(null);

  const playScaleDemo = (laras: LarasType) => {
    const notes = GAMELAN_SCALES[laras];
    setActiveAudioScale(laras);
    notes.forEach((note, index) => {
      window.setTimeout(() => {
        gamelanAudio.playSaron(note.freqHz, 0.8);
        if (index === notes.length - 1) {
          window.setTimeout(() => setActiveAudioScale(null), 500);
        }
      }, index * 260);
    });
  };

  return (
    <>
      {/* SECTION 2A: SEJARAH & FILOSOFI */}
      <section id="sejarah" className="py-16 md:py-24 border-t border-[#EFE9DC]/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A34B] mb-2">
                Bagian 02 · Ensiklopedia Karawitan
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FBF7EE] text-balance">
                Sejarah &amp; Filosofi Gamelan Nusantara
              </h2>
              <p className="mt-5 text-base text-[#C9C1B4] leading-relaxed max-w-prose first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#D4A34B]">
                Kata <span className="italic text-[#FBF7EE]">gamelan</span> berakar dari bahasa Jawa{' '}
                <span className="italic text-[#FBF7EE]">gamel</span> yang berarti menabuh atau memukul. Lebih dari sekadar himpunan alat musik perkusi, gamelan merupakan cerminan tata nilai masyarakat Nusantara: setiap instrumen tidak berdiri menonjolkan diri, melainkan saling mengisi ruang bunyi untuk mencapai{' '}
                <span className="italic text-[#FBF7EE]">laras</span>—keselarasan kolektif.
              </p>

              {/* Chronological Epochs */}
              <div className="mt-10 divide-y divide-[#EFE9DC]/10 border-y border-[#EFE9DC]/10">
                {HISTORY_EPOCHS.map((epoch, idx) => (
                  <article key={epoch.period} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5">
                    <div className="sm:col-span-4">
                      <span className="font-mono-tabular text-xs text-[#D4A34B]">
                        0{idx + 1}. {epoch.period}
                      </span>
                      <h3 className="font-display text-xl font-semibold text-[#FBF7EE] mt-1">
                        {epoch.title}
                      </h3>
                    </div>
                    <div className="sm:col-span-8">
                      <p className="text-sm font-medium text-[#EFE9DC]">{epoch.summary}</p>
                      <p className="mt-1.5 text-sm text-[#A89F91] leading-relaxed">{epoch.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Right Curatorial Photography Stack */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <ResilientImage
                src="/src/assets/images/craft_bronze_forging_1797553986064.jpg"
                alt="Pencon bonang perunggu tempa bersama tabuh kayu di atas rancakan kayu jati"
                className="aspect-[4/3]"
                fallbackTitle="Kriya Perunggu Gangsa"
                caption="Fig. 1 — Pencon perunggu tempa (gangsa) dengan tabuh kayu berbalut benang."
              />
              <ResilientImage
                src="/src/assets/images/instrument_gong_pendopo_1797553983545.jpg"
                alt="Gong Ageng perunggu tergantung pada gayor kayu jati berukir"
                className="aspect-[4/3]"
                fallbackTitle="Gong Ageng & Gayor Ukir"
                caption="Fig. 2 — Gong Ageng pada gayor berukir, penjaga siklus akhir setiap gending."
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2B: PERBEDAAN TANGGA NADA SLENDRO & PELOG */}
      <section id="tangga-nada" className="py-16 md:py-24 border-t border-[#EFE9DC]/10 bg-[#151310]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A34B] mb-2">
                Sistem Akustik Jawa
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FBF7EE] text-balance">
                Perbedaan Tangga Nada Slendro &amp; Pelog
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#B6ADA0] max-w-2xl leading-relaxed">
                Berbeda dari tangga nada diatonis Barat (Do–Re–Mi), gamelan memiliki dua sistem pelarasan unik dengan jarak interval tersendiri. Dengarkan langsung perbandingan nadanya di bawah ini.
              </p>
            </div>
          </div>

          {/* Interactive Audio Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Slendro Card */}
            <div className="bg-[#1A1815] border border-[#EFE9DC]/10 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7EE]">
                    Laras Slendro
                  </h3>
                  <button
                    type="button"
                    onClick={() => playScaleDemo('slendro')}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeAudioScale === 'slendro'
                        ? 'bg-[#D4A34B] text-[#11100E] border-[#D4A34B]'
                        : 'bg-[#23201B] text-[#EFE9DC] border-[#EFE9DC]/15 hover:border-[#D4A34B]/50'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{activeAudioScale === 'slendro' ? 'Memutar...' : 'Dengar Slendro'}</span>
                  </button>
                </div>
                <p className="mt-3 text-sm text-[#B6ADA0] leading-relaxed">
                  Tangga nada <strong className="text-[#EFE9DC] font-medium">pentatonis</strong> berisi 5 nada pokok per oktaf (<span className="font-mono-tabular text-[#EFE9DC]">1 – 2 – 3 – 5 – 6</span>). Jarak antar nadanya relatif merata (~240 cents), memberi kesan tegas, ringan, dan terbuka.
                </p>
              </div>

              {/* Visual Interval Ruler */}
              <div className="mt-6 pt-5 border-t border-[#EFE9DC]/10">
                <div className="text-xs text-[#8C8376] mb-3">
                  Klik tiap nada untuk membunyikan jarak interval Slendro:
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {GAMELAN_SCALES.slendro.map((note) => (
                    <button
                      key={`demo-slendro-${note.key}`}
                      type="button"
                      onClick={() => gamelanAudio.playSaron(note.freqHz, 0.85)}
                      className="py-2.5 px-1 rounded-lg bg-[#11100E] border border-[#EFE9DC]/15 hover:border-[#D4A34B] text-center transition-colors cursor-pointer"
                    >
                      <div className="font-mono-tabular text-base font-bold text-[#D4A34B]">
                        {note.kepatihan}
                      </div>
                      <div className="text-[11px] text-[#A89F91] mt-0.5">{note.javaneseName}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pelog Card */}
            <div className="bg-[#1A1815] border border-[#EFE9DC]/10 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7EE]">
                    Laras Pelog
                  </h3>
                  <button
                    type="button"
                    onClick={() => playScaleDemo('pelog')}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeAudioScale === 'pelog'
                        ? 'bg-[#D4A34B] text-[#11100E] border-[#D4A34B]'
                        : 'bg-[#23201B] text-[#EFE9DC] border-[#EFE9DC]/15 hover:border-[#D4A34B]/50'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{activeAudioScale === 'pelog' ? 'Memutar...' : 'Dengar Pelog'}</span>
                  </button>
                </div>
                <p className="mt-3 text-sm text-[#B6ADA0] leading-relaxed">
                  Tangga nada <strong className="text-[#EFE9DC] font-medium">heptatonis</strong> berisi 7 nada pokok (<span className="font-mono-tabular text-[#EFE9DC]">1 – 2 – 3 – 4 – 5 – 6 – 7</span>), umumnya dipilih 5 nada utama dalam satu pathet. Jarak sempit dan lebarnya bergantian, menghasilkan rasa khidmat dan syahdu.
                </p>
              </div>

              {/* Visual Interval Ruler */}
              <div className="mt-6 pt-5 border-t border-[#EFE9DC]/10">
                <div className="text-xs text-[#8C8376] mb-3">
                  Klik tiap nada untuk membunyikan jarak interval Pelog:
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {GAMELAN_SCALES.pelog.map((note) => (
                    <button
                      key={`demo-pelog-${note.key}`}
                      type="button"
                      onClick={() => gamelanAudio.playSaron(note.freqHz, 0.85)}
                      className="py-2.5 px-1 rounded-lg bg-[#11100E] border border-[#EFE9DC]/15 hover:border-[#D4A34B] text-center transition-colors cursor-pointer"
                    >
                      <div className="font-mono-tabular text-base font-bold text-[#D4A34B]">
                        {note.kepatihan}
                      </div>
                      <div className="text-[11px] text-[#A89F91] mt-0.5">{note.javaneseName}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Comparison Table */}
          <div className="overflow-x-auto bg-[#1A1815] border border-[#EFE9DC]/10 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE9DC]/10 text-xs uppercase tracking-wider text-[#A89F91]">
                  <th className="py-4 px-5 font-medium">Aspek Pembeda</th>
                  <th className="py-4 px-5 font-medium text-[#E8C070]">Laras Slendro</th>
                  <th className="py-4 px-5 font-medium text-[#E8C070]">Laras Pelog</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]/10 text-sm">
                {SCALE_COMPARISON.map((row) => (
                  <tr key={row.aspect} className="hover:bg-[#221F1B]/60 transition-colors">
                    <td className="py-4 px-5 font-medium text-[#FBF7EE] whitespace-nowrap">
                      {row.aspect}
                    </td>
                    <td className="py-4 px-5 text-[#C9C1B4] leading-relaxed">{row.slendro}</td>
                    <td className="py-4 px-5 text-[#C9C1B4] leading-relaxed">{row.pelog}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2C: MENGENAL INSTRUMEN UTAMA */}
      <section className="py-16 md:py-24 border-t border-[#EFE9DC]/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4A34B] mb-2">
              Katalog Ricikan Gamelan
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FBF7EE] text-balance">
              Peran Instrumen dalam Ansambel
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INSTRUMENT_CATALOG.map((item, idx) => (
              <article
                key={item.name}
                className="bg-[#181613] border border-[#EFE9DC]/10 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A89F91] mb-3">
                    <span className="font-mono-tabular text-[#D4A34B]">0{idx + 1}</span>
                    <span>{item.role}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#FBF7EE]">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#B6ADA0] leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-[#EFE9DC]/10 text-xs text-[#8C8376]">
                  {item.material}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
