import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AUDIO_TRACK_CONFIG } from '../config/experience';
import { ROMANTIC_ECHO_PRESET } from '../utils/audioEffects';
import { clamp, formatAudioTime } from '../utils/letterParser';

const DESKTOP_WAVE_BARS = 14;
const MOBILE_WAVE_BARS = 9;

export interface MusicPlayerHandle {
  playFromGesture: () => void;
}

interface MusicPlayerProps {
  compact?: boolean;
}

export const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(
  function MusicPlayer(_, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
    const desktopBarRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const mobileBarRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const rafRef = useRef<number>(0);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);

    const ensureAudioGraph = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;

      if (!audioCtxRef.current && typeof window !== 'undefined') {
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;

        if (AudioContextCtor) {
          try {
            const ctx = new AudioContextCtor();
            const source = ctx.createMediaElementSource(audio);

            const masterBoost = ctx.createGain();
            masterBoost.gain.value = ROMANTIC_ECHO_PRESET.masterBoost;

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.value = -8;
            compressor.knee.value = 14;
            compressor.ratio.value = 3.5;
            compressor.attack.value = 0.005;
            compressor.release.value = 0.18;

            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.8;

            // Clear dry path
            const dryGain = ctx.createGain();
            dryGain.gain.value = ROMANTIC_ECHO_PRESET.dryGain;
            source.connect(dryGain);
            dryGain.connect(masterBoost);

            // Lightweight Tap 1 Echo (warm, gentle room tail)
            const delay1 = ctx.createDelay(1.2);
            delay1.delayTime.value = ROMANTIC_ECHO_PRESET.tap1DelaySec;
            const filter1 = ctx.createBiquadFilter();
            filter1.type = 'lowpass';
            filter1.frequency.value = ROMANTIC_ECHO_PRESET.tap1LowpassHz;
            const feedback1 = ctx.createGain();
            feedback1.gain.value = ROMANTIC_ECHO_PRESET.tap1Feedback;
            const wet1 = ctx.createGain();
            wet1.gain.value = ROMANTIC_ECHO_PRESET.tap1WetGain;

            source.connect(delay1);
            delay1.connect(filter1);
            filter1.connect(feedback1);
            feedback1.connect(delay1);
            filter1.connect(wet1);
            wet1.connect(masterBoost);

            // Lightweight Tap 2 Echo
            const delay2 = ctx.createDelay(1.2);
            delay2.delayTime.value = ROMANTIC_ECHO_PRESET.tap2DelaySec;
            const filter2 = ctx.createBiquadFilter();
            filter2.type = 'lowpass';
            filter2.frequency.value = ROMANTIC_ECHO_PRESET.tap2LowpassHz;
            const feedback2 = ctx.createGain();
            feedback2.gain.value = ROMANTIC_ECHO_PRESET.tap2Feedback;
            const wet2 = ctx.createGain();
            wet2.gain.value = ROMANTIC_ECHO_PRESET.tap2WetGain;

            source.connect(delay2);
            delay2.connect(filter2);
            filter2.connect(feedback2);
            feedback2.connect(delay2);
            filter2.connect(wet2);
            wet2.connect(masterBoost);

            masterBoost.connect(compressor);
            compressor.connect(analyser);
            analyser.connect(ctx.destination);

            audioCtxRef.current = ctx;
            analyserRef.current = analyser;
            freqDataRef.current = new Uint8Array(
              new ArrayBuffer(analyser.frequencyBinCount)
            );
          } catch {
            // Audio element playback continues safely even if Web Audio graph fails
          }
        }
      }

      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    }, []);

    const startPlayback = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!audio.paused) return;

      ensureAudioGraph();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }, [ensureAudioGraph]);

    useImperativeHandle(
      ref,
      () => ({
        playFromGesture: startPlayback,
      }),
      [startPlayback]
    );

    // Zero-rerender GPU transform visualizer loop (~30fps)
    useEffect(() => {
      const resetBars = () => {
        desktopBarRefs.current.forEach((el, idx) => {
          if (el) {
            const idleH = 0.22 + (idx % 3) * 0.08;
            el.style.opacity = '0.32';
            el.style.transform = `scaleY(${idleH.toFixed(2)})`;
          }
        });
        mobileBarRefs.current.forEach((el, idx) => {
          if (el) {
            const idleH = 0.24 + (idx % 3) * 0.08;
            el.style.opacity = '0.32';
            el.style.transform = `scaleY(${idleH.toFixed(2)})`;
          }
        });
      };

      if (!isPlaying) {
        window.cancelAnimationFrame(rafRef.current);
        resetBars();
        return;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        desktopBarRefs.current.forEach((el, idx) => {
          if (el) {
            el.style.opacity = '0.7';
            el.style.transform = `scaleY(${(0.42 + (idx % 4) * 0.14).toFixed(2)})`;
          }
        });
        return;
      }

      let phase = 0;
      let lastTick = 0;

      const updateVisualizer = (timestamp: number) => {
        if (timestamp - lastTick >= 32) {
          lastTick = timestamp;
          phase += 0.15;

          const analyser = analyserRef.current;
          const freqData = freqDataRef.current;
          let useFreq = false;

          if (analyser && freqData) {
            analyser.getByteFrequencyData(freqData);
            for (let i = 0; i < freqData.length; i += 1) {
              if (freqData[i] > 4) {
                useFreq = true;
                break;
              }
            }
          }

          for (let idx = 0; idx < DESKTOP_WAVE_BARS; idx += 1) {
            const val =
              useFreq && freqData
                ? clamp(0.24 + (freqData[idx % 16] / 255) * 0.76, 0.2, 1)
                : clamp(
                    0.46 +
                      0.28 * Math.sin(phase * 1.3 + idx * 0.52) +
                      0.18 * Math.cos(phase * 0.85 - idx * 0.38),
                    0.2,
                    0.96
                  );

            const desktopEl = desktopBarRefs.current[idx];
            if (desktopEl) {
              desktopEl.style.opacity = String((0.45 + val * 0.55).toFixed(2));
              desktopEl.style.transform = `scaleY(${val.toFixed(2)})`;
            }

            if (idx < MOBILE_WAVE_BARS) {
              const mobileEl = mobileBarRefs.current[idx];
              if (mobileEl) {
                mobileEl.style.opacity = String((0.48 + val * 0.52).toFixed(2));
                mobileEl.style.transform = `scaleY(${val.toFixed(2)})`;
              }
            }
          }
        }

        rafRef.current = window.requestAnimationFrame(updateVisualizer);
      };

      rafRef.current = window.requestAnimationFrame(updateVisualizer);
      return () => {
        window.cancelAnimationFrame(rafRef.current);
      };
    }, [isPlaying]);

    useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = volume;
      audio.muted = isMuted;
    }, [volume, isMuted]);

    const togglePlay = async () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        return;
      }

      ensureAudioGraph();
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const audio = audioRef.current;
      if (!audio) return;
      const nextTime = Number(e.target.value);
      if (Number.isFinite(nextTime)) {
        audio.currentTime = nextTime;
        setCurrentTime(nextTime);
      }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextVol = clamp(Number(e.target.value), 0, 1);
      setVolume(nextVol);
      if (nextVol > 0 && isMuted) {
        setIsMuted(false);
      } else if (nextVol === 0) {
        setIsMuted(true);
      }
    };

    const toggleMute = () => {
      setIsMuted((prev) => !prev);
    };

    const progressRatio =
      duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0;

    return (
      <aside
        dir="rtl"
        aria-label={`مشغل أغنية ${AUDIO_TRACK_CONFIG.title}`}
        data-testid="music-player"
        data-playing={isPlaying ? 'true' : 'false'}
        className="fixed z-40 transition-all duration-500 bottom-3 left-3 right-3 sm:max-w-[440px] sm:mx-auto lg:mx-0 lg:left-auto lg:right-6 lg:bottom-6 lg:w-[324px]"
      >
        <audio
          ref={audioRef}
          src={AUDIO_TRACK_CONFIG.src}
          preload="auto"
          loop
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />

        {/* Transparent Frosted-Glass Vinyl Turntable Deck */}
        <div
          className="relative overflow-hidden rounded-[20px] backdrop-blur-xl border border-white/20 px-3.5 py-2.5 lg:px-4 lg:py-3.5"
          style={{
            background:
              'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 190, 210, 0.035) 55%, rgba(255, 255, 255, 0.02) 100%)',
            boxShadow:
              '0 18px 46px -14px rgba(0, 0, 0, 0.65), 0 0 26px -12px rgba(255, 110, 145, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
          }}
        >
          {/* DESKTOP TURNTABLE DECK LAYOUT */}
          <div className="hidden lg:flex items-center gap-3.5 relative z-10">
            {/* Spinning Translucent Crystal Vinyl Disc + Tonearm */}
            <div className="relative shrink-0 w-[72px] h-[72px] flex items-center justify-center">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={
                  isPlaying ? 'إيقاف مؤقت' : `تشغيل ${AUDIO_TRACK_CONFIG.title}`
                }
                data-testid="play-pause-btn"
                className="group relative w-[68px] h-[68px] rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 transition-transform hover:scale-[1.03] active:scale-[0.97]"
              >
                {/* Spinning SVG Translucent Glass Vinyl */}
                <svg
                  viewBox="0 0 80 80"
                  className={`w-full h-full artwork-spin ${
                    isPlaying ? '' : 'artwork-paused'
                  }`}
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="vinylGlassBody" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
                      <stop offset="42%" stopColor="rgba(90,14,36,0.45)" />
                      <stop offset="80%" stopColor="rgba(36,6,18,0.62)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0.22)" />
                    </radialGradient>
                    <linearGradient id="vinylSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                      <stop offset="45%" stopColor="rgba(255,255,255,0)" />
                      <stop offset="100%" stopColor="rgba(253,164,175,0.28)" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="40"
                    cy="40"
                    r="38"
                    fill="url(#vinylGlassBody)"
                    stroke="rgba(255,255,255,0.32)"
                    strokeWidth="1.2"
                  />
                  {/* Vinyl Grooves */}
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="rgba(255,255,255,0.13)"
                    strokeWidth="0.7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="26"
                    fill="none"
                    stroke="rgba(255,255,255,0.11)"
                    strokeWidth="0.7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="20"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="0.7"
                  />
                  {/* Diagonal Crystal Reflection */}
                  <path
                    d="M12 22 A36 36 0 0 1 58 12 L46 34 A12 12 0 0 0 34 46 Z"
                    fill="url(#vinylSheen)"
                    opacity="0.65"
                  />
                  {/* Center Rose-Glass Label */}
                  <circle
                    cx="40"
                    cy="40"
                    r="14"
                    fill="rgba(225, 29, 72, 0.55)"
                    stroke="rgba(255, 228, 230, 0.55)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Center Play/Pause Affordance */}
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current -translate-x-[1px]" />
                  )}
                </span>
              </button>

              {/* Delicate Pivoting Glass-Silver Tonearm */}
              <svg
                width="26"
                height="44"
                viewBox="0 0 26 44"
                fill="none"
                aria-hidden="true"
                className={`pointer-events-none absolute -top-1 -left-1 origin-[7px_7px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isPlaying ? 'rotate-[16deg]' : 'rotate-[-14deg]'
                }`}
              >
                <circle
                  cx="7"
                  cy="7"
                  r="4.2"
                  fill="rgba(255,255,255,0.28)"
                  stroke="rgba(255,228,230,0.75)"
                  strokeWidth="1"
                />
                <path
                  d="M7 10 L11 28 L17 36"
                  stroke="rgba(255,241,242,0.85)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="15"
                  y="34.5"
                  width="4.5"
                  height="6"
                  rx="1.2"
                  transform="rotate(-32 15 34.5)"
                  fill="#fda4af"
                />
              </svg>
            </div>

            {/* Left Deck Column: Title + Wave Spectrum + Seek + Volume */}
            <div className="min-w-0 flex-1 flex flex-col gap-2">
              {/* Header Row: Track Title + Mirror-Wave Spectrum */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <p className="font-display-arabic text-xl font-bold text-white leading-none whitespace-nowrap">
                    {AUDIO_TRACK_CONFIG.title}
                  </p>
                  <svg
                    width="11"
                    height="10"
                    viewBox="0 0 32 30"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path
                      d="M16 27.6C15.5 27.2 3.2 18.7 3.2 9.9C3.2 5.7 6.5 2.5 10.6 2.5C13.1 2.5 15.1 3.7 16 5.6C16.9 3.7 18.9 2.5 21.4 2.5C25.5 2.5 28.8 5.7 28.8 9.9C28.8 18.7 16.5 27.2 16 27.6Z"
                      fill="#fda4af"
                    />
                  </svg>
                </div>

                {/* Symmetrical Mirror-Wave Spectrum */}
                <div
                  className="flex items-center gap-[3px] h-5 shrink-0"
                  data-testid="audio-visualizer"
                  aria-hidden="true"
                >
                  {Array.from({ length: DESKTOP_WAVE_BARS }, (_, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        desktopBarRefs.current[idx] = el;
                      }}
                      className="w-[2px] h-5 rounded-full origin-center"
                      style={{
                        opacity: 0.32,
                        transform: `scaleY(${(0.22 + (idx % 3) * 0.08).toFixed(2)})`,
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(251,113,133,0.88) 50%, rgba(255,255,255,0.95) 100%)',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Seekable Silk Progress Track */}
              <div className="w-full flex items-center gap-2">
                <span
                  className="text-[11px] text-white/85 tabular-nums font-ui-arabic shrink-0"
                  data-testid="audio-current-time"
                >
                  {formatAudioTime(currentTime)}
                </span>

                <div className="relative flex-1 h-4 flex items-center">
                  <div className="w-full h-[3px] rounded-full bg-white/18 overflow-visible relative pointer-events-none">
                    <div
                      className="h-full rounded-full relative transition-[width] duration-150"
                      style={{
                        width: `${progressRatio}%`,
                        background:
                          'linear-gradient(90deg, rgba(251,113,133,0.9) 0%, #ffffff 100%)',
                      }}
                    >
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,160,185,0.9)]" />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 100}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="شريط تقدم الأغنية"
                    data-testid="audio-seek"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                <span
                  className="text-[11px] text-white/60 tabular-nums font-ui-arabic shrink-0"
                  data-testid="audio-duration"
                >
                  {formatAudioTime(duration)}
                </span>
              </div>

              {/* Bottom Inline Volume Control */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/12">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  aria-label="التحكم في مستوى الصوت"
                  data-testid="volume-slider"
                  className="romantic-range flex-1"
                />
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                  data-testid="mute-btn"
                  className="min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 shrink-0"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* MOBILE & TABLET COMPACT TURNTABLE CONSOLE */}
          <div className="flex lg:hidden items-center gap-2.5 relative z-10">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                isPlaying ? 'إيقاف مؤقت' : `تشغيل ${AUDIO_TRACK_CONFIG.title}`
              }
              className="relative min-w-[44px] min-h-[44px] w-[44px] h-[44px] rounded-full shrink-0 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
            >
              <svg
                viewBox="0 0 80 80"
                className={`w-full h-full artwork-spin ${
                  isPlaying ? '' : 'artwork-paused'
                }`}
                aria-hidden="true"
              >
                <circle
                  cx="40"
                  cy="40"
                  r="38"
                  fill="rgba(48, 10, 24, 0.55)"
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="27"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="14"
                  fill="rgba(225, 29, 72, 0.55)"
                  stroke="rgba(255, 228, 230, 0.55)"
                  strokeWidth="1"
                />
              </svg>
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-white">
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current -translate-x-[1px]" />
                )}
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="font-display-arabic text-base font-bold text-white leading-none whitespace-nowrap">
                  {AUDIO_TRACK_CONFIG.title}
                </p>
                <div className="flex items-center gap-[2.5px] h-3.5" aria-hidden="true">
                  {Array.from({ length: MOBILE_WAVE_BARS }, (_, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        mobileBarRefs.current[idx] = el;
                      }}
                      className="w-[2px] h-3.5 rounded-full origin-center"
                      style={{
                        opacity: 0.32,
                        transform: `scaleY(${(0.24 + (idx % 3) * 0.08).toFixed(2)})`,
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(251,113,133,0.88) 50%, rgba(255,255,255,0.95) 100%)',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-white/85 tabular-nums shrink-0">
                  {formatAudioTime(currentTime)}
                </span>
                <div className="relative flex-1 h-4 flex items-center">
                  <div className="w-full h-[3px] rounded-full bg-white/18 overflow-hidden pointer-events-none">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progressRatio}%`,
                        background:
                          'linear-gradient(90deg, rgba(251,113,133,0.9) 0%, #ffffff 100%)',
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 100}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="شريط تقدم الأغنية"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="text-[10px] text-white/60 tabular-nums shrink-0">
                  {formatAudioTime(duration)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white/85 hover:text-white cursor-pointer shrink-0"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </aside>
    );
  }
);
