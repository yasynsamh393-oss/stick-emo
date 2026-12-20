import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { StartSetup } from './components/StartSetup';
import { IdeasBoard } from './components/IdeasBoard';
import { VoiceoverStudio } from './components/VoiceoverStudio';
import { ReelStage } from './components/ReelStage';
import { ShotEditor } from './components/ShotEditor';
import { StudioVoicePanel } from './components/StudioVoicePanel';
import { ExportModal, StillsModal } from './components/StillsModal';
import { ProjectSaveLoadModal } from './components/ProjectSaveLoadModal';
import {
  FLAGSHIP_EPIC_REEL,
  FLAGSHIP_MICROBUS_REEL,
  FLAGSHIP_VOICEOVER_REEL,
  FLAGSHIP_WORDLESS_REEL,
  PRESET_VOICEOVER_IDEAS,
  PRESET_WORDLESS_IDEAS,
} from './engine/presets';
import { createFreeStudioProject, type SerializedProjectResult } from './engine/projectOps';
import { retimeShotsToVoice } from './engine/timing';
import { exportReelToMp4, getRecommendedExportFps, type ExportProgress } from './engine/exporter';
import { postJsonWithProgress, type StreamProgressEvent } from './engine/streamClient';
import type {
  AspectRatio,
  IdeaConstraints,
  LineTiming,
  ReelMode,
  ReelProject,
  ShotConfig,
  StudioStep,
  VideoFormat,
  VoiceoverIdea,
  VoiceoverScript,
  WordlessIdea,
} from './types/stickman';

function getRotatedBatch<T>(pool: T[], offset: number, count: number): T[] {
  if (pool.length <= count) return pool;
  const out: T[] = [];
  for (let i = 0; i < count; i++) {
    out.push(pool[(offset + i) % pool.length]);
  }
  return out;
}

export function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [step, setStep] = useState<StudioStep>(autostart ? 'studio' : 'start');
  const [videoFormat, setVideoFormat] = useState<VideoFormat>('reel');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [duration, setDuration] = useState<number>(30);
  const [mode, setMode] = useState<ReelMode>('wordless');
  const [constraints, setConstraints] = useState<IdeaConstraints>({
    genre: '',
    place: '',
    topic: '',
    mustInclude: '',
    forbidden: '',
    selectedSets: [],
    selectedProps: [],
    selectedSymptoms: [],
    selectedCharacters: [],
  });

  const [presetOffset, setPresetOffset] = useState<number>(0);
  const [ideaVarietySeed, setIdeaVarietySeed] = useState<number>(0);
  const [seenIdeaTitles, setSeenIdeaTitles] = useState<string[]>([]);
  const [wordlessIdeas, setWordlessIdeas] = useState<WordlessIdea[]>(() =>
    getRotatedBatch(PRESET_WORDLESS_IDEAS, 0, 10)
  );
  const [voiceoverIdeas, setVoiceoverIdeas] = useState<VoiceoverIdea[]>(() =>
    getRotatedBatch(PRESET_VOICEOVER_IDEAS, 0, 12)
  );
  const [selectedIdea, setSelectedIdea] = useState<WordlessIdea | VoiceoverIdea | null>(null);

  const handleChangeVideoFormat = (fmt: VideoFormat) => {
    setVideoFormat(fmt);
    if (fmt === 'long') {
      if (duration <= 120) setDuration(180);
      setAspectRatio('16:9');
    } else {
      if (duration > 120) setDuration(60);
      setAspectRatio('9:16');
    }
  };

  const [voiceScript, setVoiceScript] = useState<VoiceoverScript>(
    FLAGSHIP_VOICEOVER_REEL.voiceScript!
  );
  const [voiceAudioBase64, setVoiceAudioBase64] = useState<string | null>(null);
  const [voiceDuration, setVoiceDuration] = useState<number | null>(null);
  const [lineTimings, setLineTimings] = useState<LineTiming[]>(
    FLAGSHIP_VOICEOVER_REEL.lineTimings || []
  );

  const [project, setProject] = useState<ReelProject>(FLAGSHIP_WORDLESS_REEL);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [selectedShotId, setSelectedShotId] = useState<string | null>(
    FLAGSHIP_WORDLESS_REEL.shots[0]?.id ?? null
  );
  const [selectedActorIdx, setSelectedActorIdx] = useState<number>(0);
  const [selectedElementIdx, setSelectedElementIdx] = useState<number>(0);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<StreamProgressEvent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [stillsOpen, setStillsOpen] = useState(false);
  const [saveLoadModal, setSaveLoadModal] = useState<{
    open: boolean;
    tab: 'save' | 'load';
  }>({ open: false, tab: 'save' });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportFilename, setExportFilename] = useState<string>('stickman-reel.mp4');
  const [exportError, setExportError] = useState<string | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.body.dataset.step = step;
  }, [step]);

  useEffect(() => {
    setSelectedActorIdx(0);
    setSelectedElementIdx(0);
  }, [selectedShotId]);

  const handleGenerateIdeas = async (mixHint?: string) => {
    setIsLoading(true);
    setLoadingProgress({
      phase: 'ideas',
      current: 0,
      total: 4,
      percent: 8,
      message: mode === 'voiceover' ? 'جاري ابتكار 12 فكرة بالتعليق...' : 'جاري ابتكار 10 أفكار صامتة...',
    });
    setErrorMessage(null);
    const nextSeed = ideaVarietySeed + 1;
    setIdeaVarietySeed(nextSeed);
    const currentTitles = (mode === 'wordless' ? wordlessIdeas : voiceoverIdeas).map((i) => i.title);
    const avoidTitles = Array.from(new Set([...seenIdeaTitles, ...currentTitles])).slice(-24);
    try {
      const data = await postJsonWithProgress(
        '/api/ideas',
        {
          mode,
          duration,
          videoFormat,
          constraints,
          mixHint,
          avoidTitles,
          varietySeed: nextSeed,
        },
        'تعذر توليد الأفكار.',
        {
          timeoutMs: 120_000,
          onProgress: setLoadingProgress,
        }
      );
      const nextIdeas = Array.isArray(data.ideas) ? data.ideas : [];
      if (nextIdeas.length === 0) {
        throw new Error('لم يرجع الخادم أفكاراً صالحة، حاول مرة أخرى أو اعرض الأفكار الجاهزة.');
      }
      if (mode === 'wordless') {
        setWordlessIdeas(nextIdeas as WordlessIdea[]);
      } else {
        setVoiceoverIdeas(nextIdeas as VoiceoverIdea[]);
      }
      setSeenIdeaTitles((prev) =>
        Array.from(
          new Set([...prev, ...nextIdeas.map((i: { title?: string }) => String(i.title || ''))])
        ).slice(-36)
      );
      setStep('ideas');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.');
    } finally {
      setIsLoading(false);
      setLoadingProgress(null);
    }
  };

  const handleLoadPresetIdeas = () => {
    setErrorMessage(null);
    setStep('ideas');
  };

  const handleShufflePresetIdeas = () => {
    setErrorMessage(null);
    const nextOffset = presetOffset + 4;
    setPresetOffset(nextOffset);
    setWordlessIdeas(getRotatedBatch(PRESET_WORDLESS_IDEAS, nextOffset, 10));
    setVoiceoverIdeas(getRotatedBatch(PRESET_VOICEOVER_IDEAS, nextOffset, 12));
  };

  const handleOpenFreeStudio = () => {
    setErrorMessage(null);
    const freeProj: ReelProject = {
      ...createFreeStudioProject(3),
      videoFormat,
      aspectRatio,
    };
    setMode('wordless');
    setProject(freeProj);
    setSelectedShotId(freeProj.shots[0]?.id ?? null);
    setCurrentTime(0);
    setVoiceAudioBase64(null);
    setVoiceDuration(null);
    setLineTimings([]);
    setStep('studio');
  };

  const handleLoadProjectFromText = (res: SerializedProjectResult) => {
    setErrorMessage(null);
    setProject(res.project);
    setMode(res.project.mode);
    setVideoFormat(res.project.videoFormat ?? (res.project.duration > 120 ? 'long' : 'reel'));
    setAspectRatio(res.project.aspectRatio ?? '9:16');
    setDuration(res.project.duration);
    setSelectedShotId(res.project.shots[0]?.id ?? null);
    setCurrentTime(0);
    if (res.project.voiceScript) {
      setVoiceScript(res.project.voiceScript);
    }
    setLineTimings(res.project.lineTimings || []);
    setVoiceAudioBase64(res.voiceAudioBase64);
    setVoiceDuration(res.voiceDuration);
    setStep('studio');
  };

  const handleLoadDemoReel = (preset: 'wordless' | 'voiceover' | 'microbus' | 'epic') => {
    setErrorMessage(null);
    if (preset === 'epic') {
      setMode('wordless');
      setVideoFormat(FLAGSHIP_EPIC_REEL.videoFormat || 'reel');
      setAspectRatio(FLAGSHIP_EPIC_REEL.aspectRatio || '16:9');
      setDuration(FLAGSHIP_EPIC_REEL.targetDuration);
      setProject(FLAGSHIP_EPIC_REEL);
      setSelectedShotId(FLAGSHIP_EPIC_REEL.shots[0]?.id ?? null);
      setCurrentTime(0);
      setVoiceAudioBase64(null);
      setStep('studio');
    } else if (preset === 'microbus') {
      setMode('wordless');
      setVideoFormat('reel');
      setAspectRatio('9:16');
      setDuration(FLAGSHIP_MICROBUS_REEL.targetDuration);
      setProject(FLAGSHIP_MICROBUS_REEL);
      setSelectedShotId(FLAGSHIP_MICROBUS_REEL.shots[0]?.id ?? null);
      setCurrentTime(0);
      setVoiceAudioBase64(null);
      setStep('studio');
    } else if (preset === 'wordless') {
      setMode('wordless');
      setVideoFormat('reel');
      setAspectRatio('9:16');
      setDuration(FLAGSHIP_WORDLESS_REEL.targetDuration);
      setProject(FLAGSHIP_WORDLESS_REEL);
      setSelectedShotId(FLAGSHIP_WORDLESS_REEL.shots[0]?.id ?? null);
      setCurrentTime(0);
      setVoiceAudioBase64(null);
      setStep('studio');
    } else {
      setMode('voiceover');
      setVideoFormat('reel');
      setAspectRatio('9:16');
      setDuration(FLAGSHIP_VOICEOVER_REEL.targetDuration);
      setSelectedIdea(PRESET_VOICEOVER_IDEAS[0]);
      setVoiceScript(FLAGSHIP_VOICEOVER_REEL.voiceScript!);
      setLineTimings(FLAGSHIP_VOICEOVER_REEL.lineTimings || []);
      setProject(FLAGSHIP_VOICEOVER_REEL);
      setSelectedShotId(FLAGSHIP_VOICEOVER_REEL.shots[0]?.id ?? null);
      setCurrentTime(0);
      setStep('voiceover');
    }
  };

  const handleSelectWordlessIdea = async (idea: WordlessIdea) => {
    setSelectedIdea(idea);
    setIsLoading(true);
    setLoadingProgress({ phase: 'produce', current: 0, total: 1, percent: 4, message: 'جاري إخراج المشاهد...' });
    setErrorMessage(null);
    try {
      const data = await postJsonWithProgress(
        '/api/produce',
        {
          mode: 'wordless',
          duration,
          videoFormat,
          aspectRatio,
          title: idea.title,
          idea,
          constraints,
        },
        'تعذر إنتاج خطة اللقطات.',
        {
          timeoutMs: duration > 120 ? 300_000 : 100_000,
          onProgress: setLoadingProgress,
        }
      );
      const produced = data.project as ReelProject;
      setProject(produced);
      setSelectedShotId(produced.shots[0]?.id ?? null);
      setCurrentTime(0);
      setVoiceAudioBase64(null);
      setStep('studio');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'تعذر بناء الفيديو.');
    } finally {
      setIsLoading(false);
      setLoadingProgress(null);
    }
  };

  const handleSelectVoiceoverIdea = async (idea: VoiceoverIdea) => {
    setSelectedIdea(idea);
    setIsLoading(true);
    setLoadingProgress({ phase: 'script', current: 0, total: 1, percent: 5, message: 'جاري تجهيز السكريبت...' });
    setErrorMessage(null);
    try {
      const data = await postJsonWithProgress(
        '/api/script',
        { idea, duration },
        'تعذر كتابة السكريبت الصوتي.',
        {
          timeoutMs: duration > 120 ? 240_000 : 80_000,
          onProgress: setLoadingProgress,
        }
      );
      setVoiceScript(data.script as VoiceoverScript);
      setVoiceAudioBase64(null);
      setVoiceDuration(null);
      setLineTimings([]);
      setStep('voiceover');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'تعذر كتابة السكريبت.');
    } finally {
      setIsLoading(false);
      setLoadingProgress(null);
    }
  };

  const handleSubmitCustomIdea = async (title: string, details: string) => {
    if (mode === 'wordless') {
      await handleSelectWordlessIdea({
        id: `custom-wl-${Date.now()}`,
        title,
        format: 'فكرة مخصصة',
        labels: [title],
        hook: details || title,
        escalation: details || title,
        punchline: 'قفلة تلف وترجع للبداية',
        targetDuration: duration,
      });
    } else {
      await handleSelectVoiceoverIdea({
        id: `custom-vo-${Date.now()}`,
        title,
        genre: 'فكرة مخصصة',
        hookImage: details || title,
        hookLine: title,
        premise: details || title,
        escalation: details || title,
        twist: 'تويست يرجع لأول صورة',
        charactersAndPlaces: 'البطل بكاب أحمر — مكان يومي مصري',
        targetDuration: duration,
      });
    }
  };

  const handleVoiceAnalyzed = (data: {
    wavBase64: string;
    duration: number;
    lines: LineTiming[];
  }) => {
    setVoiceAudioBase64(data.wavBase64);
    setVoiceDuration(data.duration);
    setLineTimings(data.lines);

    // If a voiceover project is already loaded, retime it right away
    if (project.mode === 'voiceover' && project.shots.length > 0) {
      const retimed = retimeShotsToVoice(project.shots, data.lines, data.duration);
      setProject((prev) => ({
        ...prev,
        duration: retimed.duration,
        shots: retimed.shots,
        lineTimings: data.lines,
      }));
    }
  };

  const handleBuildVideoOnVoice = async () => {
    setIsLoading(true);
    setLoadingProgress({ phase: 'produce', current: 0, total: 1, percent: 4, message: 'جاري إخراج اللقطات ومطابقتها بالصوت...' });
    setErrorMessage(null);
    const activeDur = voiceDuration ? Number((voiceDuration + 0.6).toFixed(2)) : duration;
    try {
      const data = await postJsonWithProgress(
        '/api/produce',
        {
          mode: 'voiceover',
          duration: activeDur,
          videoFormat: activeDur > 120 ? 'long' : videoFormat,
          aspectRatio,
          title: selectedIdea?.title || project.title,
          idea: selectedIdea || { title: project.title, lines: voiceScript.lines },
          voiceLines: voiceScript.lines,
          lineTimings,
          constraints,
        },
        'تعذر بناء الفيديو على الصوت.',
        {
          timeoutMs: activeDur > 120 ? 300_000 : 100_000,
          onProgress: setLoadingProgress,
        }
      );
      const nextProj: ReelProject = {
        ...(data.project as ReelProject),
        voiceScript,
        lineTimings,
      };
      setProject(nextProj);
      setSelectedShotId(nextProj.shots[0]?.id ?? null);
      setCurrentTime(0);
      setStep('studio');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ أثناء الإنتاج.');
    } finally {
      setIsLoading(false);
      setLoadingProgress(null);
    }
  };

  const handleExportMp4 = async () => {
    exportAbortRef.current?.abort();
    const controller = new AbortController();
    exportAbortRef.current = controller;

    const targetFps = getRecommendedExportFps(project.duration);
    setExportOpen(true);
    setExportProgress({
      phase: 'rasterizing',
      current: 0,
      total: Math.max(12, Math.round(project.duration * targetFps)),
    });
    setExportError(null);
    if (exportUrl) {
      URL.revokeObjectURL(exportUrl);
      setExportUrl(null);
    }
    try {
      const result = await exportReelToMp4(project, {
        voiceBase64: voiceAudioBase64 ?? undefined,
        fps: targetFps,
        signal: controller.signal,
        onProgress: setExportProgress,
      });
      const url = URL.createObjectURL(result.blob);
      setExportFilename(result.filename);
      setExportUrl(url);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setExportError(err instanceof Error ? err.message : 'فشل تصدير ملف الفيديو.');
    }
  };

  const handleUpdateShot = (shotId: string, updater: (sh: ShotConfig) => ShotConfig) => {
    setProject((prev) => ({
      ...prev,
      shots: prev.shots.map((s) => (s.id === shotId ? updater(s) : s)),
    }));
  };

  const handleStageWorldDrag = (
    target: 'actor' | 'element' | 'light',
    worldX: number,
    worldY: number
  ) => {
    const activeShot =
      project.shots.find((s) => s.id === selectedShotId) || project.shots[0];
    if (!activeShot) return;

    handleUpdateShot(activeShot.id, (sh) => {
      if (target === 'actor') {
        if (sh.actors.length === 0) return sh;
        const safeIdx = Math.min(selectedActorIdx, sh.actors.length - 1);
        return {
          ...sh,
          actors: sh.actors.map((a, idx) =>
            idx === safeIdx ? { ...a, x: worldX, y: worldY } : a
          ),
        };
      }
      if (target === 'element') {
        const list = sh.customElements || [];
        if (list.length === 0) return sh;
        const safeIdx = Math.min(selectedElementIdx, list.length - 1);
        return {
          ...sh,
          customElements: list.map((el, idx) =>
            idx === safeIdx ? { ...el, x: worldX, y: worldY } : el
          ),
        };
      }
      return {
        ...sh,
        light: { ...sh.light, x: worldX, y: worldY, followProp: false },
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F4F3EF]">
      <Header
        activeStep={step}
        mode={mode}
        canExport={project.shots.length > 0}
        onSelectStep={setStep}
        onOpenSaveLoad={(tab) => setSaveLoadModal({ open: true, tab })}
        onExportMp4={handleExportMp4}
      />

      {step === 'start' && (
        <StartSetup
          duration={duration}
          mode={mode}
          videoFormat={videoFormat}
          aspectRatio={aspectRatio}
          constraints={constraints}
          isLoading={isLoading}
          loadingProgress={loadingProgress}
          errorMessage={errorMessage}
          onChangeDuration={setDuration}
          onChangeMode={setMode}
          onChangeVideoFormat={handleChangeVideoFormat}
          onChangeAspectRatio={setAspectRatio}
          onChangeConstraints={setConstraints}
          onGenerateIdeas={() => handleGenerateIdeas()}
          onLoadPresetIdeas={handleLoadPresetIdeas}
          onLoadDemoReel={handleLoadDemoReel}
          onOpenFreeStudio={handleOpenFreeStudio}
          onOpenLoadFromText={() => setSaveLoadModal({ open: true, tab: 'load' })}
        />
      )}

      {step === 'ideas' && (
        <IdeasBoard
          mode={mode}
          duration={duration}
          wordlessIdeas={wordlessIdeas}
          voiceoverIdeas={voiceoverIdeas}
          isLoading={isLoading}
          loadingProgress={loadingProgress}
          errorMessage={errorMessage}
          onRefreshIdeas={(hint) => handleGenerateIdeas(hint)}
          onShufflePresets={handleShufflePresetIdeas}
          onSelectWordlessIdea={handleSelectWordlessIdea}
          onSelectVoiceoverIdea={handleSelectVoiceoverIdea}
          onSubmitCustomIdea={handleSubmitCustomIdea}
        />
      )}

      {step === 'voiceover' && (
        <VoiceoverStudio
          ideaTitle={selectedIdea?.title || project.title}
          targetDuration={duration}
          script={voiceScript}
          voiceAudioBase64={voiceAudioBase64}
          voiceDuration={voiceDuration}
          lineTimings={lineTimings}
          isLoading={isLoading}
          loadingProgress={loadingProgress}
          errorMessage={errorMessage}
          onUpdateScript={setVoiceScript}
          onVoiceAnalyzed={handleVoiceAnalyzed}
          onBuildVideoOnVoice={handleBuildVideoOnVoice}
        />
      )}

      {step === 'studio' && (
        <main className="mx-auto max-w-[1360px] px-3 sm:px-6 py-4 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div
              className={`${
                project.aspectRatio === '16:9' ? 'lg:col-span-5' : 'lg:col-span-4'
              } lg:sticky lg:top-6`}
            >
              <ReelStage
                project={project}
                currentTime={currentTime}
                selectedShotId={selectedShotId}
                voiceAudioBase64={voiceAudioBase64}
                onTimeChange={setCurrentTime}
                onSelectShot={setSelectedShotId}
                onOpenStills={() => setStillsOpen(true)}
                onStageWorldDrag={handleStageWorldDrag}
              />
            </div>

            <div
              className={`${
                project.aspectRatio === '16:9' ? 'lg:col-span-7' : 'lg:col-span-8'
              } space-y-6`}
            >
              <ShotEditor
                project={project}
                selectedShotId={selectedShotId}
                selectedActorIdx={selectedActorIdx}
                onSelectActorIdx={setSelectedActorIdx}
                selectedElementIdx={selectedElementIdx}
                onSelectElementIdx={setSelectedElementIdx}
                onSelectShot={(sh) => {
                  setSelectedShotId(sh.id);
                  setCurrentTime(sh.start + 0.05);
                }}
                onSelectShotId={(id) => setSelectedShotId(id)}
                onUpdateShot={handleUpdateShot}
                onUpdateProject={setProject}
                onOpenSaveLoad={(tab) => setSaveLoadModal({ open: true, tab })}
              />

              <StudioVoicePanel
                project={project}
                voiceAudioBase64={voiceAudioBase64}
                onVoiceAttached={(data) => {
                  setVoiceAudioBase64(data.wavBase64);
                  setVoiceDuration(data.duration);
                  setLineTimings(data.lines);
                  setMode('voiceover');
                  setProject((prev) => {
                    if (data.retimeToVoice && prev.shots.length > 0) {
                      const retimed = retimeShotsToVoice(prev.shots, data.lines, data.duration);
                      return {
                        ...prev,
                        mode: 'voiceover',
                        duration: retimed.duration,
                        shots: retimed.shots,
                        lineTimings: data.lines,
                      };
                    }
                    return {
                      ...prev,
                      mode: 'voiceover',
                      lineTimings: data.lines,
                    };
                  });
                }}
                onClearVoice={() => {
                  setVoiceAudioBase64(null);
                  setVoiceDuration(null);
                  setLineTimings([]);
                }}
                onUpdateProject={setProject}
              />
            </div>
          </div>
        </main>
      )}

      <StillsModal
        open={stillsOpen}
        project={project}
        onClose={() => setStillsOpen(false)}
        onJumpToTime={(t) => setCurrentTime(t)}
      />

      <ExportModal
        open={exportOpen}
        aspectRatio={project.aspectRatio}
        progress={exportProgress}
        downloadUrl={exportUrl}
        downloadFilename={exportFilename}
        errorMessage={exportError}
        onCancel={() => exportAbortRef.current?.abort()}
        onClose={() => setExportOpen(false)}
      />

      <ProjectSaveLoadModal
        open={saveLoadModal.open}
        initialTab={saveLoadModal.tab}
        project={project}
        voiceAudioBase64={voiceAudioBase64}
        voiceDuration={voiceDuration}
        onClose={() => setSaveLoadModal((prev) => ({ ...prev, open: false }))}
        onLoadProject={handleLoadProjectFromText}
      />
    </div>
  );
}

export default App;
