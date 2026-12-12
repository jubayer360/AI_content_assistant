import React, { useState, useEffect } from 'react';
import { Sparkles, Activity, FileText, Image as ImageIcon, AlignLeft, Hash, Share2, Clock, Key } from 'lucide-react';
import { AudioUploader } from './components/AudioUploader';
import { SubtitleUploader } from './components/SubtitleUploader';
import { GradientButton } from './components/GradientButton';
import { ResultCard } from './components/ResultCard';
import { transcribeAudio, generateContent, generateTimestamps } from './services/geminiService';
import { ModuleType, GenerationResult, LoadingState } from './types';

const MODULES = [
  {
    id: ModuleType.TITLES,
    title: 'YouTube Titles',
    icon: <Activity size={20} />,
    description: 'Generate 10 high-CTR, viral titles.',
    buttonText: 'Generate Titles',
  },
  {
    id: ModuleType.THUMBNAILS,
    title: 'Thumbnail Text',
    icon: <ImageIcon size={20} />,
    description: 'Punchy text overlays to trigger curiosity.',
    buttonText: 'Suggest Thumbnail Text',
  },
  {
    id: ModuleType.DESCRIPTION,
    title: 'Video Description',
    icon: <AlignLeft size={20} />,
    description: 'SEO-optimized descriptions with hooks.',
    buttonText: 'Write SEO Description',
  },
  {
    id: ModuleType.TAGS,
    title: 'Video Tags',
    icon: <Hash size={20} />,
    description: 'High-volume keywords for metadata.',
    buttonText: 'Generate Tags',
  },
  {
    id: ModuleType.FACEBOOK,
    title: 'Facebook Captions',
    icon: <Share2 size={20} />,
    description: 'Engaging captions for the FB algorithm.',
    buttonText: 'Draft FB Captions',
  },
];

export const App: React.FC = () => {
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [subtitleFile, setSubtitleFile] = useState<File | null>(null);

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  const [transcription, setTranscription] = useState<string>('');
  const [subtitleContent, setSubtitleContent] = useState<string>('');

  const [isTranscribing, setIsTranscribing] = useState(false);

  const [results, setResults] = useState<GenerationResult>({});
  const [loadingStates, setLoadingStates] = useState<LoadingState>({});
  const [customInstructions, setCustomInstructions] = useState<{ [key: string]: string }>({});

  // Reset transcription when audio is removed? 
  // We need to manage mutual exclusivity and state clearing.

  const handleAudioSelected = (file: File) => {
    setAudioFile(file);
    setSubtitleFile(null); // Ensure mutual exclusivity
    setSubtitleContent('');
    // We keep transcription empty until processed
    setTranscription('');
    setResults({});
    setCustomInstructions({});
  };

  const handleAudioClear = () => {
    setAudioFile(null);
    setTranscription('');
    setResults({});
    setCustomInstructions({});
  };

  const handleSubtitleSelected = (file: File) => {
    setSubtitleFile(file);
    setAudioFile(null); // Ensure mutual exclusivity
    setTranscription('');
    setResults({});
    setCustomInstructions({});

    // Automatically read subtitle content
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setSubtitleContent(content);
    };
    reader.readAsText(file);
  };

  const handleSubtitleClear = () => {
    setSubtitleFile(null);
    setSubtitleContent('');
    setResults({});
    setCustomInstructions({});
  };

  const handleTranscribe = async () => {
    if (!audioFile) return;
    if (!apiKey) {
      alert("Please enter your Gemini API Key in the top right corner to proceed.");
      return;
    }

    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioFile);
      reader.onload = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const mimeType = audioFile.type || 'audio/mp3'; // Default fallback if type missing

        try {
          const text = await transcribeAudio(base64Data, mimeType, apiKey);
          setTranscription(text);
        } catch (error) {
          alert("Transcription failed. Please ensure the audio file is valid, the API key is correct, and the file limit is respected.");
        } finally {
          setIsTranscribing(false);
        }
      };
      reader.onerror = () => {
        alert("Failed to read file.");
        setIsTranscribing(false);
      };
    } catch (error) {
      console.error(error);
      setIsTranscribing(false);
    }
  };

  const activeContent = subtitleFile ? subtitleContent : transcription;
  const isContentReady = activeContent.length > 0;

  const handleGenerateModule = async (module: typeof MODULES[0]) => {
    if (!isContentReady) return;
    if (!apiKey) {
      alert("Please enter your Gemini API Key in the top right corner to proceed.");
      return;
    }

    setLoadingStates(prev => ({ ...prev, [module.id]: true }));
    const instruction = customInstructions[module.id] || "";

    try {
      const result = await generateContent(module.id, activeContent, instruction, apiKey);
      setResults(prev => ({ ...prev, [module.id]: result }));
    } catch (error) {
      console.error(error);
      alert(`Failed to generate ${module.title}. Check API key.`);
    } finally {
      setLoadingStates(prev => ({ ...prev, [module.id]: false }));
    }
  };

  const handleGenerateTimestamps = async () => {
    if (!isContentReady) return;
    if (!apiKey) {
      alert("Please enter your Gemini API Key in the top right corner to proceed.");
      return;
    }

    const timestampModuleId = 'timestamps';
    setLoadingStates(prev => ({ ...prev, [timestampModuleId]: true }));
    const instruction = customInstructions[timestampModuleId] || "";
    try {
      const result = await generateTimestamps(activeContent, instruction, apiKey);
      setResults(prev => ({ ...prev, [timestampModuleId]: result }));
    } catch (error) {
      console.error(error);
      alert('Failed to generate timestamps. Check API key.');
    } finally {
      setLoadingStates(prev => ({ ...prev, [timestampModuleId]: false }));
    }
  }

  const renderModuleCard = ({ id, title, resultTitle, icon, description, buttonText, onGenerate, featured }: {
    id: string;
    resultTitle?: string;
    title: string;
    icon: React.ReactNode;
    description: string;
    buttonText: string;
    onGenerate: () => void;
    featured?: boolean;
  }) => (
    <div
      key={id}
      className={`group flex flex-col rounded-2xl border bg-white p-6 shadow-soft transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift ${featured ? 'border-accent/40 ring-1 ring-accent/20' : 'border-slate-200 hover:border-accent/30'}`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
          {icon}
        </div>
        <h3 className="font-heading text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
      </div>

      <p className="mb-4 flex-grow text-sm leading-relaxed text-slate-600">
        {description}
      </p>

      <div className="mb-4">
        <textarea
          placeholder="Optional: Add extra constraints..."
          className="h-20 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 placeholder-slate-400 transition-colors focus:border-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/15"
          value={customInstructions[id] || ''}
          onChange={(e) => setCustomInstructions(prev => ({ ...prev, [id]: e.target.value }))}
        />
      </div>

      <GradientButton
        onClick={onGenerate}
        isLoading={loadingStates[id]}
        disabled={loadingStates[id]}
        className="w-full py-3"
      >
        {buttonText}
      </GradientButton>

      <ResultCard
        title={resultTitle || title}
        content={results[id]}
        isLoading={loadingStates[id] || false}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 shadow-soft backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-4 md:h-[72px] md:flex-row md:py-0">
          <div className="text-center md:text-left">
            <h1 className="font-heading text-xl font-semibold tracking-tight text-slate-900">
              PH Content <span className="text-accent">Assistant</span>
            </h1>
          </div>

          {/* API Key Input */}
          <div className="relative w-full max-w-xs transition-all duration-300 focus-within:max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Key size={16} />
            </div>
            <input
              type="password"
              placeholder="Enter Gemini API Key (Required)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.15)_0%,transparent_70%)] blur-3xl animate-ambient"></div>
        <div className="relative mx-auto max-w-6xl px-6 pb-2 pt-8 md:pt-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-accent animate-fade-up">AI Content Assistant</p>
          <h2 className="mb-3 max-w-3xl font-heading text-2xl font-bold leading-tight tracking-[-0.02em] md:text-4xl animate-fade-up [animation-delay:120ms]">
            Turn one video into <span className="text-gradient">ready-to-post content</span>
          </h2>
          <p className="max-w-xl text-sm font-light leading-relaxed text-slate-600 md:text-base animate-fade-up [animation-delay:240ms]">
            Upload a subtitle file or an audio clip, then generate titles, thumbnail text, descriptions, tags and captions.
          </p>
          <p className="mt-2 text-xs text-slate-500 animate-fade-up [animation-delay:300ms]">
            Developed by Jubayer Ahmad for Programming Hero.
          </p>
        </div>
      </div>

      <main className="mx-auto mt-8 max-w-6xl px-6">
        {/* Section 1: Input & Processing */}
        <section className="mb-20 animate-fade-up [animation-delay:300ms]">
          <div className="section-label mb-3">Step 01</div>
          <h2 className="mb-2 font-heading text-3xl font-bold tracking-tight md:text-4xl">Input <span className="text-gradient">Source</span></h2>
          <div className="mb-10 mt-4 h-0.5 w-12 rounded-full bg-gradient-to-r from-accent to-sky-500"></div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Input Column */}
            <div className="flex flex-col gap-6">
              {/* Subtitle Uploader */}
              <div className={`transition-opacity duration-300 ${audioFile ? 'pointer-events-none opacity-50' : 'opacity-100'}`}>
                <SubtitleUploader
                  onFileSelected={handleSubtitleSelected}
                  onClear={handleSubtitleClear}
                  disabled={!!audioFile}
                />
              </div>

              <div className="relative flex items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200"></div>
                <span className="relative bg-slate-50 px-3 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">or</span>
              </div>

              {/* Audio Uploader */}
              <div className={`transition-opacity duration-300 ${subtitleFile ? 'pointer-events-none opacity-50' : 'opacity-100'}`}>
                <AudioUploader
                  onFileSelected={handleAudioSelected}
                  onClear={handleAudioClear}
                  disabled={!!subtitleFile || isTranscribing}
                />
              </div>

              {!subtitleFile && (
                <GradientButton
                  onClick={handleTranscribe}
                  disabled={!audioFile || isTranscribing || transcription.length > 0}
                  isLoading={isTranscribing}
                  className="w-full"
                >
                  {transcription ? 'Transcription Complete' : 'Process Audio & Transcribe'}
                </GradientButton>
              )}
            </div>

            {/* Output Column (Transcription / SBV Content) */}
            <div className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
                <FileText size={16} className="text-accent" />
                <span className="text-[0.72rem] font-semibold uppercase tracking-[0.15em] text-slate-500">
                  {subtitleFile ? 'Subtitle Content (Editable)' : 'System Output (Editable)'}
                </span>
              </div>
              <textarea
                placeholder={subtitleFile ? "Subtitle content awaiting..." : "Transcription matrix awaiting input..."}
                value={subtitleFile ? subtitleContent : transcription}
                onChange={(e) => subtitleFile ? setSubtitleContent(e.target.value) : setTranscription(e.target.value)}
                className="h-[500px] w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed text-slate-700 placeholder-slate-400 focus:outline-none"
              />
              {isContentReady && (
                <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-accent">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent"></span>
                  Active
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: The Brain */}
        {isContentReady && (
          <section className="animate-fade-up">
            <div className="section-label mb-3">Step 02</div>
            <h2 className="mb-2 flex items-center gap-3 font-heading text-3xl font-bold tracking-tight md:text-4xl">
              <span>Content Generation <span className="text-gradient">Modules</span></span>
              <Sparkles className="text-accent" size={22} />
            </h2>
            <div className="mb-10 mt-4 h-0.5 w-12 rounded-full bg-gradient-to-r from-accent to-sky-500"></div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {MODULES.map((module) => (
                renderModuleCard({
                  id: module.id,
                  title: module.title,
                  icon: module.icon,
                  description: module.description,
                  buttonText: module.buttonText,
                  onGenerate: () => handleGenerateModule(module),
                })
              ))}

              {/* Conditional Important Timestamps Module */}
              {subtitleFile && (
                renderModuleCard({
                  id: 'timestamps',
                  title: 'Important Timestamps',
                  resultTitle: 'Timestamps',
                  icon: <Clock size={20} />,
                  description: 'Generate optimized timestamps from subtitle file.',
                  buttonText: 'Generate Timestamps',
                  onGenerate: handleGenerateTimestamps,
                  featured: true,
                })
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
