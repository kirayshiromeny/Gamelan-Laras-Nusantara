import { GamelanSimulator } from './components/GamelanSimulator';
import { GamelanInfoSection } from './components/GamelanInfoSection';
import { ResilientImage } from './components/ResilientImage';

export default function App() {
  return (
    <div className="min-h-screen bg-[#11100E] bg-kawung-subtle text-[#EFE9DC] flex flex-col">
      {/* Top Bar: Strict 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#11100E]/90 backdrop-blur-md border-b border-[#EFE9DC]/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#beranda"
            className="font-display text-2xl font-semibold tracking-tight text-[#FBF7EE] whitespace-nowrap shrink-0"
          >
            Laras Nusantara
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm text-[#C4BCB0]"
          >
            <a
              href="#simulasi"
              className="hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
            >
              Simulasi
            </a>
            <a
              href="#notasi"
              className="hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
            >
              Notasi Lagu
            </a>
            <a
              href="#sejarah"
              className="hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
            >
              Sejarah
            </a>
            <a
              href="#tangga-nada"
              className="hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
            >
              Slendro &amp; Pelog
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <a
              href="#simulasi"
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#D4A34B] hover:bg-[#E2B45E] text-[#11100E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Mainkan Gamelan
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="beranda" className="py-12 md:py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs uppercase tracking-[0.2em] text-[#D4A34B] mb-3">
                  Warisan Karawitan Jawa · Studio Web Interaktif
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] text-[#FBF7EE] text-balance">
                  Gema Perunggu Nusantara dalam Ruang Digital
                </h1>
                <p className="mt-5 text-base text-[#B6ADA0] leading-relaxed max-w-xl">
                  Rasakan resonansi bilah Saron dan pencon Bonang secara langsung melalui sintesis suara perunggu Web Audio API, lengkap dengan panduan notasi{' '}
                  <span className="italic text-[#EFE9DC]">Suwe Ora Jamu</span> serta telaah tangga nada Slendro dan Pelog.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#simulasi"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold bg-[#D4A34B] hover:bg-[#E2B45E] text-[#11100E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Mulai Main Virtual
                  </a>
                  <a
                    href="#tangga-nada"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#EFE9DC] border border-[#EFE9DC]/20 hover:border-[#D4A34B]/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Beda Slendro &amp; Pelog
                  </a>
                </div>

                {/* Clean unboxed editorial metadata strip */}
                <div className="mt-10 pt-6 border-t border-[#EFE9DC]/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#A89F91]">
                  <span>Sintesis Perunggu Web Audio</span>
                  <span aria-hidden="true">·</span>
                  <span>Kontrol Keyboard 1–6</span>
                  <span aria-hidden="true">·</span>
                  <span>3 Lagu Daerah Interaktif</span>
                </div>
              </div>

              <div className="lg:col-span-6 relative">
                <div className="relative h-full min-h-[280px] sm:min-h-[360px]">
                  <ResilientImage
                    src="/src/assets/images/hero_gamelan_ensemble_1797553985973.jpg"
                    alt="Ansambel gamelan perunggu Jawa di dalam pendopo kayu jati"
                    containerClassName="h-full"
                    className="h-full min-h-[280px] sm:min-h-[360px] object-cover"
                    fallbackTitle="Pendopo Karawitan Nusantara"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-[#11100E]/85 via-[#11100E]/20 to-transparent flex items-end p-5 sm:p-6">
                    <div className="text-xs text-[#EFE9DC]/90">
                      <span className="font-medium text-[#E8C070]">Ansambel Gamelan Ageng</span>
                      <span className="mx-2 text-[#EFE9DC]/50" aria-hidden="true">·</span>
                      <span>Perunggu Tempa &amp; Rancakan Kayu Jati</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Virtual Gamelan Simulator + Song Guide */}
        <GamelanSimulator />

        {/* Section 2: History, Slendro vs Pelog, and Instruments */}
        <GamelanInfoSection />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#EFE9DC]/10 py-8 bg-[#0E0D0B]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C8376]">
          <span>Laras Nusantara · Studio Gamelan Virtual &amp; Arsip Karawitan</span>
          <div className="flex items-center gap-5">
            <a href="#simulasi" className="hover:text-[#EFE9DC] transition-colors">
              Simulasi
            </a>
            <a href="#notasi" className="hover:text-[#EFE9DC] transition-colors">
              Notasi Lagu
            </a>
            <a href="#sejarah" className="hover:text-[#EFE9DC] transition-colors">
              Sejarah
            </a>
            <a href="#tangga-nada" className="hover:text-[#EFE9DC] transition-colors">
              Slendro &amp; Pelog
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
