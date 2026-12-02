import React, { useState } from 'react';
import {
  Bot,
  User,
  Check,
  Copy,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Network,
} from 'lucide-react';
import { TutorMessage, TutorSourceCitation } from '../../types';

interface ChatMessageProps {
  message: TutorMessage;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isTutor = message.role === 'assistant' || message.role === 'system';
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [showTreeDiagram, setShowTreeDiagram] = useState(true);

  const handleCopyCode = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeIndex(index);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
    } catch {
      // ignore
    }
  };

  const hasTreeConcept =
    isTutor &&
    (message.content.toLowerCase().includes('dynamic programming') ||
      message.content.toLowerCase().includes('subproblem') ||
      message.content.toLowerCase().includes('fibonacci') ||
      message.content.toLowerCase().includes('recursion') ||
      message.content.toLowerCase().includes('tree'));

  const renderFormattedContent = (content: string) => {
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let blockCount = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.substring(lastIndex, match.index),
          key: `text-${lastIndex}`,
        });
      }

      const lang = match[1] || 'python';
      const code = match[2];
      const currentBlockIndex = blockCount++;
      parts.push({
        type: 'code',
        lang,
        content: code,
        index: currentBlockIndex,
        key: `code-${match.index}`,
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex),
        key: `text-${lastIndex}`,
      });
    }

    return (
      <div className="space-y-3">
        {parts.map((part) => {
          if (part.type === 'code') {
            const isCopied = copiedCodeIndex === part.index;
            return (
              <div
                key={part.key}
                className="my-3 rounded-2xl overflow-hidden bg-[#080d1a] border border-slate-800 text-slate-100 shadow-xl"
              >
                <div className="flex items-center justify-between px-4 py-2 bg-[#040814] border-b border-slate-800/80 text-xs text-slate-400 font-mono">
                  <span className="text-cyan-400 font-semibold">{part.lang || 'python'}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(part.content || '', part.index || 0)}
                    className="flex items-center space-x-1.5 hover:text-white transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-indigo-100">
                  <code>{part.content}</code>
                </pre>
              </div>
            );
          }

          const paragraphs = (part.content || '').split('\n\n');
          return (
            <div key={part.key} className="space-y-2 text-sm leading-relaxed">
              {paragraphs.map((p, pIdx) => {
                const lines = p.split('\n');
                return (
                  <p key={pIdx}>
                    {lines.map((line, lIdx) => (
                      <React.Fragment key={lIdx}>
                        {lIdx > 0 && <br />}
                        {renderInlineFormatting(line)}
                      </React.Fragment>
                    ))}
                  </p>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const renderInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded-md bg-[#0a0f1d] text-cyan-300 font-mono text-xs border border-slate-700/60"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  const getMessageTypeBadge = (type: string) => {
    switch (type) {
      case 'explanation':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Explanation
          </span>
        );
      case 'example':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Trace & Example
          </span>
        );
      case 'practice_question':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
            Practice Problem
          </span>
        );
      case 'hint':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Socratic Hint
          </span>
        );
      case 'evaluation':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            Assessment
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`flex items-start space-x-3.5 ${
        isTutor ? 'justify-start' : 'justify-end flex-row-reverse space-x-reverse'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 text-white shadow-md ${
          isTutor
            ? 'bg-gradient-to-tr from-indigo-600 to-cyan-500 ring-2 ring-indigo-500/30'
            : 'bg-gradient-to-tr from-purple-600 to-indigo-600 ring-2 ring-purple-500/30'
        }`}
      >
        {isTutor ? <Bot className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
      </div>

      <div
        className={`max-w-2xl rounded-3xl p-5 shadow-xl transition-all ${
          isTutor
            ? 'bg-[#141d38] border border-indigo-500/20 text-slate-100 rounded-tl-sm'
            : 'bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white rounded-tr-sm shadow-indigo-600/20'
        }`}
      >
        {isTutor && (
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800/80">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white tracking-wide">
                CoursePilot AI Tutor
              </span>
              {getMessageTypeBadge(message.message_type)}
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {new Date(message.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        )}

        <div className="prose prose-invert max-w-none">
          {renderFormattedContent(message.content)}
        </div>

        {hasTreeConcept && (
          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <Network className="w-3.5 h-3.5" />
                Subproblem Dependency Tree
              </span>
              <button
                type="button"
                onClick={() => setShowTreeDiagram(!showTreeDiagram)}
                className="text-[10px] text-slate-400 hover:text-slate-200"
              >
                {showTreeDiagram ? 'Hide' : 'Show'}
              </button>
            </div>

            {showTreeDiagram && (
              <div className="p-4 rounded-2xl bg-[#0d1428] border border-indigo-950 flex flex-col items-center">
                <div className="flex justify-center py-2">
                  <svg viewBox="0 0 240 130" className="w-56 h-32">
                    <line x1="120" y1="20" x2="60" y2="60" stroke="#4f46e5" strokeWidth="2" strokeDasharray="3,3" />
                    <line x1="120" y1="20" x2="180" y2="60" stroke="#4f46e5" strokeWidth="2" strokeDasharray="3,3" />
                    <line x1="60" y1="60" x2="30" y2="105" stroke="#3b82f6" strokeWidth="1.5" />
                    <line x1="60" y1="60" x2="90" y2="105" stroke="#3b82f6" strokeWidth="1.5" />
                    <line x1="180" y1="60" x2="150" y2="105" stroke="#3b82f6" strokeWidth="1.5" />
                    <line x1="180" y1="60" x2="210" y2="105" stroke="#3b82f6" strokeWidth="1.5" />

                    <circle cx="120" cy="20" r="14" fill="#3b82f6" />
                    <text x="120" y="24" fill="#fff" fontSize="11" fontWeight="bold" textAnchor="middle">5</text>

                    <circle cx="60" cy="60" r="13" fill="#6366f1" />
                    <text x="60" y="64" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">3</text>
                    <circle cx="180" cy="60" r="13" fill="#6366f1" />
                    <text x="180" y="64" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">2</text>

                    <circle cx="30" cy="105" r="11" fill="#06b6d4" />
                    <text x="30" y="109" fill="#031024" fontSize="9" fontWeight="bold" textAnchor="middle">1</text>
                    <circle cx="90" cy="105" r="11" fill="#06b6d4" />
                    <text x="90" y="109" fill="#031024" fontSize="9" fontWeight="bold" textAnchor="middle">2</text>
                    <circle cx="150" cy="105" r="11" fill="#06b6d4" />
                    <text x="150" y="109" fill="#031024" fontSize="9" fontWeight="bold" textAnchor="middle">1</text>
                    <circle cx="210" cy="105" r="11" fill="#06b6d4" />
                    <text x="210" y="109" fill="#031024" fontSize="9" fontWeight="bold" textAnchor="middle">1</text>
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}

        {isTutor && message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowSources(!showSources)}
              className="flex items-center space-x-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Grounded in {message.sources.length} course source material(s)</span>
              {showSources ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showSources && (
              <div className="mt-2 space-y-1.5">
                {message.sources.map((src: TutorSourceCitation, idx: number) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-[#0d1428] border border-slate-800 text-xs text-slate-300 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-indigo-300 font-semibold">
                      <span className="flex items-center space-x-1">
                        <FileText className="w-3 h-3" />
                        <span>{src.unit_name || src.section_title || 'Syllabus Source'}</span>
                      </span>
                      {src.page_number && (
                        <span>Page {src.page_number}</span>
                      )}
                    </div>
                    {src.snippet && (
                      <p className="text-[11px] text-slate-400 italic bg-[#080d1a] p-2 rounded-lg border border-slate-800/80">
                        "{src.snippet}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
