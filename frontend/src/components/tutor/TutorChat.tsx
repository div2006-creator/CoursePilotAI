import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, MessageSquare, Paperclip, Mic } from 'lucide-react';
import { TutorMessage } from '../../types';
import { ChatMessage } from './ChatMessage';

interface TutorChatProps {
  messages: TutorMessage[];
  onSendMessage: (content: string) => Promise<void>;
  suggestedAction?: string;
  isSending?: boolean;
  disabled?: boolean;
  topicName?: string;
}

export const TutorChat: React.FC<TutorChatProps> = ({
  messages,
  onSendMessage,
  suggestedAction,
  isSending = false,
  disabled = false,
  topicName = 'Dynamic Programming',
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending || disabled) return;

    const text = inputText.trim();
    setInputText('');
    await onSendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-[460px] sm:h-[580px] lg:h-[680px] bg-[#0c1222] rounded-3xl border border-slate-800/80 shadow-2xl overflow-hidden text-slate-100">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
            <div className="w-14 h-14 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-500/10">
              <MessageSquare className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-white">
              Welcome to your 1-on-1 AI Tutoring Session
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-1.5">
              Ask anything about <strong className="text-indigo-300">{topicName}</strong>. Request intuitive traces, breakdown concepts, or solve practice problems.
            </p>
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}

        {/* Loading Indicator */}
        {isSending && (
          <div className="flex items-center space-x-2.5 text-indigo-300 text-xs font-medium bg-[#141d38] border border-indigo-500/30 py-2.5 px-4 rounded-2xl w-fit shadow-md animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>AI Tutor is reasoning and checking course references...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Action Pill */}
      {suggestedAction && (
        <div className="px-5 py-2 bg-[#0e162b] border-t border-slate-800/80 flex items-center justify-between text-xs text-indigo-300">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Suggested: <strong className="text-indigo-200">{suggestedAction}</strong></span>
          </div>
          <button
            type="button"
            onClick={() => onSendMessage(suggestedAction)}
            className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 underline"
          >
            Apply
          </button>
        </div>
      )}

      {/* Bottom Input Area matching mockup */}
      <div className="p-4 bg-[#0a0f1d] border-t border-slate-800/80">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <div className="relative flex-1 flex items-center bg-[#131b31] border border-slate-700/60 rounded-2xl px-4 py-2 shadow-inner focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSending || disabled}
              rows={1}
              placeholder="Type your message..."
              className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none resize-none max-h-24 pr-16"
            />
            <div className="absolute right-3 flex items-center space-x-2 text-slate-400">
              <button
                type="button"
                className="p-1 hover:text-slate-200 transition-colors"
                title="Attach file"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="p-1 hover:text-slate-200 transition-colors"
                title="Voice input"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!inputText.trim() || isSending || disabled}
            className="ml-3 p-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all transform active:scale-95"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default TutorChat;
