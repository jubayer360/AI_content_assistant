import React from 'react';
import { Copy, Check, Maximize2 } from 'lucide-react';
import { Modal } from './Modal';

import ReactMarkdown from 'react-markdown';
// import remarkGfm from 'remark-gfm'; // Disabled for stability

interface ResultCardProps {
  title: string;
  content: string;
  isLoading: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ title, content, isLoading }) => {
  const [copied, setCopied] = React.useState(false);
  const [showModal, setShowModal] = React.useState(false);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (!content && !isLoading) return null;

  return (
    <>
      <div className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 transition-all animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="font-heading text-sm font-semibold text-slate-900">{title} Result</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setShowModal(true)}
              disabled={!content || isLoading}
              className="flex items-center gap-1 text-xs font-medium text-accent hover:text-sky-500 transition-colors disabled:opacity-0"
            >
              <Maximize2 size={14} />
              View Full
            </button>
            <button
              onClick={handleCopy}
              disabled={!content || isLoading}
              className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors disabled:opacity-0"
              title="Copy to clipboard"
            >
              {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="p-4 h-64 overflow-y-auto ">
          {isLoading ? (
            <div className="flex flex-col gap-2 animate-pulse">
              <div className="h-4 w-3/4 rounded bg-slate-200"></div>
              <div className="h-4 w-full rounded bg-slate-200"></div>
              <div className="h-4 w-5/6 rounded bg-slate-200"></div>
            </div>
          ) : (
            <div className="prose prose-slate prose-sm max-w-none text-slate-700 prose-headings:font-heading prose-a:text-accent break-words">
              <ReactMarkdown>
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={`${title} Result`}
        content={content}
      />
    </>
  );
};
