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

  return (
    <div className="min-h-screen bg-cyber-bg font-sans text-gray-200 selection:bg-cyber-pink selection:text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-cyber-bg/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              <span className="bg-gradient-to-r from-cyber-pink to-cyber-violet bg-clip-text text-transparent">
                PH Content Assistant
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Developed by Jubayer Ahmad & Antigravity
            </p>
          </div>

          {/* API Key Input */}
          <div className="relative group w-full max-w-xs transition-all duration-300 focus-within:w-full max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Key size={16} />
            </div>
            <input
              type="password"
              placeholder="Enter Gemini API Key (Required)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 pl-10 pr-3 text-sm text-white placeholder-gray-500 focus:border-cyber-pink focus:outline-none focus:ring-1 focus:ring-cyber-pink transition-all"
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto mt-10 max-w-5xl px-4">
        {/* Section 1: Input & Processing */}
        <section className="mb-16 animate-in slide-in-from-bottom-5 duration-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-card border border-white/10 shadow-inner">
              <span className="font-bold text-cyber-pink">1</span>
            </div>
            <h2 className="text-2xl font-semibold text-white">Input Source</h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Input Column */}
            <div className="flex flex-col gap-6">
              {/* Subtitle Uploader */}
              <div className={`transition-opacity duration-300 ${audioFile ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <SubtitleUploader
                  onFileSelected={handleSubtitleSelected}
                  onClear={handleSubtitleClear}
                  disabled={!!audioFile}
                />
              </div>

              <div className="relative flex items-center justify-center">
                <span className="bg-cyber-bg px-2 text-gray-500 text-sm">OR</span>
                <div className="absolute inset-x-0 top-1/2 h-px -z-10 bg-gray-800"></div>
              </div>

              {/* Audio Uploader */}
              <div className={`transition-opacity duration-300 ${subtitleFile ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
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
                  className="w-full shadow-cyber-violet/20"
                >
                  {transcription ? 'Transcription Complete' : 'Process Audio & Transcribe'}
                </GradientButton>
              )}
            </div>

            {/* Output Column (Transcription / SBV Content) */}
            <div className="relative flex flex-col rounded-2xl border border-white/10 bg-cyber-card p-1 shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3 bg-white/5 rounded-t-xl">
                <FileText size={16} className="text-gray-400" />
                <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  {subtitleFile ? 'Subtitle Content (Editable)' : 'System Output (Editable)'}
                </span>
              </div>
              <textarea
                placeholder={subtitleFile ? "Subtitle content awaiting..." : "Transcription matrix awaiting input..."}
                value={subtitleFile ? subtitleContent : transcription}
                onChange={(e) => subtitleFile ? setSubtitleContent(e.target.value) : setTranscription(e.target.value)}
                className="h-[500px] w-full resize-none bg-transparent p-4 text-sm leading-relaxed text-gray-300 placeholder-gray-700 focus:outline-none scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent font-mono"
              />
              {isContentReady && (
                <div className="absolute bottom-4 right-4 text-xs text-cyber-violet animate-pulse">
                  ● ACTIVE
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: The Brain */}
        {isContentReady && (
          <section className="animate-in slide-in-from-bottom-10 duration-1000">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-card border border-white/10 shadow-inner">
                <span className="font-bold text-cyber-violet">2</span>
              </div>
              <h2 className="text-2xl font-semibold text-white flex items-center gap-3">
                Content Generation Modules <Sparkles className="text-yellow-400" size={20} />
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {MODULES.map((module) => (
                <div
                  key={module.id}
                  className="group flex flex-col rounded-2xl border border-white/5 bg-cyber-card p-6 transition-all hover:border-white/10 hover:bg-white/[0.02]"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-gradient-to-br from-cyber-pink/20 to-cyber-violet/20 p-2 text-cyber-pink group-hover:text-white transition-colors">
                      {module.icon}
                    </div>
                    <h3 className="font-semibold text-lg">{module.title}</h3>
                  </div>

                  <p className="mb-4 text-sm text-gray-400 flex-grow">
                    {module.description}
                  </p>

                  <div className="mb-4">
                    <textarea
                      placeholder="Optional: Add extra constraints..."
                      className="w-full rounded-lg border border-white/10 bg-black/20 p-2 text-xs text-gray-300 placeholder-gray-600 focus:border-cyber-pink focus:outline-none transition-colors h-20 resize-none scrollbar-thin scrollbar-thumb-gray-700"
                      value={customInstructions[module.id] || ''}
                      onChange={(e) => setCustomInstructions(prev => ({ ...prev, [module.id]: e.target.value }))}
                    />
                  </div>

                  <GradientButton
                    onClick={() => handleGenerateModule(module)}
                    isLoading={loadingStates[module.id]}
                    disabled={loadingStates[module.id]}
                    className="w-full text-sm py-2.5"
                  >
                    {module.buttonText}
                  </GradientButton>

                  <ResultCard
                    title={module.title}
                    content={results[module.id]}
                    isLoading={loadingStates[module.id] || false}
                  />
                </div>
              ))}

              {/* Conditional Important Timestamps Module */}
              {subtitleFile && (
                <div className="group flex flex-col rounded-2xl border border-white/5 bg-cyber-card p-6 transition-all hover:border-white/10 hover:bg-white/[0.02] border-l-4 border-l-cyber-pink">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-gradient-to-br from-cyber-pink/20 to-cyber-violet/20 p-2 text-cyber-pink group-hover:text-white transition-colors">
                      <Clock size={20} />
                    </div>
                    <h3 className="font-semibold text-lg">Important Timestamps</h3>
                  </div>

                  <p className="mb-4 text-sm text-gray-400 flex-grow">
                    Generate optimized timestamps from subtitle file.
                  </p>

                  <div className="mb-4">
                    <textarea
                      placeholder="Optional: Add extra constraints..."
                      className="w-full rounded-lg border border-white/10 bg-black/20 p-2 text-xs text-gray-300 placeholder-gray-600 focus:border-cyber-pink focus:outline-none transition-colors h-20 resize-none scrollbar-thin scrollbar-thumb-gray-700"
                      value={customInstructions['timestamps'] || ''}
                      onChange={(e) => setCustomInstructions(prev => ({ ...prev, ['timestamps']: e.target.value }))}
                    />
                  </div>

                  <GradientButton
                    onClick={handleGenerateTimestamps}
                    isLoading={loadingStates['timestamps']}
                    disabled={loadingStates['timestamps']}
                    className="w-full text-sm py-2.5"
                  >
                    Generate Timestamps
                  </GradientButton>

                  <ResultCard
                    title="Timestamps"
                    content={results['timestamps']}
                    isLoading={loadingStates['timestamps'] || false}
                  />
                </div>
              )}

            </div>
          </section>
        )}
      </main>
    </div>
  );
};