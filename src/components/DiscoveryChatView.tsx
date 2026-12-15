import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, ExternalLink, Loader2, RotateCcw } from 'lucide-react';
import type { DiscoveryReport, GroundingSource } from '../types/discovery';
import { postApiJson } from '../utils/apiClient';
import { buildReportDirectAnswer } from '../utils/reportQueryFallback';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: string;
  groundingSources?: GroundingSource[];
  fallbackNotice?: string;
}

function isFreeTierDemandError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted') ||
    lower.includes('temporarily unavailable') ||
    lower.includes('timed out') ||
    lower.includes('503') ||
    lower.includes('429')
  );
}

interface DiscoveryChatViewProps {
  activeReport: DiscoveryReport;
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
  draftPrompt: string;
  onDraftConsumed: () => void;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12px] text-slate-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function SafeMessageBody({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul
        key={`list-${keyPrefix}`}
        className="my-2.5 space-y-1.5 pl-4 list-disc text-[14px] leading-relaxed text-slate-700"
      >
        {listBuffer.map((item, i) => (
          <li key={i}>{renderInlineFormatting(item)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(String(index));
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    const numberedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (bulletMatch || numberedMatch) {
      listBuffer.push((bulletMatch ? bulletMatch[1] : numberedMatch?.[1]) ?? line);
      return;
    }

    flushList(String(index));

    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${index}`}
          className="mt-4 first:mt-0 text-sm font-semibold text-slate-900"
        >
          {renderInlineFormatting(headingMatch[1])}
        </h4>
      );
      return;
    }

    blocks.push(
      <p
        key={`p-${index}`}
        className="mt-2.5 first:mt-0 text-[14px] leading-relaxed text-slate-700 max-w-[74ch]"
      >
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('end');

  return <div>{blocks}</div>;
}

export function DiscoveryChatView({
  activeReport,
  messages,
  onMessagesChange,
  draftPrompt,
  onDraftConsumed,
}: DiscoveryChatViewProps) {
  const [input, setInput] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const starterQueries = [
    'Compare the top 3 opportunity areas by estimated 90-day repeat lift, cohort reach, and evidence confidence.',
    'Why does offline partner leakage carry a higher estimated 90-day repeat impact than post-inspection bill shock?',
    `Which local alternatives replace Urban Company for ${activeReport.config.categories[0] ?? 'home'} services inside 90 days?`,
    'Which opportunity areas have the widest reach vs. the strongest proof in public data?',
  ];

  useEffect(() => {
    if (draftPrompt) {
      setInput(draftPrompt);
      onDraftConsumed();
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 40);
    }
  }, [draftPrompt, onDraftConsumed]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  const requestAnswer = async (historyToSubmit: ChatMessage[]) => {
    setError(null);
    setStatusMessage(null);
    setIsSending(true);

    try {
      const payload = await postApiJson<{
        reply?: string;
        groundingSources?: GroundingSource[];
        error?: string;
      }>({
        url: '/api/chat',
        body: {
          messages: historyToSubmit.map((m) => ({ role: m.role, text: m.text })),
          activeReport,
          useWebSearch,
        },
        onStatusChange: setStatusMessage,
      });

      if (!payload.reply) {
        throw new Error('The assistant returned an empty response. Please retry.');
      }

      const assistantMessage: ChatMessage = {
        id: `msg-model-${Date.now()}`,
        role: 'model',
        text: payload.reply,
        createdAt: new Date().toISOString(),
        groundingSources: payload.groundingSources ?? [],
      };

      onMessagesChange([...historyToSubmit, assistantMessage]);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : 'Unable to get an answer right now. Please try again.';

      const latestUserMessage = [...historyToSubmit]
        .reverse()
        .find((m) => m.role === 'user');

      if (latestUserMessage && isFreeTierDemandError(errorMsg)) {
        const directAnswer = buildReportDirectAnswer(latestUserMessage.text, activeReport);
        const fallbackMessage: ChatMessage = {
          id: `msg-model-${Date.now()}`,
          role: 'model',
          text: directAnswer,
          createdAt: new Date().toISOString(),
          groundingSources: [],
          fallbackNotice:
            'Live Gemini free-tier models are currently experiencing a demand spike — this response was compiled directly from the active discovery report.',
        };
        onMessagesChange([...historyToSubmit, fallbackMessage]);
      } else {
        setError(errorMsg);
      }
    } finally {
      setStatusMessage(null);
      setIsSending(false);
    }
  };

  const handleRetryWithLiveAi = (fallbackMsgId: string) => {
    if (isSending) return;
    const idx = messages.findIndex((m) => m.id === fallbackMsgId);
    if (idx <= 0) return;
    const historyWithoutFallback = messages.slice(0, idx);
    onMessagesChange(historyWithoutFallback);
    void requestAnswer(historyWithoutFallback);
  };

  const sendQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMessage];
    onMessagesChange(nextHistory);
    setInput('');
    await requestAnswer(nextHistory);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendQuery(input);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section aria-labelledby="chat-section-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="chat-section-heading" className="text-xl font-semibold tracking-tight text-slate-900">
            Query Assistant
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Ask anything about 90-day repeat habits, customer quotes, and offline alternatives in this report.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useWebSearch}
              disabled={isSending}
              onChange={(e) => setUseWebSearch(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
            />
            <span className="whitespace-nowrap">Search live web</span>
          </label>

          {messages.length > 0 && (
            <button
              type="button"
              disabled={isSending}
              onClick={() => {
                onMessagesChange([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
        <div className="min-h-[340px] max-h-[540px] overflow-y-auto divide-y divide-slate-200">
          {messages.length === 0 ? (
            <div className="p-6 sm:p-7 space-y-5">
              <p className="text-[13px] leading-relaxed text-slate-600 max-w-2xl">
                Answers are grounded in <span className="font-medium text-slate-900">{activeReport.title}</span>. Turn on <span className="font-medium text-slate-900">Search live web</span> anytime to pull fresh public reviews and forum discussions.
              </p>

              <div>
                <p className="text-xs font-medium text-slate-500">Try asking</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {starterQueries.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendQuery(prompt)}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-left text-[13px] leading-snug text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`px-6 py-5 ${isUser ? 'bg-slate-50/80' : 'bg-white'}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">
                        {isUser ? 'You' : 'Research Assistant'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg)}
                        aria-label="Copy answer"
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="mt-2.5">
                    {isUser ? (
                      <p className="text-[14px] leading-relaxed text-slate-900 whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    ) : (
                      <SafeMessageBody text={msg.text} />
                    )}
                  </div>

                  {msg.fallbackNotice && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
                      <p>{msg.fallbackNotice}</p>
                      <button
                        type="button"
                        disabled={isSending}
                        onClick={() => handleRetryWithLiveAi(msg.id)}
                        className="self-start sm:self-center rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Retry with Live AI
                      </button>
                    </div>
                  )}

                  {msg.groundingSources && msg.groundingSources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-medium text-slate-500">
                        Web Sources ({msg.groundingSources.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                        {msg.groundingSources.map((src, sIdx) => (
                          <a
                            key={`${src.uri}-${sIdx}`}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#4F46E5] hover:underline"
                          >
                            <span className="max-w-[260px] truncate">{src.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {isSending && (
            <div className="px-6 py-5 bg-white">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4F46E5]" aria-hidden="true" />
                <span>
                  {statusMessage ??
                    (useWebSearch
                      ? 'Searching public reviews and drafting answer...'
                      : 'Reviewing report findings...')}
                </span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="px-6 py-4 bg-red-50 text-xs text-red-800 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold">Could not complete request</p>
                <p className="mt-0.5">{error}</p>
              </div>
              {messages.length > 0 && !isSending && (
                <button
                  type="button"
                  onClick={() => void requestAnswer(messages)}
                  className="self-start sm:self-center rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-slate-50/50 p-4"
        >
          <div className="flex items-end gap-3">
            <div className="flex-1 min-w-0">
              <label htmlFor="discovery-chat-input" className="sr-only">
                Ask a question
              </label>
              <textarea
                ref={textareaRef}
                id="discovery-chat-input"
                rows={2}
                value={input}
                disabled={isSending}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask why customers don't return, what they use instead, or compare cities..."
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <span>Ask</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Press Enter to send · Shift + Enter for a new line · Research insights only
          </p>
        </form>
      </div>
    </section>
  );
}
