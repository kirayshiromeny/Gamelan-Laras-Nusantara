import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Square, Volume2, Hand } from 'lucide-react';
import { gamelanAudio } from '../audio/gamelanAudio';
import {
  GAMELAN_SCALES,
  GAMELAN_SONGS,
  type GamelanNote,
  type InstrumentType,
  type LarasType,
} from '../data/gamelanData';

export function GamelanSimulator() {
  const [instrument, setInstrument] = useState<InstrumentType>('saron');
  const [laras, setLaras] = useState<LarasType>('pelog');
  const [volume, setVolume] = useState<number>(82);
  const [activeStrikes, setActiveStrikes] = useState<Record<string, number>>({});
  const [gongStrikeAt, setGongStrikeAt] = useState<number>(0);
  const [isGongRippling, setIsGongRippling] = useState<boolean>(false);
  const [lastPlayedNote, setLastPlayedNote] = useState<string>('Ketuk bilah atau tekan 1–6');

  // Song Guide State
  const [selectedSongId, setSelectedSongId] = useState<string>(GAMELAN_SONGS[0].id);
  const [practiceStepIndex, setPracticeStepIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [songCompleted, setSongCompleted] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const autoPlayTimerRef = useRef<number | null>(null);

  const scaleNotes = GAMELAN_SCALES[laras];
  const selectedSong = useMemo(
    () => GAMELAN_SONGS.find((s) => s.id === selectedSongId) ?? GAMELAN_SONGS[0],
    [selectedSongId],
  );

  // Flatten song phrases into a linear list of steps for practice & auto-play
  const flatSteps = useMemo(() => {
    const list: Array<{
      globalIdx: number;
      key: '1' | '2' | '3' | '4' | '5' | '6';
      kepatihan: string;
      lyric: string;
      gong?: boolean;
    }> = [];
    selectedSong.phrases.forEach((phrase) => {
      phrase.steps.forEach((step) => {
        list.push({
          globalIdx: list.length,
          ...step,
        });
      });
    });
    return list;
  }, [selectedSong]);

  const currentTargetStep = !songCompleted ? flatSteps[practiceStepIndex] : undefined;

  const stopAutoPlay = useCallback(() => {
    if (autoPlayTimerRef.current !== null) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    setIsAutoPlaying(false);
  }, []);

  const triggerGong = useCallback(() => {
    gamelanAudio.playGong(0.9);
    setGongStrikeAt(Date.now());
    setIsGongRippling(true);
    setLastPlayedNote('Gong Ageng · 64 Hz');
  }, []);

  const strikeKey = useCallback(
    (note: GamelanNote, fromAutoPlay = false) => {
      gamelanAudio.playNote(instrument, note.freqHz, 0.88);
      const now = Date.now();
      setActiveStrikes((prev) => ({ ...prev, [note.key]: now }));
      setLastPlayedNote(
        `${instrument === 'saron' ? 'Saron' : 'Bonang'} ${laras === 'pelog' ? 'Pelog' : 'Slendro'} · Nada ${note.kepatihan} (${note.javaneseName}) · ${note.freqHz} Hz`,
      );

      // Advance interactive guide when user manually hits the expected note
      if (!fromAutoPlay && !isAutoPlaying) {
        const expected = flatSteps[practiceStepIndex];
        if (expected && expected.key === note.key && !songCompleted) {
          if (expected.gong) {
            window.setTimeout(() => {
              gamelanAudio.playGong(0.75);
              setGongStrikeAt(Date.now());
              setIsGongRippling(true);
            }, 180);
          }
          if (practiceStepIndex + 1 >= flatSteps.length) {
            setSongCompleted(true);
          } else {
            setPracticeStepIndex((idx) => idx + 1);
          }
        }
      }
    },
    [instrument, laras, isAutoPlaying, flatSteps, practiceStepIndex, songCompleted],
  );

  // Clean up strike glow states smoothly
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setActiveStrikes((prev) => {
        let changed = false;
        const next: Record<string, number> = {};
        for (const [k, ts] of Object.entries(prev)) {
          if (now - ts < 550) {
            next[k] = ts;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 80);
    return () => window.clearInterval(interval);
  }, []);

  // Keyboard shortcuts: 1-6 for bars, Space/G for Gong, R for Damp (Redam)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const note = scaleNotes.find((n) => n.key === e.key);
        if (note) {
          strikeKey(note);
        }
      } else if (e.key === ' ' || e.key.toLowerCase() === 'g') {
        e.preventDefault();
        triggerGong();
      } else if (e.key.toLowerCase() === 'r') {
        gamelanAudio.dampAll();
        setLastPlayedNote('Nada diredam (teknik pathet)');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scaleNotes, strikeKey, triggerGong]);

  // Switch song & align Laras automatically
  const handleSelectSong = (songId: string) => {
    stopAutoPlay();
    const song = GAMELAN_SONGS.find((s) => s.id === songId);
    if (song) {
      setSelectedSongId(song.id);
      setLaras(song.laras);
      setPracticeStepIndex(0);
      setSongCompleted(false);
    }
  };

  // Auto-play demo loop
  const startAutoPlay = () => {
    stopAutoPlay();
    if (laras !== selectedSong.laras) {
      setLaras(selectedSong.laras);
    }
    setSongCompleted(false);
    setIsAutoPlaying(true);

    let cursor = practiceStepIndex >= flatSteps.length || songCompleted ? 0 : practiceStepIndex;
    setPracticeStepIndex(cursor);

    const scheduleNext = () => {
      if (cursor >= flatSteps.length) {
        setIsAutoPlaying(false);
        setSongCompleted(true);
        return;
      }

      const step = flatSteps[cursor];
      const targetScale = GAMELAN_SCALES[selectedSong.laras];
      const note = targetScale.find((n) => n.key === step.key);

      if (note) {
        gamelanAudio.playNote(instrument, note.freqHz, 0.88);
        setActiveStrikes((prev) => ({ ...prev, [note.key]: Date.now() }));
        setLastPlayedNote(
          `${selectedSong.title} · "${step.lyric}" · Nada ${note.kepatihan} (${note.javaneseName})`,
        );
      }

      if (step.gong) {
        window.setTimeout(() => {
          gamelanAudio.playGong(0.75);
          setGongStrikeAt(Date.now());
          setIsGongRippling(true);
        }, 160);
      }

      setPracticeStepIndex(cursor);
      cursor += 1;

      if (cursor < flatSteps.length) {
        const delay = step.gong ? selectedSong.tempoMs * 1.45 : selectedSong.tempoMs;
        autoPlayTimerRef.current = window.setTimeout(scheduleNext, delay);
      } else {
        autoPlayTimerRef.current = window.setTimeout(() => {
          setIsAutoPlaying(false);
          setSongCompleted(true);
        }, selectedSong.tempoMs);
      }
    };

    scheduleNext();
  };

  useEffect(() => {
    return () => {
      if (autoPlayTimerRef.current !== null) {
        window.clearTimeout(autoPlayTimerRef.current);
      }
    };
  }, []);

  // Live Web Audio resonance spectrum visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const buffer = new Uint8Array(64);

    const draw = () => {
      const analyser = gamelanAudio.getAnalyser();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (analyser) {
        analyser.getByteFrequencyData(buffer);
      } else {
        buffer.fill(0);
      }

      const barCount = 32;
      const gap = 3;
      const barWidth = (canvas.width - gap * (barCount - 1)) / barCount;

      for (let i = 0; i < barCount; i++) {
        const value = buffer[i] / 255;
        const height = Math.max(2, value * canvas.height * 0.92);
        const x = i * (barWidth + gap);
        const y = canvas.height - height;
        ctx.fillStyle = value > 0.15 ? '#D4A34B' : 'rgba(239, 233, 220, 0.14)';
        ctx.fillRect(x, y, barWidth, height);
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!isGongRippling) return;
    const t = window.setTimeout(() => setIsGongRippling(false), 680);
    return () => window.clearTimeout(t);
  }, [gongStrikeAt, isGongRippling]);

  const handleVolumeChange = (nextVal: number) => {
    setVolume(nextVal);
    gamelanAudio.setMasterVolume(nextVal / 100);
  };

  const handleResetGuide = () => {
    stopAutoPlay();
    setPracticeStepIndex(0);
    setSongCompleted(false);
  };

  return (
    <section id="simulasi" className="py-16 md:py-24 border-t border-[#EFE9DC]/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4A34B] mb-2">
              Bagian 01 · Studio Interaktif
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FBF7EE] text-balance">
              Simulasi Gamelan Virtual
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B6ADA0] max-w-2xl leading-relaxed">
              Klik langsung bilah perunggu atau tekan tombol angka{' '}
              <span className="font-mono-tabular text-[#EFE9DC]">1</span> sampai{' '}
              <span className="font-mono-tabular text-[#EFE9DC]">6</span> di keyboard untuk membunyikan nada,{' '}
              <span className="font-mono-tabular text-[#EFE9DC]">Spasi</span> untuk Gong Ageng, dan{' '}
              <span className="font-mono-tabular text-[#EFE9DC]">R</span> untuk meredam dengung.
            </p>
          </div>

          {/* Live Web Audio Spectrum */}
          <div className="flex items-center gap-4 bg-[#191714] border border-[#EFE9DC]/10 rounded-xl px-4 py-3 shrink-0">
            <div className="flex flex-col min-w-[175px]">
              <span className="text-[11px] uppercase tracking-wider text-[#8C8376]">
                Resonansi Akustik
              </span>
              <span className="text-xs font-medium text-[#EFE9DC] truncate max-w-[230px] mt-0.5">
                {lastPlayedNote}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={128}
              height={32}
              aria-label="Visualisasi spektrum frekuensi suara gamelan"
              className="shrink-0"
            />
          </div>
        </div>

        {/* Workspace Toolbar */}
        <div className="bg-[#191714] border border-[#EFE9DC]/10 rounded-t-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Instrument Switcher */}
            <div
              role="group"
              aria-label="Pilih instrumen gamelan"
              className="inline-flex items-center bg-[#11100E] border border-[#EFE9DC]/10 rounded-lg p-1"
            >
              <button
                type="button"
                onClick={() => setInstrument('saron')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  instrument === 'saron'
                    ? 'bg-[#D4A34B] text-[#11100E] font-semibold'
                    : 'text-[#C4BCB0] hover:text-[#FBF7EE]'
                }`}
              >
                Saron Barung
              </button>
              <button
                type="button"
                onClick={() => setInstrument('bonang')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  instrument === 'bonang'
                    ? 'bg-[#D4A34B] text-[#11100E] font-semibold'
                    : 'text-[#C4BCB0] hover:text-[#FBF7EE]'
                }`}
              >
                Bonang Barung
              </button>
            </div>

            {/* Scale (Laras) Switcher */}
            <div
              role="group"
              aria-label="Pilih tangga nada laras"
              className="inline-flex items-center bg-[#11100E] border border-[#EFE9DC]/10 rounded-lg p-1"
            >
              <button
                type="button"
                onClick={() => {
                  stopAutoPlay();
                  setLaras('pelog');
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  laras === 'pelog'
                    ? 'bg-[#2C2720] text-[#E8C070] border border-[#D4A34B]/40'
                    : 'text-[#C4BCB0] hover:text-[#FBF7EE]'
                }`}
              >
                Laras Pelog
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAutoPlay();
                  setLaras('slendro');
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  laras === 'slendro'
                    ? 'bg-[#2C2720] text-[#E8C070] border border-[#D4A34B]/40'
                    : 'text-[#C4BCB0] hover:text-[#FBF7EE]'
                }`}
              >
                Laras Slendro
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Damp Button */}
            <button
              type="button"
              onClick={() => {
                gamelanAudio.dampAll();
                setLastPlayedNote('Nada diredam (teknik pathet)');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#EFE9DC] bg-[#221F1B] hover:bg-[#2C2822] border border-[#EFE9DC]/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Hand className="w-3.5 h-3.5 text-[#D4A34B]" />
              <span>Redam (R)</span>
            </button>

            {/* Volume Slider */}
            <label className="inline-flex items-center gap-2.5 bg-[#11100E] border border-[#EFE9DC]/10 rounded-lg px-3 py-1.5 text-xs text-[#C4BCB0]">
              <Volume2 className="w-3.5 h-3.5 text-[#D4A34B] shrink-0" />
              <span className="whitespace-nowrap">Volume:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume suara gamelan"
                className="w-20 accent-[#D4A34B] cursor-pointer"
              />
              <span className="font-mono-tabular text-[#EFE9DC] w-8 text-right">{volume}%</span>
            </label>
          </div>
        </div>

        {/* Main Interactive Stage */}
        <div className="bg-[#151310] border-x border-b border-[#EFE9DC]/10 rounded-b-2xl p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left / Main Instrument Rack (Saron or Bonang) */}
            <div className="lg:col-span-9 flex flex-col justify-between bg-gradient-to-b from-[#241B13] via-[#1C150F] to-[#15100B] border border-[#D4A34B]/20 rounded-xl p-5 sm:p-7 relative overflow-hidden">
              {/* Carved Teak Frame Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#D4A34B]/15 mb-6">
                <div className="flex items-center gap-3 text-xs text-[#C4BCB0]">
                  <span className="font-medium text-[#EFE9DC]">
                    {instrument === 'saron' ? 'Wilahan Saron Barung' : 'Pencon Bonang Barung'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{laras === 'pelog' ? 'Tangga Nada Pelog' : 'Tangga Nada Slendro'}</span>
                </div>
                <span className="text-xs font-mono-tabular text-[#A89F91]">
                  Keyboard: 1 – 6
                </span>
              </div>

              {instrument === 'saron' ? (
                /* SARON BARUNG: 6 Bronze Bars over Dark Teak Resonator */
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4 items-end py-2">
                  {scaleNotes.map((note) => {
                    const isStruck = Boolean(activeStrikes[note.key]);
                    const isTarget = currentTargetStep?.key === note.key;

                    return (
                      <button
                        key={note.key}
                        type="button"
                        onClick={() => strikeKey(note)}
                        className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A34B] rounded-lg cursor-pointer"
                        aria-label={`Bilah ${note.kepatihan} (${note.javaneseName}), tombol keyboard ${note.key}`}
                      >
                        {/* Target Indicator Ring */}
                        {isTarget && (
                          <span className="mb-2 text-[11px] font-medium text-[#E8C070] whitespace-nowrap">
                            Berikutnya
                          </span>
                        )}
                        {!isTarget && <span className="mb-2 text-[11px] text-transparent select-none">.</span>}

                        {/* Bronze Wilahan Bar */}
                        <div
                          style={{ height: `${Math.round(note.barWidthPercent * 1.9)}px` }}
                          className={`w-full rounded-lg border transition-all duration-100 flex flex-col items-center justify-between py-3 px-2 relative overflow-hidden ${
                            isStruck
                              ? 'translate-y-1 bg-gradient-to-b from-[#F5D388] via-[#D4A34B] to-[#9E7022] border-[#FBF7EE]/70 shadow-[0_0_24px_rgba(212,163,75,0.45)]'
                              : isTarget
                                ? 'bg-gradient-to-b from-[#DFB664] via-[#B88635] to-[#7D561B] border-[#F3D18A] ring-2 ring-[#D4A34B]/60'
                                : 'bg-gradient-to-b from-[#C79A4B] via-[#9C722D] to-[#6E4D19] border-[#E5C17B]/35 group-hover:from-[#D9AD5B] group-hover:via-[#AD7F34]'
                          }`}
                        >
                          {/* Top Brass Mounting Pin */}
                          <span className="w-2.5 h-2.5 rounded-full bg-[#322414] border border-[#F5D388]/40 shrink-0" />

                          {/* Kepatihan Notation */}
                          <div className="flex flex-col items-center">
                            <span className="font-display text-3xl sm:text-4xl font-bold text-[#1A1208] leading-none">
                              {note.kepatihan}
                            </span>
                            <span className="mt-1 text-[11px] font-semibold text-[#2A1D0B]">
                              {note.javaneseName}
                            </span>
                          </div>

                          {/* Bottom Brass Mounting Pin */}
                          <span className="w-2.5 h-2.5 rounded-full bg-[#322414] border border-[#F5D388]/40 shrink-0" />
                        </div>

                        {/* Keycap & Hz Footer */}
                        <div className="mt-3 flex flex-col items-center gap-0.5">
                          <span
                            className={`font-mono-tabular text-xs px-2 py-0.5 rounded border ${
                              isStruck
                                ? 'bg-[#D4A34B] text-[#11100E] border-[#D4A34B] font-semibold'
                                : 'bg-[#11100E] text-[#EFE9DC] border-[#EFE9DC]/15'
                            }`}
                          >
                            {note.key}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[#8C8376]">
                            {note.freqHz} Hz
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* BONANG BARUNG: 6 Bronze Kettle Pencon on Cord Frame */
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 items-center py-5">
                  {scaleNotes.map((note) => {
                    const isStruck = Boolean(activeStrikes[note.key]);
                    const isTarget = currentTargetStep?.key === note.key;

                    return (
                      <button
                        key={note.key}
                        type="button"
                        onClick={() => strikeKey(note)}
                        className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A34B] rounded-xl py-2 cursor-pointer"
                        aria-label={`Pencon Bonang ${note.kepatihan} (${note.javaneseName}), tombol keyboard ${note.key}`}
                      >
                        {isTarget ? (
                          <span className="mb-2 text-[11px] font-medium text-[#E8C070] whitespace-nowrap">
                            Berikutnya
                          </span>
                        ) : (
                          <span className="mb-2 text-[11px] text-transparent select-none">.</span>
                        )}

                        <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28">
                          {/* Acoustic Ripple */}
                          {isStruck && (
                            <span
                              key={activeStrikes[note.key]}
                              className="absolute inset-0 rounded-full border-2 border-[#E8C070] animate-bronze-ripple pointer-events-none"
                            />
                          )}

                          {/* Kettle Outer Rim */}
                          <div
                            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center border transition-transform duration-100 ${
                              isStruck
                                ? 'scale-95 bg-[radial-gradient(circle_at_35%_30%,#F8DF9D,#D4A34B_55%,#6E4C17)] border-[#FBF7EE]/70 shadow-[0_0_24px_rgba(212,163,75,0.45)]'
                                : isTarget
                                  ? 'bg-[radial-gradient(circle_at_35%_30%,#E5BE6C,#AF7E30_55%,#563B12)] border-[#F5D388] ring-2 ring-[#D4A34B]/60'
                                  : 'bg-[radial-gradient(circle_at_35%_30%,#CF9F4E,#8B6324_58%,#452F0E)] border-[#E5C17B]/30 group-hover:scale-[1.03]'
                            }`}
                          >
                            {/* Raised Center Boss (Pencu) */}
                            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FCE7B2,#D4A34B_65%,#7E591D)] border border-[#FBF7EE]/30 flex flex-col items-center justify-center shadow-inner">
                              <span className="font-display text-lg font-bold text-[#1A1208] leading-none">
                                {note.kepatihan}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 flex flex-col items-center gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-mono-tabular text-xs px-2 py-0.5 rounded border ${
                                isStruck
                                  ? 'bg-[#D4A34B] text-[#11100E] border-[#D4A34B] font-semibold'
                                  : 'bg-[#11100E] text-[#EFE9DC] border-[#EFE9DC]/15'
                              }`}
                            >
                              {note.key}
                            </span>
                            <span className="text-xs text-[#EFE9DC] font-medium">
                              {note.javaneseName}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[#8C8376]">
                            {note.freqHz} Hz
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Bottom Teak Rancakan Trim */}
              <div className="mt-4 pt-3 border-t border-[#D4A34B]/15 flex items-center justify-between text-xs text-[#9C9386]">
                <span>{instrument === 'saron' ? 'Bilah perunggu tempa · Pukul tengah bilah' : 'Pencon perunggu · Pukul bagian pencu'}</span>
                <span className="font-mono-tabular hidden sm:inline">440 Hz ref · Ombak 2.4 Hz</span>
              </div>
            </div>

            {/* Right Companion Stage: Gong Ageng */}
            <div className="lg:col-span-3 bg-gradient-to-b from-[#1E1914] to-[#13100D] border border-[#EFE9DC]/10 rounded-xl p-5 flex flex-col items-center justify-between text-center">
              <div className="w-full flex items-center justify-between text-xs text-[#A89F91]">
                <span className="font-medium text-[#EFE9DC]">Gong Ageng</span>
                <span className="font-mono-tabular">Spasi / G</span>
              </div>

              <button
                type="button"
                onClick={triggerGong}
                aria-label="Bunyikan Gong Ageng"
                className="group relative my-4 w-36 h-36 sm:w-40 sm:h-40 rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A34B] cursor-pointer"
              >
                {isGongRippling && (
                  <span
                    key={gongStrikeAt}
                    className="absolute inset-0 rounded-full border-2 border-[#D4A34B] animate-bronze-ripple pointer-events-none"
                  />
                )}
                <div
                  className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center border transition-transform duration-150 ${
                    isGongRippling
                      ? 'scale-95 bg-[radial-gradient(circle_at_35%_30%,#E5BE6C,#8F6523_55%,#3A280E)] border-[#F5D388] shadow-[0_0_32px_rgba(212,163,75,0.4)]'
                      : 'bg-[radial-gradient(circle_at_35%_30%,#BE8F3F,#73511C_60%,#2E200C)] border-[#D4A34B]/40 group-hover:scale-[1.03]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[radial-gradient(circle_at_35%_30%,#F9E2A8,#C99640_65%,#6D4C19)] border border-[#FBF7EE]/30 shadow-md" />
                </div>
              </button>

              <p className="text-xs text-[#A89F91] leading-relaxed">
                Penanda akhir frasa lagu (<span className="italic">gongan</span>) dengan dengung rendah 64 Hz.
              </p>
            </div>
          </div>

          {/* Interactive Song Notation Guide (Panduan Notasi Lagu Daerah) */}
          <div id="notasi" className="mt-8 pt-8 border-t border-[#EFE9DC]/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF7EE]">
                  Panduan Notasi Lagu Daerah
                </h3>
                <p className="text-sm text-[#A89F91] mt-1">
                  Pilih lagu lalu tekan bilah yang disorot untuk berlatih, atau putar contoh otomatis.
                </p>
              </div>

              {/* Song Selector Tabs */}
              <div
                role="tablist"
                aria-label="Pilih lagu daerah"
                className="flex flex-wrap items-center gap-1.5 bg-[#11100E] border border-[#EFE9DC]/10 rounded-lg p-1"
              >
                {GAMELAN_SONGS.map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedSong.id === song.id}
                    onClick={() => handleSelectSong(song.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedSong.id === song.id
                        ? 'bg-[#D4A34B] text-[#11100E] font-semibold'
                        : 'text-[#C4BCB0] hover:text-[#FBF7EE]'
                    }`}
                  >
                    {song.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Song Metadata + Playback Controls */}
            <div className="bg-[#1B1814] border border-[#EFE9DC]/10 rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE9DC]/10">
                <div>
                  <div className="text-lg font-display font-semibold text-[#FBF7EE]">
                    {selectedSong.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A89F91] mt-1">
                    <span>{selectedSong.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>Laras {selectedSong.laras === 'pelog' ? 'Pelog' : 'Slendro'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedSong.character}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {!isAutoPlaying ? (
                    <button
                      type="button"
                      onClick={startAutoPlay}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4A34B] hover:bg-[#E2B45E] text-[#11100E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Putar Contoh</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopAutoPlay}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#EFE9DC] hover:bg-white text-[#11100E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Hentikan</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetGuide}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#EFE9DC] bg-[#26221D] hover:bg-[#312B24] border border-[#EFE9DC]/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ulangi</span>
                  </button>
                </div>
              </div>

              {/* Completion Banner */}
              {songCompleted && (
                <div className="mt-4 px-4 py-3 rounded-lg bg-[#D4A34B]/15 border border-[#D4A34B]/35 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-[#F5D388]">
                    Selesai! Kamu telah menuntaskan melodi <strong className="font-semibold">{selectedSong.title}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={handleResetGuide}
                    className="text-xs font-semibold text-[#11100E] bg-[#D4A34B] px-3 py-1.5 rounded-md hover:bg-[#E2B45E] transition-colors cursor-pointer"
                  >
                    Latihan Lagi
                  </button>
                </div>
              )}

              {/* Phrase-by-Phrase Cipher Notation Grid */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                {selectedSong.phrases.map((phrase, phraseIdx) => {
                  const offset = selectedSong.phrases
                    .slice(0, phraseIdx)
                    .reduce((sum, p) => sum + p.steps.length, 0);

                  return (
                    <div
                      key={phrase.title}
                      className="bg-[#13110E] border border-[#EFE9DC]/10 rounded-lg p-4"
                    >
                      <div className="text-xs text-[#8C8376] mb-3 flex items-center justify-between">
                        <span>{phrase.title}</span>
                        <span className="font-mono-tabular">
                          {phrase.steps.length} ketukan
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {phrase.steps.map((step, stepIdx) => {
                          const globalIdx = offset + stepIdx;
                          const isCurrent = !songCompleted && globalIdx === practiceStepIndex;
                          const isDone = songCompleted || globalIdx < practiceStepIndex;

                          return (
                            <button
                              key={globalIdx}
                              type="button"
                              onClick={() => {
                                const note = scaleNotes.find((n) => n.key === step.key);
                                if (note) {
                                  strikeKey(note);
                                }
                              }}
                              className={`min-w-[46px] px-2.5 py-2 rounded-lg border text-center transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#D4A34B] text-[#11100E] border-[#F5D388] scale-105 shadow-md'
                                  : isDone
                                    ? 'bg-[#252019] text-[#D4A34B] border-[#D4A34B]/30'
                                    : 'bg-[#191714] text-[#EFE9DC] border-[#EFE9DC]/10 hover:border-[#D4A34B]/40'
                              }`}
                            >
                              <div className="font-mono-tabular text-base font-bold leading-none">
                                {step.kepatihan}
                              </div>
                              <div
                                className={`text-[11px] mt-1 leading-tight ${
                                  isCurrent ? 'text-[#1A1208] font-semibold' : 'text-[#A89F91]'
                                }`}
                              >
                                {step.lyric}
                              </div>
                              {step.gong && (
                                <div
                                  className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                                    isCurrent ? 'text-[#1A1208]' : 'text-[#D4A34B]'
                                  }`}
                                >
                                  Gong
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
