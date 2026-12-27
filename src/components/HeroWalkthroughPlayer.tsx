import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Pause, Play, RotateCcw, Upload } from 'lucide-react';

const STEP_DURATION_MS = 4000;
const TICK_MS = 80;

const WALKTHROUGH_SCENES = [
  {
    index: 0,
    label: '01 Job Description',
    caption: 'Enter your role, experience target, and core requirements.',
  },
  {
    index: 1,
    label: '02 Upload CVs',
    caption: 'Paste or upload candidate resumes — HirePulse AI reads every one.',
  },
  {
    index: 2,
    label: '03 Ranked Results',
    caption: 'Receive instant match scores, reasoning, and interview prompts.',
  },
];

export function HeroWalkthroughPlayer() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + TICK_MS;
        if (next >= STEP_DURATION_MS) {
          setActiveStep((step) => (step + 1) % WALKTHROUGH_SCENES.length);
          return 0;
        }
        return next;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [playing]);

  const selectStep = (index: number) => {
    setActiveStep(index);
    setElapsedMs(0);
  };

  const handleRestart = () => {
    setActiveStep(0);
    setElapsedMs(0);
    setPlaying(true);
  };

  const stepProgress = Math.min(100, (elapsedMs / STEP_DURATION_MS) * 100);
  const totalProgress = ((activeStep * 100) + stepProgress) / WALKTHROUGH_SCENES.length;
  const formattedSeconds = `0:0${Math.min(9, Math.floor(((activeStep * STEP_DURATION_MS) + elapsedMs) / 1000))}`;
  const currentScene = WALKTHROUGH_SCENES[activeStep];

  return (
    <div className="w-full rounded-xl border border-slate-700/80 bg-navy-900 text-white overflow-hidden flex flex-col justify-between min-h-[340px] lg:min-h-[390px]">
      {/* Top window bar */}
      <div className="px-5 py-3.5 bg-navy-950/70 border-b border-slate-800 flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-blue-200 truncate">
          How HirePulse AI Works · 3-Step Walkthrough
        </p>
        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
          {formattedSeconds} / 0:12
        </span>
      </div>

      {/* Animated scene viewport */}
      <div className="flex-1 p-6 sm:p-7 flex flex-col justify-center">
        {activeStep === 0 && (
          <div className="space-y-4 transition-opacity duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-blue-300">Step 01</span>
              <span className="text-xs text-emerald-300 font-medium">Criteria Ready</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Add Job Description
            </h3>
            <div className="rounded-lg bg-navy-800/90 border border-slate-700/80 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2.5">
                <span className="text-slate-400">Role Title</span>
                <span className="font-semibold text-white">Job Role &amp; Seniority</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2.5">
                <span className="text-slate-400">Core Skills</span>
                <span className="text-blue-200 font-medium">Auto-extracted from your JD</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Experience Target</span>
                <span className="font-mono text-white tabular-nums">Set by hiring team</span>
              </div>
            </div>
          </div>
        )}

        {activeStep === 1 && (
          <div className="space-y-4 transition-opacity duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-blue-300">Step 02</span>
              <span className="text-xs text-blue-200 font-medium inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                Analyzing Batch
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Upload or Paste Candidate CVs
            </h3>
            <div className="space-y-2.5">
              {[
                { label: 'Candidate CV #1', pct: Math.min(100, Math.round(stepProgress * 1.4)) },
                { label: 'Candidate CV #2', pct: Math.min(100, Math.max(12, Math.round(stepProgress * 1.15))) },
                { label: 'Candidate CV #3', pct: Math.min(100, Math.max(5, Math.round(stepProgress * 0.95))) },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-lg bg-navy-800/90 border border-slate-700/80 px-4 py-3 flex items-center gap-3"
                >
                  <FileText className="w-4 h-4 text-blue-300 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-200 font-medium">{row.label}</span>
                      <span className="font-mono text-slate-300 tabular-nums">{row.pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-navy-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cobalt-500 rounded-full transition-all duration-100"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeStep === 2 && (
          <div className="space-y-4 transition-opacity duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-blue-300">Step 03</span>
              <span className="text-xs text-emerald-300 font-medium inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Shortlist Ready
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Get Instant Ranked Results
            </h3>
            <div className="space-y-2.5">
              {[
                { rank: '#1', tier: 'Strong Match', score: 94, barColor: 'bg-emerald-500', textColor: 'text-emerald-300' },
                { rank: '#2', tier: 'Shortlist', score: 81, barColor: 'bg-cobalt-500', textColor: 'text-blue-200' },
                { rank: '#3', tier: 'Review', score: 62, barColor: 'bg-amber-400', textColor: 'text-amber-300' },
              ].map((item) => (
                <div
                  key={item.rank}
                  className="rounded-lg bg-navy-800/90 border border-slate-700/80 px-4 py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">{item.rank}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">Ranked Candidate</p>
                      <p className={`text-[11px] font-medium ${item.textColor}`}>{item.tier}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-20 h-1.5 bg-navy-950 rounded-full overflow-hidden hidden sm:block">
                      <div
                        className={`h-full rounded-full ${item.barColor}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                    <span className="font-mono text-sm font-semibold text-white tabular-nums w-10 text-right">
                      {item.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Includes AI reasoning, skill gaps, and 2 interview questions per candidate.
            </p>
          </div>
        )}
      </div>

      {/* Player caption + controls */}
      <div className="px-5 py-4 bg-navy-950/80 border-t border-slate-800 space-y-3">
        <div className="w-full h-1.5 bg-navy-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-cobalt-500 rounded-full transition-all duration-100"
            style={{ width: `${totalProgress}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((prev) => !prev)}
              aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white transition-colors cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label="Restart walkthrough"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-slate-300 hidden sm:inline ml-1 truncate max-w-[180px]">
              {currentScene.caption}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {WALKTHROUGH_SCENES.map((scene) => {
              const active = scene.index === activeStep;
              return (
                <button
                  key={scene.index}
                  type="button"
                  onClick={() => selectStep(scene.index)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-navy-900 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-navy-800'
                  }`}
                >
                  {scene.label.slice(0, 2)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
