import React, { useRef, useState } from 'react';
import { UploadCloud, FileAudio, X } from 'lucide-react';

interface AudioUploaderProps {
  onFileSelected: (file: File) => void;
  disabled: boolean;
}

export const AudioUploader: React.FC<AudioUploaderProps & { onClear?: () => void }> = ({ onFileSelected, disabled, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/aac', 'audio/x-m4a', 'audio/mp4']; // checking mime types generally
    // Also check extensions manually as mime types can be varying
    const validExtensions = ['.mp3', '.wav', '.aac'];
    const hasValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (hasValidExtension || (file.type.startsWith('audio/') && validExtensions.some(ext => file.name.toLowerCase().endsWith(ext)))) {
      setSelectedFileName(file.name);
      onFileSelected(file);
    } else {
      alert('Please upload a valid audio file (.mp3, .wav, .aac).');
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (onClear) onClear();
  };

  return (
    <div
      onClick={() => !disabled && fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed
        p-10 transition-all duration-300
        ${isDragging
          ? 'border-accent bg-blue-50'
          : 'border-slate-300 bg-white hover:border-accent/60 hover:bg-blue-50/40 hover:shadow-soft'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".mp3,.wav,.aac"
        className="hidden"
        disabled={disabled}
      />

      {selectedFileName ? (
        <div className="flex items-center gap-4 animate-in zoom-in duration-300">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-accent to-sky-500 shadow-accent">
            <FileAudio size={32} className="text-white" />
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Selected Audio</p>
            <p className="font-heading text-lg font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-[300px]">{selectedFileName}</p>
          </div>
          <button
            onClick={clearFile}
            className="ml-4 rounded-full p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <>
          <div className={`mb-4 rounded-full bg-blue-50 p-4 transition-transform duration-300 ${isDragging ? 'scale-110' : 'group-hover:scale-110'}`}>
            <UploadCloud size={40} className={`${isDragging ? 'text-accent' : 'text-accent/70 group-hover:text-accent'}`} />
          </div>
          <p className="mb-2 font-heading text-lg font-semibold text-slate-800">
            Click or drag audio here
          </p>
          <p className="text-sm text-slate-500">
            MP3, WAV, AAC (Max 20MB recommended)
          </p>
        </>
      )}
    </div>
  );
};
