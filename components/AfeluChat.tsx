'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  Globe2,
  SendHorizontal,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { AfeluLogo, AfeluMark } from '@/components/brand/afelu-logo';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { translateError } from '@/lib/i18n-errors';
import {
  LANGUAGE_OPTIONS,
  type Language,
  type LanguagePreference,
} from '@/types/chat';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language?: Language;
  error?: boolean;
}

type EnrichmentState = 'idle' | 'used' | 'skipped' | 'unavailable';

const STORAGE_KEY = 'afelu:history';
const MAX_STORED_MESSAGES = 50;
const SUGGESTIONS = [
  'Explain AI in simple words',
  'Nisaidie kupanga biashara ndogo',
  'የመማር እቅድ አዘጋጅልኝ',
  'Help me improve my CV',
];

export default function AfeluChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<LanguagePreference>('Auto');
  const [loading, setLoading] = useState(false);
  const [historyReady, setHistoryReady] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [enrichment, setEnrichment] = useState<EnrichmentState>('idle');

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (Array.isArray(stored)) {
        setMessages(stored.filter(isStoredMessage).slice(-MAX_STORED_MESSAGES));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    const timer = window.setTimeout(() => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)),
      );
    }, 250);
    return () => window.clearTimeout(timer);
  }, [historyReady, messages]);

  useEffect(() => {
    if (nearBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: loading ? 'auto' : 'smooth',
      });
    }
  }, [loading, messages]);

  const onScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;
    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    nearBottomRef.current = distance < 100;
  }, []);

  const send = useCallback(
    async (suggestedText?: string) => {
      const text = (suggestedText ?? input).trim();
      if (!text || loading) return;

      const selectedLanguage = language === 'Auto' ? undefined : language;
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        language: selectedLanguage,
      };
      const assistantId = crypto.randomUUID();
      const history = messages.slice(-8).map(({ role, content }) => ({
        role,
        content,
      }));

      setMessages((current) => [
        ...current,
        userMessage,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          language: selectedLanguage,
        },
      ]);
      setInput('');
      setLoading(true);
      setEnrichment('idle');
      nearBottomRef.current = true;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            language: selectedLanguage,
            history,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          const message =
            isRecord(payload) && typeof payload.error === 'string'
              ? payload.error
              : `Request failed (${response.status})`;
          throw new Error(message);
        }
        if (!response.body) throw new Error('The response stream was empty');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const event of events) {
            const dataLine = event
              .split('\n')
              .find((line) => line.startsWith('data:'));
            if (!dataLine) continue;
            const data = dataLine.slice(5).trim();
            if (!data || data === '[DONE]') continue;

            const payload: unknown = JSON.parse(data);
            if (!isRecord(payload)) continue;

            if (isRecord(payload.meta)) {
              const status = payload.meta.enrichment;
              if (
                status === 'used' ||
                status === 'skipped' ||
                status === 'unavailable'
              ) {
                setEnrichment(status);
              }
            }

            if (typeof payload.error === 'string') {
              throw new Error('The response was interrupted. Please try again.');
            }

            if (typeof payload.delta === 'string') {
              accumulated += payload.delta;
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantId
                    ? { ...message, content: accumulated }
                    : message,
                ),
              );
            }
          }
        }

        if (!accumulated) throw new Error('Afelu returned an empty response');
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          setMessages((current) =>
            current.filter(
              (message) => message.id !== assistantId || Boolean(message.content),
            ),
          );
        } else {
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    content: translateError(error, selectedLanguage ?? 'English'),
                    error: true,
                  }
                : message,
            ),
          );
        }
      } finally {
        setLoading(false);
        abortRef.current = null;
      }
    },
    [input, language, loading, messages],
  );

  const clearConversation = () => {
    if (!messages.length || loading) return;
    setMessages([]);
    setEnrichment('idle');
    localStorage.removeItem(STORAGE_KEY);
  };

  const copy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1_500);
  };

  return (
    <main className="chat-backdrop h-dvh p-0 sm:p-4">
      <div className="mx-auto flex h-full w-full max-w-5xl overflow-hidden bg-white/80 shadow-[0_20px_80px_-40px_rgba(6,78,59,.35)] backdrop-blur-xl sm:rounded-[1.75rem] sm:border sm:border-white">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-emerald-950/8 bg-emerald-950 p-5 text-white md:flex">
          <AfeluLogo tone="light" />

          <div className="mt-12">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/60">
              Conversation
            </p>
            <div className="mt-3 rounded-2xl bg-white/8 p-4">
              <p className="text-sm font-medium">New possibilities</p>
              <p className="mt-1 text-xs leading-5 text-emerald-100/60">
                Ask, learn, build, and explore in the language that feels natural.
              </p>
            </div>
          </div>

          <div className="mt-auto rounded-2xl border border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
              <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,.1)]" />
              GLM connected
            </div>
            <p className="mt-2 text-[11px] leading-4 text-emerald-100/50">
              EthioLLM enrichment activates automatically when configured.
            </p>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-emerald-950/8 bg-white/70 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                className="grid size-9 shrink-0 place-items-center rounded-full text-emerald-900 transition hover:bg-emerald-50 md:hidden"
                aria-label="Back to home"
              >
                <ArrowLeft className="size-5" />
              </Link>
              <div>
                <h1 className="font-semibold tracking-tight text-emerald-950">
                  Chat with Afelu
                </h1>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Sparkles className="size-3 text-amber-500" />
                  {enrichment === 'used'
                    ? 'Ethiopian language context enhanced'
                    : 'Thoughtful, multilingual assistance'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Select
                value={language}
                onValueChange={(value) =>
                  setLanguage(value as LanguagePreference)
                }
              >
                <SelectTrigger
                  className="h-9 w-[116px] rounded-full border-emerald-900/10 bg-emerald-50/70 shadow-none sm:w-40"
                  aria-label="Response language"
                >
                  <Globe2 className="size-3.5 shrink-0 text-emerald-700" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {LANGUAGE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <span className="sm:hidden">{option.shortLabel}</span>
                      <span className="hidden sm:inline">{option.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={clearConversation}
                disabled={!messages.length || loading}
                variant="ghost"
                size="icon"
                className="rounded-full text-slate-500 hover:bg-red-50 hover:text-red-700"
                aria-label="Clear conversation"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </header>

          <div
            ref={scrollRef}
            onScroll={onScroll}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            className="flex-1 overflow-y-auto px-4 py-6 sm:px-8"
          >
            {messages.length === 0 ? (
              <EmptyConversation onSuggestion={send} />
            ) : (
              <div className="mx-auto max-w-3xl space-y-6">
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    copied={copiedId === message.id}
                    loading={
                      loading &&
                      message.role === 'assistant' &&
                      !message.content &&
                      message.id === messages.at(-1)?.id
                    }
                    onCopy={copy}
                  />
                ))}
              </div>
            )}
          </div>

          <footer className="shrink-0 border-t border-emerald-950/8 bg-white/85 px-3 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:px-6 sm:pb-5 sm:pt-4">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-2 rounded-[1.35rem] border border-emerald-900/12 bg-white p-2 shadow-[0_12px_35px_-20px_rgba(6,78,59,.4)] focus-within:border-emerald-700/40 focus-within:ring-4 focus-within:ring-emerald-700/5">
                <Textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      void send();
                    }
                  }}
                  placeholder="Ask in any supported language…"
                  rows={1}
                  className="max-h-40 min-h-11 resize-none border-0 bg-transparent px-3 py-3 text-base shadow-none focus-visible:ring-0 md:text-sm"
                  disabled={loading}
                  maxLength={2_000}
                  aria-label="Message"
                />
                {loading ? (
                  <Button
                    onClick={() => abortRef.current?.abort()}
                    variant="destructive"
                    size="icon"
                    className="mb-0.5 size-10 shrink-0 rounded-full"
                    aria-label="Stop generating"
                  >
                    <Square className="size-3.5 fill-current" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => void send()}
                    disabled={!input.trim()}
                    size="icon"
                    className="mb-0.5 size-10 shrink-0 rounded-full bg-emerald-900 hover:bg-emerald-800"
                    aria-label="Send message"
                  >
                    <SendHorizontal className="size-4" />
                  </Button>
                )}
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Afelu can make mistakes. Check important information.
              </p>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}

function EmptyConversation({
  onSuggestion,
}: {
  onSuggestion: (text: string) => Promise<void>;
}) {
  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-10 text-center">
      <AfeluMark className="size-14 drop-shadow-[0_14px_14px_rgba(6,78,59,.2)]" />
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-emerald-950">
        What can we explore together?
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Use English or choose a language. With Auto-detect, Afelu follows the
        language you write in.
      </p>
      <div className="mt-7 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => void onSuggestion(suggestion)}
            className="rounded-2xl border border-emerald-950/8 bg-white/70 px-4 py-3.5 text-left text-sm text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/20 hover:bg-white hover:text-emerald-900"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  copied,
  loading,
  onCopy,
}: {
  message: Message;
  copied: boolean;
  loading: boolean;
  onCopy: (id: string, text: string) => Promise<void>;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`group flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <AfeluMark className="mt-1 size-8 shrink-0" />
      )}
      <div className={`min-w-0 max-w-[86%] ${isUser ? 'order-first' : ''}`}>
        <div
          className={`rounded-[1.25rem] px-4 py-3 text-[15px] ${
            isUser
              ? 'rounded-tr-sm bg-emerald-900 text-white'
              : message.error
                ? 'rounded-tl-sm border border-red-200 bg-red-50 text-red-800'
                : 'rounded-tl-sm border border-emerald-950/8 bg-white text-slate-700 shadow-sm'
          }`}
        >
          {loading ? (
            <span className="flex h-6 items-center gap-1" aria-label="Afelu is thinking">
              {[0, 1, 2].map((item) => (
                <span
                  key={item}
                  className="size-1.5 animate-bounce rounded-full bg-emerald-600"
                  style={{ animationDelay: `${item * 120}ms` }}
                />
              ))}
            </span>
          ) : isUser || !message.content ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="message-markdown break-words">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
        {message.content && (
          <button
            onClick={() => void onCopy(message.id, message.content)}
            className={`mt-1.5 flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-slate-400 opacity-0 transition hover:text-emerald-700 group-hover:opacity-100 focus-visible:opacity-100 ${
              isUser ? 'ml-auto' : ''
            }`}
            aria-label="Copy message"
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
    </div>
  );
}

function isStoredMessage(value: unknown): value is Message {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.role === 'user' || value.role === 'assistant') &&
    typeof value.content === 'string'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
