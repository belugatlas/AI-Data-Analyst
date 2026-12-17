import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  ActivityLog, AnalysisReport, ReportChart, ReportTable, UploadedFile,
} from './types';
import {
  EU_LANGUAGES,
  UI_TRANSLATIONS,
  getInitialLocale,
  type EuLocale,
  type UiStrings,
} from './i18n';
import { Check, Sparkles, Presentation, Database, Globe, Moon, Sun } from 'lucide-react';

type ThemeMode = 'obsidian' | 'light';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'obsidian';
  const saved = window.localStorage.getItem('app_theme_mode');
  return saved === 'light' ? 'light' : 'obsidian';
}

const PixelatedHeader: React.FC<{ isObsidian: boolean }> = ({ isObsidian }) => {
  return (
    <div className="w-full relative overflow-hidden flex flex-col">
      <div className="h-12 sm:h-16 lg:h-20 w-full relative rounded-t-2xl sm:rounded-t-[1.5rem] overflow-hidden mt-2 mx-2 max-w-[calc(100%-16px)] lg:max-w-screen-2xl lg:mx-auto border border-slate-200/70 dark:border-[#1e2d4a]">
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: isObsidian
              ? 'linear-gradient(135deg, #070d1f 0%, #122857 48%, #2563eb 100%)'
              : 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 52%, #0ea5e9 100%)',
          }}
        />
        <div className="absolute top-[35%] left-0 right-0 bottom-0 bg-white/10 dark:bg-[#060a13]/25 backdrop-blur-[2px]" />
        <div className="absolute top-[65%] left-0 right-0 bottom-0 bg-white/20 dark:bg-[#060a13]/45 backdrop-blur-[6px]" />
        <div
          className="absolute inset-0 mix-blend-overlay opacity-[0.14]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.25) 3px, rgba(0,0,0,0.25) 6px)',
          }}
        />
      </div>
    </div>
  );
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  status?: Status;
  logs?: ActivityLog[];
  report?: AnalysisReport | null;
  stage?: string;
  question?: string;
}

type Status = 'idle' | 'uploading' | 'running' | 'done' | 'error';

const nowStamp = () => new Date().toISOString().split('T')[1].split('.')[0];

function createUploadSessionId(): string {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function waitForRetry(delayMs: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);
      resolve();
    }, delayMs);

    const handleAbort = () => {
      window.clearTimeout(timeoutId);
      reject(new DOMException('The request was cancelled.', 'AbortError'));
    };

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}

function stageFromCommand(cmd: string, t: UiStrings): string | null {
  if (/curl|wget|gsutil|storage\.googleapis/.test(cmd)) return t.stageLoading;
  if (/profil(e|ing)|profile\.json/.test(cmd)) return t.stageProfiling;
  if (cmd.includes('make_chart.py')) return t.stageRendering;
  if (cmd.includes('build_report.py')) return t.stageCompiling;
  if (/sklearn|RandomForest|KMeans|LinearRegression|LogisticRegression/.test(cmd)) return t.stageModeling;
  if (/groupby|merge|pivot|pd\.|pandas|resample/.test(cmd)) return t.stageAnalyzing;
  if (cmd.includes('pip install')) return t.stageSetup;
  return null;
}

function sanitizeAgentText(text: string): string {
  if (!text) return text;
  let sanitized = text;
  sanitized = sanitized.replace(/call:default_api:[a-zA-Z0-9_!:#-]+(?:\s*\{[\s\S]*?\})?/g, '');
  sanitized = sanitized.replace(/call:default_api:[^\s]+/g, '');
  sanitized = sanitized.replace(/\n{3,}/g, '\n\n');
  return sanitized.trim();
}

const FormattedMarkdown: React.FC<{ content: string; className?: string }> = ({ content, className = '' }) => {
  const cleaned = sanitizeAgentText(content);
  return (
    <div className={`prose prose-sm max-w-none text-slate-800 dark:text-slate-200 ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p({ children }) {
            return <p className="mb-2.5 last:mb-0 leading-relaxed text-slate-700 dark:text-slate-300">{children}</p>;
          },
          h1({ children }) {
            return (
              <h1 className="text-base font-bold mt-3 mb-1.5 text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-[#1e2d4a] pb-1">
                {children}
              </h1>
            );
          },
          h2({ children }) {
            return <h2 className="text-sm font-bold mt-2.5 mb-1 text-slate-900 dark:text-slate-100">{children}</h2>;
          },
          h3({ children }) {
            return <h3 className="text-xs font-bold mt-2 mb-1 text-slate-800 dark:text-slate-200 tracking-wide">{children}</h3>;
          },
          strong({ children }) {
            return <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>;
          },
          ul({ children }) {
            return <ul className="list-disc list-outside ml-4 my-2 space-y-1 text-slate-700 dark:text-slate-300">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal list-outside ml-4 my-2 space-y-1 text-slate-700 dark:text-slate-300">{children}</ol>;
          },
          li({ children }) {
            return <li className="leading-relaxed pl-0.5">{children}</li>;
          },
          code({ inline, children, ...props }: any) {
            const isInline = inline || !String(children).includes('\n');
            if (isInline) {
              return (
                <code
                  className="bg-slate-100 dark:bg-[#121e36] font-mono text-[12px] px-1.5 py-0.5 rounded text-slate-800 dark:text-blue-200 font-medium border border-slate-200/70 dark:border-[#243659]"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <pre className="bg-slate-900 dark:bg-[#050811] text-slate-100 p-3 rounded-xl font-mono text-[11px] leading-relaxed overflow-x-auto my-2.5 border border-slate-800 dark:border-[#1e2d4a]">
                <code {...props}>{children}</code>
              </pre>
            );
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-[#1e2d4a]">
                <table className="w-full text-xs text-left border-collapse tabular-nums">{children}</table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="bg-slate-100/80 dark:bg-[#121e36] text-slate-800 dark:text-slate-100 font-semibold border-b border-slate-200 dark:border-[#1e2d4a]">
                {children}
              </thead>
            );
          },
          tbody({ children }) {
            return <tbody className="divide-y divide-slate-100 dark:divide-[#1e2d4a] bg-white dark:bg-[#0d1526]">{children}</tbody>;
          },
          tr({ children }) {
            return <tr className="hover:bg-slate-50/70 dark:hover:bg-[#14203b] transition">{children}</tr>;
          },
          th({ children }) {
            return <th className="p-2.5 font-semibold text-slate-800 dark:text-slate-100">{children}</th>;
          },
          td({ children }) {
            return <td className="p-2.5 text-slate-700 dark:text-slate-300">{children}</td>;
          },
          blockquote({ children }) {
            return (
              <blockquote className="border border-blue-200/80 dark:border-blue-500/25 bg-blue-50/60 dark:bg-[#101c38] px-3.5 py-2.5 text-slate-700 dark:text-slate-300 italic my-2 rounded-xl text-xs">
                {children}
              </blockquote>
            );
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 font-medium underline hover:text-blue-700 dark:hover:text-blue-300"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {cleaned}
      </ReactMarkdown>
    </div>
  );
};

function environmentIdFromInteraction(interaction: any): string | null {
  if (!interaction || typeof interaction !== 'object') return null;
  const environment = interaction.environment;
  const candidates = [
    environment?.env_id,
    environment?.environment_id,
    environment?.id,
    environment?.name,
    interaction.environment_id,
    interaction.env_id,
  ];
  const value = candidates.find((candidate) => typeof candidate === 'string' && candidate.trim());
  if (typeof value !== 'string') return null;
  return value.replace(/^environments?\//, '').replace(/^environment-/, '');
}

const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [locale, setLocale] = useState<EuLocale>(getInitialLocale);

  const t = UI_TRANSLATIONS[locale];
  const isObsidian = theme === 'obsidian';

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'obsidian') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('app_theme_mode', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    try {
      window.localStorage.setItem('app_eu_locale', locale);
    } catch {
      /* ignore */
    }
  }, [locale]);

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [question, setQuestion] = useState('');

  const [status, setStatus] = useState<Status>('idle');
  const [stage, setStage] = useState('');
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [environmentId, setEnvironmentId] = useState<string | null>(null);
  const [uploadSessionId, setUploadSessionId] = useState(createUploadSessionId);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [viewedMessageId, setViewedMessageId] = useState<string | null>(null);
  const activeMessageIdRef = useRef<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const generationIdRef = useRef<string | null>(null);

  const datasetName =
    files.length === 1
      ? files[0].name.replace(/\.csv$/i, '')
      : files.length > 1
        ? `${files.length} files`
        : 'Dataset';

  const examples = t.uploadExamples;
  const canRun = status !== 'running' && question.trim() !== '' && files.length > 0;

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const csvs = Array.from(fileList).filter((f) => /\.csv$/i.test(f.name));
      if (csvs.length === 0) return;

      const MAX_INLINE_SIZE = 1 * 1024 * 1024;
      const oversizedFiles = csvs.filter((f) => f.size > MAX_INLINE_SIZE);
      if (oversizedFiles.length > 0) {
        setErrorMsg(
          `${t.errFileLimit} (${oversizedFiles
            .map((f) => `${f.name} · ${(f.size / (1024 * 1024)).toFixed(2)} MB`)
            .join(', ')})`
        );
        setStatus('error');
        return;
      }

      setStatus('uploading');
      try {
        const uploaded = await Promise.all(
          csvs.map(async (file) => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('sessionId', uploadSessionId);

            const maxAttempts = 5;
            const retryDelayMs = 2000;
            let res: Response | null = null;

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
              res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
                redirect: 'manual',
              });

              const wasRedirected =
                res.type === 'opaqueredirect' ||
                res.redirected ||
                (res.status >= 300 && res.status < 400);

              if (!wasRedirected) break;
              if (attempt === maxAttempts) {
                throw new Error('The upload service kept redirecting the request. Please try again.');
              }

              await new Promise((resolve) => window.setTimeout(resolve, retryDelayMs));
            }

            if (!res) {
              throw new Error('The upload service did not return a response.');
            }

            const contentType = res.headers.get('content-type')?.toLowerCase() ?? '';
            if (!res.ok) {
              let backendErr = '';
              if (contentType.includes('application/json')) {
                const errData = await res.json().catch(() => ({}));
                if (errData.error) {
                  try {
                    const parsed = JSON.parse(errData.error);
                    if (parsed.error && parsed.error.message) {
                      backendErr = parsed.error.message;
                    }
                  } catch {
                    backendErr = errData.error;
                  }
                }
              }
              throw new Error(backendErr || `Failed to upload ${file.name}`);
            }

            if (!contentType.includes('application/json')) {
              throw new Error('The upload service returned an unexpected response.');
            }

            const data = await res.json();
            return {
              name: file.name,
              content: data.content,
              size: file.size,
              gsUri: data.gsUri,
              localPath: data.localPath,
              isLocal: data.isLocal,
            } as UploadedFile;
          })
        );
        setFiles((prev) => {
          const byName = new Map(prev.map((f) => [f.name, f]));
          for (const f of uploaded) byName.set(f.name, f);
          return Array.from(byName.values());
        });
        setStatus('idle');
        setErrorMsg(null);
      } catch (err: any) {
        setErrorMsg(err.message || 'Error uploading files');
        setStatus('error');
      }
    },
    [uploadSessionId, t.errFileLimit]
  );

  const addGcsUriFile = useCallback(
    (uri: string) => {
      const trimmed = uri.trim();
      if (!trimmed.startsWith('gs://')) {
        setErrorMsg(t.errGcsUri);
        setStatus('error');
        return;
      }
      const filename = trimmed.split('/').pop() || 'dataset.csv';
      const name = filename.toLowerCase().endsWith('.csv') ? filename : `${filename}.csv`;
      const gcsFile: UploadedFile = {
        name,
        gsUri: trimmed,
        isGcsUri: true,
      };
      setFiles((prev) => {
        const byName = new Map(prev.map((f) => [f.name, f]));
        byName.set(gcsFile.name, gcsFile);
        return Array.from(byName.values());
      });
      setErrorMsg(null);
    },
    [t.errGcsUri]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = (name: string) => setFiles((prev) => prev.filter((f) => f.name !== name));

  const pushLog = (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const fullLog: ActivityLog = {
      ...log,
      id: Math.random().toString(36).slice(2),
      timestamp: nowStamp(),
    };
    setLogs((prev) => [...prev, fullLog]);

    setChatMessages((prevChat) => {
      const idx = prevChat.findIndex((m) => m.id === activeMessageIdRef.current);
      if (idx !== -1) {
        const nextChat = [...prevChat];
        const msg = nextChat[idx];
        const nextLogs = [...(msg.logs || []), fullLog];
        nextChat[idx] = { ...msg, logs: nextLogs, stage: log.content || msg.stage };
        return nextChat;
      }
      return prevChat;
    });
  };

  const appendStreamingText = (type: 'thinking' | 'text', chunk: string) => {
    setLogs((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.type === type) {
        const prevContent = last.content ?? '';
        if (chunk === prevContent) return prev;
        const merged = chunk.startsWith(prevContent) ? chunk : prevContent + chunk;
        const copy = [...prev];
        copy[copy.length - 1] = { ...last, content: merged, timestamp: nowStamp() };
        return copy;
      }
      return [...prev, { id: Math.random().toString(36).slice(2), timestamp: nowStamp(), type, content: chunk }];
    });

    setChatMessages((prevChat) => {
      const idx = prevChat.findIndex((m) => m.id === activeMessageIdRef.current);
      if (idx !== -1) {
        const nextChat = [...prevChat];
        const msg = nextChat[idx];
        const nextLogs = [...(msg.logs || [])];

        if (nextLogs.length > 0 && nextLogs[nextLogs.length - 1].type === type) {
          const lastLog = nextLogs[nextLogs.length - 1];
          const prevContent = lastLog.content ?? '';
          const merged = chunk.startsWith(prevContent) ? chunk : prevContent + chunk;
          nextLogs[nextLogs.length - 1] = { ...lastLog, content: merged, timestamp: nowStamp() };
        } else {
          nextLogs.push({
            id: Math.random().toString(36).slice(2),
            timestamp: nowStamp(),
            type,
            content: chunk,
          });
        }

        let nextText = msg.text || '';
        if (type === 'text') {
          nextText += chunk;
        }

        nextChat[idx] = { ...msg, text: nextText, logs: nextLogs };
        return nextChat;
      }
      return prevChat;
    });
  };

  const stop = async () => {
    abortRef.current?.abort();
    if (generationIdRef.current) {
      try {
        await fetch('/api/cancel-show', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ generationId: generationIdRef.current }),
        });
      } catch {
        /* ignore */
      }
    }
    setStatus('idle');
    setStage('');
  };

  const runAnalysis = async (followUpTextArg?: unknown) => {
    const followUpText = typeof followUpTextArg === 'string' ? followUpTextArg : undefined;
    if (followUpText && status === 'running') return;
    if (!followUpText && !canRun) return;
    if (followUpText && !environmentId) {
      setErrorMsg(t.errSessionExpired);
      return;
    }

    setStatus('running');
    setStage(t.stageInitializing);
    setErrorMsg(null);

    const controller = new AbortController();
    abortRef.current = controller;
    const generationId = Math.random().toString(36).slice(2);
    generationIdRef.current = generationId;

    const isFollowUp = !!followUpText && !!environmentId;
    const questionText = followUpText ? followUpText.trim() : question.trim();

    const userMsgId = `user-${Math.random().toString(36).slice(2)}`;
    const assistantMsgId = `assistant-${Math.random().toString(36).slice(2)}`;
    activeMessageIdRef.current = assistantMsgId;

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: questionText,
    };
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      status: 'running',
      logs: [],
      stage: t.stageInitializing,
      question: questionText,
    };

    if (followUpText) {
      setChatMessages((prev) => [...prev, userMsg, assistantMsg]);
    } else {
      setLogs([]);
      setReport(null);
      setChatMessages([userMsg, assistantMsg]);
    }
    setViewedMessageId(assistantMsgId);

    const payload: Record<string, unknown> = {
      question: questionText,
      datasetName,
      generationId,
      language: locale,
      environmentId: isFollowUp ? environmentId : undefined,
    };

    if (!isFollowUp) {
      payload.files = files;
    }

    try {
      const maxAttempts = 5;
      const retryDelayMs = 2000;
      let response: Response | null = null;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
          redirect: 'manual',
        });

        const wasRedirected =
          response.type === 'opaqueredirect' ||
          response.redirected ||
          (response.status >= 300 && response.status < 400);

        if (!wasRedirected) break;
        if (attempt === maxAttempts) {
          throw new Error('The analysis service kept redirecting the request. Please try again.');
        }

        setStage(`Retrying in ${retryDelayMs / 1000}s...`);
        await waitForRetry(retryDelayMs, controller.signal);
      }

      if (!response) {
        throw new Error('The analysis service did not return a response.');
      }

      if (response.status === 429) {
        const err = await response.json().catch(() => ({}));
        setErrorMsg(err.error || t.errRateLimit);
        setStatus('error');
        setChatMessages((prevChat) => {
          const idx = prevChat.findIndex((m) => m.id === assistantMsgId);
          if (idx !== -1) {
            const nextChat = [...prevChat];
            nextChat[idx] = { ...nextChat[idx], status: 'error', text: t.errRateLimit };
            return nextChat;
          }
          return prevChat;
        });
        return;
      }
      if (!response.ok || !response.body) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${response.status})`);
      }
      const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
      if (!contentType.includes('text/event-stream')) {
        throw new Error('The analysis service returned an unexpected response instead of an event stream.');
      }

      if (isFollowUp) {
        setLogs([]);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let receivedReport = false;
      let streamError: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') continue;

          let event: any;
          try {
            event = JSON.parse(dataStr);
          } catch (err) {
            console.error(`Failed to parse SSE frame (len ${dataStr.length}):`, dataStr.slice(0, 200), err);
            streamError = streamError || 'The connection dropped or message was truncated mid-report.';
            break;
          }

          switch (event.type) {
            case 'info':
              if (event.message) setStage(event.message);
              pushLog({ type: 'info', content: event.message });
              break;
            case 'thinking':
            case 'text':
              if (typeof event.text === 'string' && event.text) {
                appendStreamingText(event.type, event.text);
              }
              break;
            case 'tool_call': {
              const cmd = String(event.arguments?.command ?? event.arguments?.code ?? '');
              const s = stageFromCommand(cmd, t);
              if (s) setStage(s);
              pushLog({ type: 'tool_call', name: event.name, args: event.arguments });
              break;
            }
            case 'tool_result': {
              let result = String(event.result ?? '');
              if (result.length > 3000) result = result.slice(0, 3000) + '…';
              pushLog({ type: 'tool_result', name: event.name, result });
              break;
            }
            case 'report_data':
              if (event.data) {
                receivedReport = true;
                const reportData = event.data as AnalysisReport;
                setReport(reportData);
                setChatMessages((prevChat) => {
                  const idx = prevChat.findIndex((m) => m.id === assistantMsgId);
                  if (idx !== -1) {
                    const nextChat = [...prevChat];
                    nextChat[idx] = { ...nextChat[idx], report: reportData };
                    return nextChat;
                  }
                  return prevChat;
                });
              }
              break;
            case 'interaction':
            case 'complete':
              if (event.interaction) {
                const envId = environmentIdFromInteraction(event.interaction);
                if (envId) setEnvironmentId(envId);
              }
              break;
            case 'session':
              if (typeof event.environmentId === 'string' && event.environmentId) {
                setEnvironmentId(event.environmentId);
              }
              break;
            case 'error':
              streamError = event.message || 'The analysis failed.';
              setErrorMsg(streamError);
              setStatus('error');
              pushLog({ type: 'error', content: streamError });
              break;
            default:
              break;
          }
        }
        if (streamError) break;
      }

      if (!streamError && buffer.trim().startsWith('data: ')) {
        const dataStr = buffer.trim().slice(6);
        if (dataStr && dataStr !== '[DONE]') {
          console.error(`Incomplete SSE frame in buffer at stream end (len ${dataStr.length}):`, dataStr.slice(0, 200));
          streamError = 'The connection dropped or message was truncated mid-report.';
        }
      }

      setStage('');

      if (streamError || !receivedReport) {
        const finalError = streamError || t.errNoReport;
        setErrorMsg(finalError);
        setStatus('error');
        setChatMessages((prevChat) => {
          const idx = prevChat.findIndex((m) => m.id === assistantMsgId);
          if (idx !== -1) {
            const nextChat = [...prevChat];
            nextChat[idx] = {
              ...nextChat[idx],
              status: 'error',
              text: nextChat[idx].text || finalError,
            };
            return nextChat;
          }
          return prevChat;
        });
        return;
      }

      setStatus('done');
      setChatMessages((prevChat) => {
        const idx = prevChat.findIndex((m) => m.id === assistantMsgId);
        if (idx !== -1) {
          const nextChat = [...prevChat];
          nextChat[idx] = { ...nextChat[idx], status: 'done' };
          return nextChat;
        }
        return prevChat;
      });
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      setErrorMsg(e?.message || 'Unexpected error');
      setStatus('error');
      setChatMessages((prevChat) => {
        const idx = prevChat.findIndex((m) => m.id === assistantMsgId);
        if (idx !== -1) {
          const nextChat = [...prevChat];
          nextChat[idx] = {
            ...nextChat[idx],
            status: 'error',
            text: (nextChat[idx].text || '') + `\n\n${t.errorPrefix}: ${e?.message || 'Unexpected error'}`,
          };
          return nextChat;
        }
        return prevChat;
      });
    } finally {
      generationIdRef.current = null;
    }
  };

  const selectMessage = (msgId: string) => {
    const msg = chatMessages.find((m) => m.id === msgId);
    if (msg && msg.role === 'assistant') {
      setViewedMessageId(msgId);
      if (msg.report) {
        setReport(msg.report);
      }
      if (msg.logs) {
        setLogs(msg.logs);
      }
    }
  };

  const reset = () => {
    const sessionIdToClear = uploadSessionId;
    setStatus('idle');
    setReport(null);
    setLogs([]);
    setErrorMsg(null);
    setStage('');
    setEnvironmentId(null);
    setChatMessages([]);
    setViewedMessageId(null);
    activeMessageIdRef.current = null;
    setFiles([]);
    setUploadSessionId(createUploadSessionId());

    fetch('/api/clear-files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sessionIdToClear }),
    }).catch((err) => {
      console.error('Failed to clear uploaded files:', err);
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#f4f6fa] dark:bg-[#060a13] text-slate-900 dark:text-slate-100 font-sans flex flex-col pb-12 transition-colors duration-200">
      <PixelatedHeader isObsidian={isObsidian} />

      {/* Top Bar Contract: Brand wordmark — clean EU language & Obsidian theme controls */}
      <header className="mx-auto max-w-screen-2xl w-full px-6 pt-4 pb-2 flex items-center justify-between gap-8">
        <span
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          {t.workspaceTitle}
        </span>

        <div className="flex items-center gap-3 shrink-0">
          {/* EU Language Selector */}
          <label className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/50 transition-colors cursor-pointer min-h-[40px]">
            <Globe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t.languageLabel}</span>
            <select
              aria-label={t.languageLabel}
              value={locale}
              onChange={(e) => setLocale(e.target.value as EuLocale)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none cursor-pointer pr-1 whitespace-nowrap"
            >
              {EU_LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  className="bg-white dark:bg-[#0d1526] text-slate-900 dark:text-slate-100"
                >
                  {lang.countryCode} · {lang.nativeName}
                </option>
              ))}
            </select>
          </label>

          {/* Theme Toggle: Dark Blue Obsidian / Light */}
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'obsidian' ? 'light' : 'obsidian'))}
            aria-pressed={isObsidian}
            className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500/60 dark:hover:bg-[#121e36] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {isObsidian ? (
              <>
                <Moon className="h-3.5 w-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                <span>{t.themeObsidian}</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                <span>{t.themeLight}</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl w-full px-6 pt-5">
        <AnimatePresence mode="wait">
          {(status === 'idle' || status === 'uploading' || (status === 'error' && !report && chatMessages.length === 0)) && !report ? (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              {errorMsg && (
                <div className="max-w-4xl mx-auto">
                  <ErrorBanner message={errorMsg} />
                </div>
              )}
              <SetupPanel
                t={t}
                files={files}
                dragOver={dragOver}
                question={question}
                examples={examples}
                canRun={canRun}
                isUploading={status === 'uploading'}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onPickFiles={(fl) => fl && addFiles(fl)}
                onAddGcsUri={addGcsUriFile}
                onRemoveFile={removeFile}
                onQuestionChange={setQuestion}
                onRun={runAnalysis}
              />
            </motion.div>
          ) : (
            <motion.div
              key="run"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <RunHeader
                t={t}
                datasetName={datasetName}
                question={question}
                status={status}
                stage={stage}
                onStop={stop}
                onReset={reset}
              />
              {errorMsg && <ErrorBanner message={errorMsg} />}
              <div className="flex flex-col lg:flex-row gap-6 items-start">
                <div className="w-full lg:w-[360px] xl:w-[420px] shrink-0 lg:sticky lg:top-6">
                  <AgentPanel
                    t={t}
                    messages={chatMessages}
                    logs={logs}
                    status={status}
                    stage={stage}
                    viewedMessageId={viewedMessageId}
                    onSelectMessage={selectMessage}
                    onSendFollowUp={(text) => runAnalysis(text)}
                    report={report}
                    datasetName={datasetName}
                  />
                </div>
                <div className="flex-1 w-full min-w-0">
                  {report ? (
                    <ReportView t={t} report={report} onReportError={setErrorMsg} />
                  ) : (
                    status === 'running' && (
                      <div className="flex h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-[#1e2d4a] bg-white/70 dark:bg-[#0d1526]/70 p-8 text-center">
                        <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{t.reportPlaceholderTitle}</p>
                        <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-[#7c90b0]">
                          {t.reportPlaceholderDesc}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

/* ─────────────────────────── Setup ─────────────────────────── */

interface SetupProps {
  t: UiStrings;
  files: UploadedFile[];
  dragOver: boolean;
  question: string;
  examples: string[];
  canRun: boolean;
  isUploading?: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onPickFiles: (files: FileList | null) => void;
  onAddGcsUri: (uri: string) => void;
  onRemoveFile: (name: string) => void;
  onQuestionChange: (v: string) => void;
  onRun: () => void;
}

const SetupPanel: React.FC<SetupProps> = ({
  t,
  files,
  dragOver,
  question,
  examples,
  canRun,
  isUploading = false,
  onDragOver,
  onDragLeave,
  onDrop,
  onPickFiles,
  onAddGcsUri,
  onRemoveFile,
  onQuestionChange,
  onRun,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [gcsInput, setGcsInput] = useState('');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-6 mt-0 flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-8">
        <h1
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          className="text-4xl sm:text-4xl lg:text-[3.25rem] leading-[1.08] tracking-tight font-bold text-slate-900 dark:text-slate-50 w-full md:w-1/2"
        >
          {t.heroTitleLine1} <br className="hidden sm:block" />
          {t.heroTitleLine2}
        </h1>
        <div className="md:w-5/12 md:pt-1 flex flex-col justify-start">
          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
            {t.heroLead}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-[#7c90b0]">
            {t.heroSub}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Step 1: dataset */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5">
          <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 dark:bg-blue-600 text-[11px] font-bold text-white tabular-nums">
              1
            </span>
            <span>{t.step1Title}</span>
          </div>

          <div
            onDragOver={isUploading ? undefined : onDragOver}
            onDragLeave={isUploading ? undefined : onDragLeave}
            onDrop={isUploading ? undefined : onDrop}
            onClick={isUploading ? undefined : () => fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
              isUploading
                ? 'border-slate-200 dark:border-[#1e2d4a] bg-slate-50/70 dark:bg-[#121e36]/50 cursor-wait'
                : dragOver
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 cursor-pointer'
                  : 'border-slate-300 dark:border-[#243659] hover:border-blue-500/70 dark:hover:border-blue-500/60 cursor-pointer'
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-800 dark:border-blue-400 border-t-transparent" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 animate-pulse">{t.uploadingText}</p>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.dropzoneIdle}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-[#7c90b0]">{t.dropzoneSub}</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              multiple
              className="hidden"
              disabled={isUploading}
              onChange={(e) => onPickFiles(e.target.files)}
            />
          </div>

          {/* GCS Link input */}
          <div className="mt-4 border-t border-slate-100 dark:border-[#1e2d4a] pt-4">
            <div className="flex items-center justify-between gap-4 mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>{t.gcsLabel}</span>
              </label>
              <span className="text-[11px] text-slate-500 dark:text-[#7c90b0] whitespace-nowrap">{t.gcsLimitNote}</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t.gcsPlaceholder}
                value={gcsInput}
                onChange={(e) => setGcsInput(e.target.value)}
                disabled={isUploading}
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-[#243659] bg-white dark:bg-[#121e36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 outline-none transition disabled:opacity-50"
              />
              <button
                type="button"
                disabled={isUploading || !gcsInput.trim()}
                onClick={() => {
                  if (!gcsInput.trim()) return;
                  onAddGcsUri(gcsInput.trim());
                  setGcsInput('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                {t.gcsAddButton}
              </button>
            </div>
          </div>

          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((f) => (
                <li
                  key={f.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-[#1e2d4a] bg-slate-50 dark:bg-[#121e36] px-3.5 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2.5 truncate max-w-[80%]">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">{f.name}</span>
                    <span className="text-xs text-slate-500 dark:text-[#7c90b0] font-mono tabular-nums truncate">
                      ·{' '}
                      {f.isGcsUri || (f.gsUri && !f.content)
                        ? `GCS · ${f.gsUri}`
                        : `${f.size ? (f.size / 1024).toFixed(1) : f.content ? (f.content.length / 1024).toFixed(1) : '0'} KB`}
                    </span>
                  </span>
                  <button
                    disabled={isUploading}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(f.name);
                    }}
                    className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 font-medium text-xs px-2 py-1 disabled:opacity-30 disabled:cursor-not-allowed shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {t.removeFile}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-[#7c90b0] border-t border-slate-100 dark:border-[#1e2d4a] pt-3">
            {t.legalText1}{' '}
            <a
              href="https://policies.google.com/terms/generative-ai/use-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              {t.prohibitedUsePolicy}
            </a>
            .
            <br className="mt-1" />
            {t.legalText2}{' '}
            <a
              href="https://ai.google.dev/gemini-api/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              {t.terms}
            </a>
            .
          </div>
        </section>

        {/* Step 2: question */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5">
          <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 dark:bg-blue-600 text-[11px] font-bold text-white tabular-nums">
              2
            </span>
            <span>{t.step2Title}</span>
          </div>
          <textarea
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            disabled={isUploading}
            rows={3}
            placeholder={t.questionPlaceholder}
            className="w-full resize-none rounded-xl border border-slate-300 dark:border-[#243659] bg-white dark:bg-[#121e36] px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                disabled={isUploading}
                onClick={() => onQuestionChange(ex)}
                className="rounded-lg border border-slate-200 dark:border-[#243659] bg-slate-50 dark:bg-[#121e36] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 transition hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-left"
              >
                {ex}
              </button>
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={onRun}
          disabled={!canRun || isUploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition enabled:hover:bg-slate-800 dark:enabled:hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer min-h-[44px]"
        >
          {t.analyzeButton}
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────── Run header ─────────────────────────── */

const RunHeader: React.FC<{
  t: UiStrings;
  datasetName: string;
  question: string;
  status: Status;
  stage: string;
  onStop: () => void;
  onReset: () => void;
}> = ({ t, datasetName, question, status, stage, onStop, onReset }) => (
  <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#7c90b0]">
          {t.datasetLabel}: {datasetName}
        </div>
        <p className="mt-1 truncate text-base font-semibold text-slate-900 dark:text-slate-50">{question}</p>
      </div>
      {status === 'running' ? (
        <button
          type="button"
          onClick={onStop}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 transition hover:bg-red-100 dark:hover:bg-red-950/70 cursor-pointer whitespace-nowrap"
        >
          {t.stopButton}
        </button>
      ) : (
        <button
          type="button"
          onClick={onReset}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#243659] bg-white dark:bg-[#121e36] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-[#192948] cursor-pointer whitespace-nowrap"
        >
          {t.newAnalysisButton}
        </button>
      )}
    </div>
    {status === 'running' && (
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <span className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
        <span>{stage || t.workingLabel}</span>
      </div>
    )}
  </div>
);

const ErrorBanner: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-start gap-2 rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
    <span>{message}</span>
  </div>
);

/* ─────────────────────────── Agent Panel ─────────────────────────── */

const AgentPanel: React.FC<{
  t: UiStrings;
  messages: ChatMessage[];
  logs: ActivityLog[];
  status: Status;
  stage: string;
  viewedMessageId: string | null;
  onSelectMessage: (id: string) => void;
  onSendFollowUp: (text: string) => void;
  report?: AnalysisReport | null;
  datasetName?: string;
}> = ({ t, messages, logs, status, stage, viewedMessageId, onSelectMessage, onSendFollowUp, report, datasetName }) => {
  const [inputText, setInputText] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'activity'>('chat');
  const activityScrollRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  useEffect(() => {
    if (status === 'running') {
      setActiveTab('activity');
    }
  }, [status]);

  useEffect(() => {
    const container = activityScrollRef.current;
    if (activeTab === 'activity' && container && shouldAutoScrollRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [logs, activeTab]);

  const handleActivityScroll = () => {
    if (activeTab !== 'activity') return;
    const container = activityScrollRef.current;
    if (!container) return;
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom < 80;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || status === 'running') return;
    onSendFollowUp(inputText.trim());
    setInputText('');
  };

  const suggestions = useMemo(() => {
    const name = (datasetName || report?.dataset_name || '').toLowerCase();
    const firstTable = report?.tables?.[0];
    const columns = firstTable?.columns || [];
    const columnsLower = columns.map((c) => c.toLowerCase());

    if (
      name.includes('cycling') ||
      name.includes('cycle') ||
      name.includes('ride') ||
      name.includes('ftp') ||
      name.includes('fitness') ||
      name.includes('heart') ||
      name.includes('power') ||
      columnsLower.includes('ftp') ||
      columnsLower.includes('power')
    ) {
      return t.sugCycling;
    }

    if (
      name.includes('sales') ||
      name.includes('revenue') ||
      name.includes('order') ||
      name.includes('customer') ||
      name.includes('store') ||
      columnsLower.includes('sales') ||
      columnsLower.includes('revenue') ||
      columnsLower.includes('price')
    ) {
      return t.sugSales;
    }

    if (
      name.includes('user') ||
      name.includes('traffic') ||
      name.includes('event') ||
      name.includes('click') ||
      name.includes('session') ||
      name.includes('log') ||
      columnsLower.includes('session_id') ||
      columnsLower.includes('event_type')
    ) {
      return t.sugTraffic;
    }

    if (
      name.includes('stock') ||
      name.includes('price') ||
      name.includes('crypto') ||
      name.includes('finance') ||
      name.includes('budget') ||
      name.includes('portfolio') ||
      columnsLower.includes('close') ||
      columnsLower.includes('amount')
    ) {
      return t.sugFinance;
    }

    return t.sugGeneric;
  }, [report, datasetName, t]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] flex flex-col h-[75vh] relative overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#1e2d4a] px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-50/70 dark:bg-[#101a30]">
        <span>{t.agentPanelTitle}</span>
        {status === 'running' && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#7c90b0] font-normal">
            {stage || t.workingLabel}
          </span>
        )}
      </div>

      {/* Segmented Tab Controls */}
      <div className="flex border-b border-slate-200 dark:border-[#1e2d4a] bg-slate-50/50 dark:bg-[#0a101f] p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'chat'
              ? 'bg-white dark:bg-[#15223d] text-slate-900 dark:text-slate-50 border border-slate-200/70 dark:border-[#243659]'
              : 'text-slate-500 dark:text-[#7c90b0] hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>{t.tabChat}</span>
          {messages.length > 0 && (
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-blue-300">
              ({messages.filter((m) => m.role === 'assistant').length})
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'activity'
              ? 'bg-white dark:bg-[#15223d] text-slate-900 dark:text-slate-50 border border-slate-200/70 dark:border-[#243659]'
              : 'text-slate-500 dark:text-[#7c90b0] hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span>{t.tabActivity}</span>
          {status === 'running' && <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />}
        </button>
      </div>

      {/* Tab Content */}
      <div
        ref={activityScrollRef}
        onScroll={handleActivityScroll}
        className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col no-scrollbar"
      >
        {activeTab === 'chat' ? (
          messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400 dark:text-[#7c90b0]">
              <p className="text-sm font-medium">{t.chatEmptyTitle}</p>
              <p className="text-xs max-w-xs mt-1">{t.chatEmptyDesc}</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isActive = viewedMessageId === msg.id;

              if (isUser) {
                return (
                  <div
                    key={msg.id}
                    className="self-end max-w-[85%] bg-slate-100 dark:bg-[#14203b] border border-slate-200 dark:border-[#243659] rounded-2xl rounded-tr-none px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
                  >
                    <p className="leading-relaxed font-medium break-words">{msg.text}</p>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  onClick={() => msg.report && onSelectMessage(msg.id)}
                  className={`self-start max-w-[95%] w-full rounded-2xl rounded-tl-none p-4 border transition text-sm flex flex-col space-y-2.5 ${
                    msg.report ? 'cursor-pointer' : ''
                  } ${
                    isActive
                      ? 'border-blue-300 dark:border-blue-500/50 bg-blue-50/30 dark:bg-[#101c38]'
                      : 'border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0b1222] hover:border-slate-300 dark:hover:border-[#2a3f66]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-[#7c90b0]">
                      {t.aiAnalystBadge}
                    </span>
                    {msg.report && (
                      <span
                        className={`text-[11px] font-semibold ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-[#7c90b0]'
                        }`}
                      >
                        {isActive ? t.showingOnDashboard : t.clickToView}
                      </span>
                    )}
                  </div>

                  {msg.text ? (
                    <div className="space-y-3">
                      <FormattedMarkdown content={msg.text} />
                      {msg.report && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectMessage(msg.id);
                          }}
                          className={`p-3 rounded-xl border transition-all space-y-2 text-xs text-left ${
                            isActive
                              ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/30'
                              : 'border-slate-200 dark:border-[#1e2d4a] bg-slate-50 dark:bg-[#121e36] hover:border-slate-300 dark:hover:border-[#2a3f66]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`p-1.5 rounded-lg ${
                                isActive
                                  ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200/70 dark:bg-[#1a2947] text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{t.proposedDashboardUpdate}</p>
                              <p className="text-[11px] text-slate-500 dark:text-[#7c90b0] truncate">
                                {isActive ? t.activeOnDashboard : t.clickToApplyInsights}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-0.5">
                            {isActive ? (
                              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <Check className="h-3 w-3" aria-hidden="true" />
                                {t.activeReadyForPdf}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectMessage(msg.id);
                                }}
                                className="text-[11px] font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 px-3 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                {t.applyToDashboard}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    msg.status === 'running' && (
                      <div className="flex items-center gap-2 py-1">
                        <div className="flex space-x-1.5 items-center">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-[#7c90b0] italic font-mono">
                          {msg.stage || t.analyzingData}
                        </span>
                      </div>
                    )
                  )}

                  {msg.logs && msg.logs.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-[#1e2d4a]" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setActiveTab('activity')}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1.5 py-1 focus:outline-none cursor-pointer"
                      >
                        {t.viewFullSteps}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )
        ) : (
          <div className="w-full space-y-3">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400 dark:text-[#7c90b0]">
                <p className="text-sm font-medium">{t.waitingActivityTitle}</p>
                <p className="text-xs max-w-xs mt-1">{t.waitingActivityDesc}</p>
              </div>
            ) : (
              <div className="space-y-3.5 pr-1">
                {logs.map((log) => (
                  <ActivityRow key={log.id} log={log} t={t} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Follow-up Suggestions */}
      {status !== 'running' && messages.length > 0 && (
        <div className="px-4 py-2 border-t border-slate-100 dark:border-[#1e2d4a] flex flex-wrap gap-1.5 bg-slate-50/50 dark:bg-[#0a101f]">
          {suggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => onSendFollowUp(sug)}
              className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#121e36] hover:bg-slate-200/80 dark:hover:bg-[#192948] border border-slate-200/70 dark:border-[#1e2d4a] px-2.5 py-1 rounded-lg transition cursor-pointer text-left"
            >
              {sug}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input Bar */}
      <form onSubmit={handleSubmit} className="border-t border-slate-200 dark:border-[#1e2d4a] p-3 bg-white dark:bg-[#0d1526]">
        <div className="relative flex items-center">
          <input
            type="text"
            disabled={status === 'running'}
            placeholder={status === 'running' ? t.followUpPlaceholderRunning : t.followUpPlaceholderIdle}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full pl-4 pr-20 py-3 text-sm rounded-xl border border-slate-200 dark:border-[#243659] focus:border-blue-500 outline-none transition bg-slate-50 dark:bg-[#121e36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#15223d] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === 'running' || !inputText.trim()}
            className="absolute right-2 top-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 transition disabled:bg-slate-200 dark:disabled:bg-[#1a2845] disabled:text-slate-400 dark:disabled:text-slate-500 cursor-pointer whitespace-nowrap"
          >
            {t.sendButton}
          </button>
        </div>
      </form>
    </div>
  );
};

const ActivityRow: React.FC<{ log: ActivityLog; t: UiStrings }> = ({ log, t }) => {
  const [open, setOpen] = useState(false);

  if (log.type === 'thinking' || log.type === 'text') {
    const isThinking = log.type === 'thinking';
    return (
      <div className="flex gap-2 text-sm">
        <span className="mt-0.5 shrink-0 text-slate-400 dark:text-[#7c90b0] font-bold">·</span>
        <div className={`flex-1 min-w-0 ${isThinking ? 'italic text-slate-500 dark:text-[#7c90b0]' : 'text-slate-700 dark:text-slate-200'}`}>
          <FormattedMarkdown content={log.content || ''} />
        </div>
      </div>
    );
  }

  if (log.type === 'tool_call') {
    const args = (log.args || {}) as Record<string, any>;
    let cmd = args.command || args.code || args.content;
    let pathVal = args.path || args.file || args.TargetFile;

    if (!cmd && args.arguments && typeof args.arguments === 'object') {
      const subArgs = args.arguments as Record<string, any>;
      cmd = subArgs.command || subArgs.code || subArgs.content;
      pathVal = pathVal || subArgs.path || subArgs.file || subArgs.TargetFile;
    }

    cmd = cmd ? String(cmd) : '';
    const displayPath = pathVal ? String(pathVal) : '';
    const hasDetails = Boolean(cmd || Object.keys(args).length > 0);

    return (
      <div className="rounded-lg border border-slate-200 dark:border-[#1e2d4a] bg-slate-50 dark:bg-[#121e36] text-sm">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`flex w-full items-center gap-2 px-3 py-2 text-left cursor-pointer ${!hasDetails ? 'pointer-events-none' : ''}`}
        >
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 break-all">
            {log.name || 'tool'} {displayPath ? <span className="text-slate-400 dark:text-[#7c90b0]">{displayPath}</span> : ''}
          </span>
          {hasDetails && <span className="ml-auto text-xs text-slate-400 dark:text-[#7c90b0] font-bold transition">{open ? '▲' : '▼'}</span>}
        </button>
        {open && hasDetails && (
          <pre className="overflow-x-auto max-h-60 border-t border-slate-200 dark:border-[#1e2d4a] px-3 py-2 font-mono text-[10px] leading-relaxed text-slate-700 dark:text-slate-300">
            {cmd || JSON.stringify(args, null, 2)}
          </pre>
        )}
      </div>
    );
  }

  if (log.type === 'tool_result') {
    return (
      <div className="rounded-lg border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0b1222] text-sm">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-3 py-2 text-left cursor-pointer">
          <span className="text-xs text-slate-500 dark:text-[#7c90b0] font-medium">
            {t.outputLabel}
            {log.name ? ` · ${log.name}` : ''}
          </span>
          <span className="ml-auto text-xs text-slate-400 dark:text-[#7c90b0] font-bold transition">{open ? '▲' : '▼'}</span>
        </button>
        {open && (
          <pre className="max-h-60 overflow-auto border-t border-slate-200 dark:border-[#1e2d4a] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
            {log.result}
          </pre>
        )}
      </div>
    );
  }

  if (log.type === 'error') {
    return (
      <div className="flex gap-2 text-sm text-red-600 dark:text-red-400 font-medium">
        <span>
          {t.errorPrefix}: {log.content}
        </span>
      </div>
    );
  }

  return (
    <div className="flex gap-2 text-sm text-slate-500 dark:text-[#7c90b0]">
      <span className="mt-0.5 shrink-0">·</span>
      <div className="flex-1 min-w-0">
        <FormattedMarkdown content={log.content || ''} />
      </div>
    </div>
  );
};

/* ─────────────────────────── Dashboard & Report view ─────────────────────────── */

type DashboardTab = 'overview' | 'charts' | 'tables' | 'recommendations' | 'print';

const ReportView: React.FC<{
  t: UiStrings;
  report: AnalysisReport;
  onReportError?: (msg: string) => void;
}> = ({ t, report, onReportError }) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [zoomedChart, setZoomedChart] = useState<ReportChart | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const validCharts = useMemo(() => {
    return report.charts?.filter((c) => c.image) || [];
  }, [report.charts]);

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(report.dataset_name || 'report').replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportDashboardToPDF = async () => {
    setIsExportingPdf(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      const contentWidth = pageWidth - margin * 2;
      let y = 15;

      const checkPageBreak = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - 20) {
          pdf.addPage();
          y = 20;
          return true;
        }
        return false;
      };

      pdf.setFillColor(37, 99, 235);
      pdf.rect(0, 0, pageWidth, 4, 'F');

      y = 15;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(37, 99, 235);
      pdf.text(`${(report.dataset_name || 'DATASET').toUpperCase()} · ${t.pdfExecutiveReport}`, margin, y);

      y += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.setTextColor(15, 23, 42);
      const titleLines = pdf.splitTextToSize(report.title || 'Analysis Report', contentWidth);
      pdf.text(titleLines, margin, y);
      y += titleLines.length * 8 + 1;

      if (report.question) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10.5);
        pdf.setTextColor(71, 85, 105);
        const qLines = pdf.splitTextToSize(`${t.pdfInquiry} ${report.question}`, contentWidth);
        pdf.text(qLines, margin, y);
        y += qLines.length * 6 + 4;
      }

      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.5);
      pdf.line(margin, y, margin + contentWidth, y);
      y += 8;

      if (report.executive_summary) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(t.pdfExecTakeaway, margin, y);
        y += 6;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(51, 65, 85);
        const execLines = pdf.splitTextToSize(report.executive_summary, contentWidth - 10);
        const boxHeight = execLines.length * 5 + 8;

        checkPageBreak(boxHeight + 5);

        pdf.setFillColor(241, 245, 249);
        pdf.setDrawColor(203, 213, 225);
        pdf.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

        pdf.text(execLines, margin + 5, y + 7);
        y += boxHeight + 10;
      }

      if (report.insights && report.insights.length > 0) {
        checkPageBreak(35);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(t.pdfKpi, margin, y);
        y += 7;

        const kpis = report.insights.slice(0, 4);
        const colWidth = (contentWidth - 6) / 2;

        for (let i = 0; i < kpis.length; i += 2) {
          const rowKpis = kpis.slice(i, i + 2);
          const maxRowHeight = 26;

          checkPageBreak(maxRowHeight + 4);

          rowKpis.forEach((kpi, colIdx) => {
            const x = margin + colIdx * (colWidth + 6);
            pdf.setFillColor(255, 255, 255);
            pdf.setDrawColor(226, 232, 240);
            pdf.roundedRect(x, y, colWidth, maxRowHeight, 2, 2, 'FD');

            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(8);
            pdf.setTextColor(100, 116, 139);
            pdf.text((kpi.metric || kpi.title || '').toUpperCase().slice(0, 32), x + 4, y + 6);

            if (kpi.value) {
              pdf.setFont('helvetica', 'bold');
              pdf.setFontSize(11);
              pdf.setTextColor(37, 99, 235);
              pdf.text(String(kpi.value).slice(0, 25), x + 4, y + 13);
            }

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8.5);
            pdf.setTextColor(51, 65, 85);
            const detailLines = pdf.splitTextToSize(kpi.detail || kpi.title || '', colWidth - 8);
            pdf.text(detailLines.slice(0, 2), x + 4, y + (kpi.value ? 19 : 13));
          });

          y += maxRowHeight + 6;
        }
        y += 4;
      }

      if (validCharts.length > 0) {
        checkPageBreak(30);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(t.pdfVisualAnalytics, margin, y);
        y += 8;

        for (const chart of validCharts) {
          checkPageBreak(40);

          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(11);
          pdf.setTextColor(15, 23, 42);
          pdf.text(chart.title || 'Chart', margin, y);
          y += 5;

          if (chart.caption) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9);
            pdf.setTextColor(100, 116, 139);
            const capLines = pdf.splitTextToSize(chart.caption, contentWidth);
            pdf.text(capLines, margin, y);
            y += capLines.length * 4.5 + 3;
          }

          try {
            let imageSourceUrl = chart.image || '';
            if (imageSourceUrl.startsWith('/') || imageSourceUrl.startsWith('http')) {
              try {
                const res = await fetch(imageSourceUrl);
                if (res.ok) {
                  const blob = await res.blob();
                  imageSourceUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                  });
                }
              } catch (fetchErr) {
                console.warn('Failed to fetch chart image as blob for PDF export:', fetchErr);
              }
            }

            const imgProps = await new Promise<{ dataUrl: string; width: number; height: number }>((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                try {
                  const canvas = document.createElement('canvas');
                  canvas.width = img.naturalWidth || 600;
                  canvas.height = img.naturalHeight || 400;
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                  }
                  resolve({
                    dataUrl: canvas.toDataURL('image/png'),
                    width: canvas.width,
                    height: canvas.height,
                  });
                } catch {
                  resolve({
                    dataUrl: imageSourceUrl,
                    width: img.naturalWidth || 600,
                    height: img.naturalHeight || 400,
                  });
                }
              };
              img.onerror = () => {
                resolve({
                  dataUrl: imageSourceUrl,
                  width: 600,
                  height: 400,
                });
              };
              img.src = imageSourceUrl;
            });

            const maxImgW = contentWidth;
            const maxImgH = 100;
            let imgW = maxImgW;
            let imgH = (imgProps.height * imgW) / imgProps.width;

            if (imgH > maxImgH) {
              imgH = maxImgH;
              imgW = (imgProps.width * imgH) / imgProps.height;
            }

            checkPageBreak(imgH + 10);

            const imgX = margin + (contentWidth - imgW) / 2;
            pdf.setDrawColor(241, 245, 249);
            pdf.rect(imgX - 1, y - 1, imgW + 2, imgH + 2);
            pdf.addImage(imgProps.dataUrl, 'PNG', imgX, y, imgW, imgH);
            y += imgH + 10;
          } catch (err) {
            console.warn('Could not render chart in PDF', err);
          }
        }
      }

      if (report.tables && report.tables.length > 0) {
        checkPageBreak(25);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(t.pdfSupportingTables, margin, y);
        y += 6;

        for (const table of report.tables) {
          checkPageBreak(20);

          autoTable(pdf, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [table.columns],
            body: table.rows.slice(0, 40).map((row) => row.map((cell) => (cell === null ? '—' : String(cell)))),
            headStyles: {
              fillColor: [37, 99, 235],
              textColor: 255,
              fontStyle: 'bold',
              fontSize: 8.5,
            },
            bodyStyles: {
              textColor: [51, 65, 85],
              fontSize: 8,
            },
            alternateRowStyles: {
              fillColor: [248, 250, 252],
            },
          });

          y = (pdf as any).lastAutoTable?.finalY ? (pdf as any).lastAutoTable.finalY + 10 : y + 30;
        }
      }

      if (report.recommendations && report.recommendations.length > 0) {
        checkPageBreak(30);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(t.pdfRecommendations, margin, y);
        y += 7;

        report.recommendations.forEach((rec, idx) => {
          const recLines = pdf.splitTextToSize(`${idx + 1}.  ${rec}`, contentWidth - 6);
          const itemH = recLines.length * 5 + 3;
          checkPageBreak(itemH);

          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9.5);
          pdf.setTextColor(51, 65, 85);
          pdf.text(recLines, margin + 2, y);
          y += itemH;
        });
        y += 6;
      }

      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.setDrawColor(241, 245, 249);
        pdf.line(margin, pageHeight - 12, margin + contentWidth, pageHeight - 12);

        pdf.text(`${t.footerAgent} · ${report.generated_at || new Date().toLocaleDateString()}`, margin, pageHeight - 7);
        pdf.text(
          t.pdfPageOf.replace('{page}', String(i)).replace('{total}', String(totalPages)),
          margin + contentWidth - 24,
          pageHeight - 7
        );
      }

      const cleanName = (report.dataset_name || 'AI_Analysis').replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`${cleanName}_Executive_Dashboard.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      onReportError?.(t.pdfFailed);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const kpiInsights = useMemo(() => {
    return report.insights?.slice(0, 4) || [];
  }, [report.insights]);

  return (
    <div className="space-y-6">
      {/* Dashboard Top Navigation & Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 gradient-io" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#7c90b0]">
              <span className="font-semibold text-blue-600 dark:text-blue-400">{report.dataset_name}</span>
              {report.generated_at && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{report.generated_at}</span>
                </>
              )}
            </div>
            <h2
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              {report.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
              <span className="font-semibold text-slate-800 dark:text-slate-100">{t.inquiryPrefix}: </span>
              {report.question}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center">
            <button
              type="button"
              onClick={exportDashboardToPDF}
              disabled={isExportingPdf}
              className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isExportingPdf ? t.renderingPdf : t.downloadPdf}
            </button>
            <button
              type="button"
              onClick={downloadJson}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#243659] bg-slate-50 dark:bg-[#121e36] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-100 dark:hover:bg-[#192948] cursor-pointer whitespace-nowrap"
            >
              {t.jsonButton}
            </button>
          </div>
        </div>

        {/* Dashboard Tabs Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1e2d4a] flex flex-wrap gap-1.5 overflow-x-auto no-scrollbar">
          <TabBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label={t.tabOverview} />
          <TabBtn
            active={activeTab === 'charts'}
            onClick={() => setActiveTab('charts')}
            label={t.tabCharts}
            badge={validCharts.length}
          />
          <TabBtn
            active={activeTab === 'tables'}
            onClick={() => setActiveTab('tables')}
            label={t.tabTables}
            badge={report.tables?.length || 0}
          />
          <TabBtn
            active={activeTab === 'recommendations'}
            onClick={() => setActiveTab('recommendations')}
            label={t.tabRecommendations}
          />
          <TabBtn active={activeTab === 'print'} onClick={() => setActiveTab('print')} label={t.tabPrint} />
        </div>
      </section>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {kpiInsights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {kpiInsights.map((kpi, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5 flex flex-col justify-between hover:border-blue-500/40 transition min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-[#7c90b0] truncate" title={kpi.metric || kpi.title}>
                      {kpi.metric || kpi.title}
                    </span>
                  </div>
                  <div className="mt-2 text-xl sm:text-2xl xl:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight leading-tight break-words py-1 tabular-nums">
                    {kpi.value || t.keyTrendFallback}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">{kpi.detail}</p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-blue-200/80 dark:border-[#1e3158] bg-gradient-to-br from-blue-50/70 via-white to-slate-50 dark:from-[#0f1a36] dark:via-[#0d1526] dark:to-[#0b1120] p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50 mb-2">
              {t.executiveTakeaway}
            </div>
            <FormattedMarkdown content={report.executive_summary} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <SectionTitle title={t.featuredVisualizations} />
                {validCharts.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('charts')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    {t.viewAllCharts.replace('{count}', String(validCharts.length))}
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {validCharts.slice(0, 2).map((c, i) => (
                  <ChartCard key={i} chart={c} zoomLabel={t.zoomButton} unavailableLabel={t.chartUnavailable} onZoom={() => setZoomedChart(c)} />
                ))}
                {validCharts.length === 0 && (
                  <p className="col-span-2 p-8 text-center text-sm text-slate-400 dark:text-[#7c90b0] bg-white dark:bg-[#0d1526] rounded-xl border border-slate-200 dark:border-[#1e2d4a]">
                    {t.noChartsQuery}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <SectionTitle title={t.priorityActions} />
              <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5 space-y-3.5">
                {report.recommendations && report.recommendations.length > 0 ? (
                  report.recommendations.slice(0, 4).map((rec, rIdx) => (
                    <div key={rIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums shrink-0 mt-0.5">
                        0{rIdx + 1}.
                      </span>
                      <span className="leading-snug">{rec}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 dark:text-[#7c90b0] italic">{t.noRecommendations}</p>
                )}
                {report.recommendations && report.recommendations.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('recommendations')}
                    className="pt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold block cursor-pointer"
                  >
                    {t.moreRecommendations.replace('{count}', String(report.recommendations.length - 4))}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Visualizations */}
      {activeTab === 'charts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <SectionTitle title={t.allVisualizations.replace('{count}', String(validCharts.length))} />
            <span className="text-xs text-slate-500 dark:text-[#7c90b0]">{t.zoomHint}</span>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {validCharts.map((c, i) => (
              <ChartCard key={i} chart={c} zoomLabel={t.zoomButton} unavailableLabel={t.chartUnavailable} onZoom={() => setZoomedChart(c)} />
            ))}
            {validCharts.length === 0 && (
              <p className="col-span-2 p-12 text-center text-sm text-slate-400 dark:text-[#7c90b0] bg-white dark:bg-[#0d1526] rounded-xl border border-slate-200 dark:border-[#1e2d4a]">
                {t.noChartsAnalysis}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Tables */}
      {activeTab === 'tables' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0d1526] p-4 rounded-xl border border-slate-200 dark:border-[#1e2d4a]">
            <SectionTitle title={t.supportingDataTables.replace('{count}', String(report.tables?.length || 0))} />
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder={t.searchRowsPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-4 py-2 text-xs rounded-lg border border-slate-300 dark:border-[#243659] bg-white dark:bg-[#121e36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-6">
            {report.tables?.map((tbl, i) => (
              <DataTable key={i} table={tbl} searchQuery={searchQuery} t={t} />
            ))}
            {(!report.tables || report.tables.length === 0) && (
              <p className="p-12 text-center text-sm text-slate-400 dark:text-[#7c90b0] bg-white dark:bg-[#0d1526] rounded-xl border border-slate-200 dark:border-[#1e2d4a]">
                {t.noTablesReturned}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Recommendations & Insights */}
      {activeTab === 'recommendations' && (
        <div className="space-y-8">
          {report.recommendations && report.recommendations.length > 0 && (
            <section className="rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-6">
              <SectionTitle title={t.strategicRoadmap} />
              <div className="grid gap-3 mt-4 sm:grid-cols-2">
                {report.recommendations.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#121e36] border border-slate-200/80 dark:border-[#1e2d4a]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold tabular-nums">
                      {i + 1}
                    </span>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug pt-0.5">{r}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {report.insights?.length > 0 && (
            <section>
              <SectionTitle title={t.comprehensiveInsights} />
              <div className="grid gap-4 sm:grid-cols-2 mt-3">
                {report.insights.map((ins, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] p-5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-50 text-base">{ins.title}</h3>
                      {ins.value && (
                        <span className="shrink-0 text-sm font-bold text-blue-600 dark:text-blue-400 font-mono tabular-nums">
                          {ins.value}
                        </span>
                      )}
                    </div>
                    {ins.metric && (
                      <p className="mt-1 text-xs font-mono tracking-wider text-slate-400 dark:text-[#7c90b0]">{ins.metric}</p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{ins.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab 5: Print Preview (intentionally high-contrast paper sheet) */}
      <div
        id="dashboard-printable-report"
        className={
          activeTab === 'print'
            ? 'space-y-8 bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 text-slate-900 max-w-4xl mx-auto'
            : 'fixed left-[-9999px] top-0 w-[1000px] bg-white p-12 text-slate-900 pointer-events-none z-[-999] space-y-8'
        }
      >
        <div className="border-b border-slate-200 pb-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-blue-600">
              {report.dataset_name} · {t.executiveIntelligenceDashboard}
            </span>
            <span className="text-slate-400 font-mono tabular-nums">
              {report.generated_at || new Date().toLocaleString()}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{report.title}</h1>
          <p className="mt-2 text-sm text-slate-600">
            <span className="font-semibold text-slate-800">{t.pdfInquiry} </span>
            {report.question}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-6 border border-slate-200">
          <h2 className="text-base font-bold text-slate-900 mb-2">{t.executiveSummary}</h2>
          <p className="text-sm leading-relaxed text-slate-800">{report.executive_summary}</p>
        </div>

        {report.insights?.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4">{t.keyPerformanceIndicators}</h2>
            <div className="grid grid-cols-2 gap-4">
              {report.insights.map((ins, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white break-inside-avoid">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-semibold text-slate-500">{ins.metric || ins.title}</span>
                    {ins.value && <span className="text-xs font-bold text-blue-600 font-mono tabular-nums">{ins.value}</span>}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">{ins.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ins.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {validCharts.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4">{t.visualizationsAnalytics}</h2>
            <div className="grid grid-cols-1 gap-8">
              {validCharts.map((c, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl p-6 bg-white break-inside-avoid">
                  <h3 className="text-base font-bold text-slate-800 mb-1">{c.title}</h3>
                  {c.caption && <p className="text-xs text-slate-500 mb-4">{c.caption}</p>}
                  <ChartImage
                    src={c.image || ''}
                    alt={c.title}
                    unavailableLabel={t.chartUnavailable}
                    className="w-full max-h-[480px] object-contain mx-auto"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {report.tables?.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4">{t.pdfSupportingTables}</h2>
            <div className="space-y-6">
              {report.tables.map((tbl, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden break-inside-avoid">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800">{tbl.title}</h3>
                    {tbl.caption && <p className="text-xs text-slate-500">{tbl.caption}</p>}
                  </div>
                  <table className="w-full text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-left">
                        {tbl.columns.map((col, cIdx) => (
                          <th key={cIdx} className="px-3 py-2 font-semibold text-slate-700">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.slice(0, 20).map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-slate-100 last:border-0">
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx} className="px-3 py-1.5 text-slate-700">
                              {cell === null ? '—' : String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {tbl.rows.length > 20 && (
                    <div className="px-3 py-2 bg-slate-50 text-[11px] text-slate-500 italic text-center">
                      {t.showingTopRows.replace('{total}', String(tbl.rows.length))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {report.recommendations && report.recommendations.length > 0 && (
          <div className="rounded-xl bg-blue-50/60 p-6 border border-blue-100 break-inside-avoid">
            <h2 className="text-base font-bold text-slate-900 mb-3">{t.strategicRoadmap}</h2>
            <ul className="space-y-2.5">
              {report.recommendations.map((rec, idx) => (
                <li key={idx} className="text-sm text-slate-800 flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums shrink-0 mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span className="leading-snug">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t border-slate-200 pt-4 flex justify-between text-[11px] text-slate-400 font-mono">
          <span>{t.footerAgent}</span>
          <span>
            {report.methodology ? `${t.methodologyPrefix} ${report.methodology}` : t.confidentialDashboard}
          </span>
        </div>
      </div>

      {/* Lightbox Zoom Modal */}
      <AnimatePresence>
        {zoomedChart && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedChart(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-[#1e2d4a] rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-[#1e2d4a] bg-slate-50 dark:bg-[#101a30]">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-50 text-lg">{zoomedChart.title}</h3>
                  {zoomedChart.caption && <p className="text-xs text-slate-500 dark:text-[#7c90b0] mt-0.5">{zoomedChart.caption}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setZoomedChart(null)}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1a2845] transition cursor-pointer whitespace-nowrap"
                >
                  {t.closeButton}
                </button>
              </div>
              <div className="p-6 overflow-auto flex-1 flex items-center justify-center bg-white dark:bg-[#0b1222]">
                <ChartImage
                  src={zoomedChart.image || ''}
                  alt={zoomedChart.title}
                  unavailableLabel={t.chartUnavailable}
                  className="max-h-[75vh] w-auto object-contain mx-auto bg-white rounded-lg"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TabBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  badge?: number;
}> = ({ active, onClick, label, badge }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
      active
        ? 'bg-slate-900 dark:bg-blue-600 text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#121e36] hover:text-slate-900 dark:hover:text-white'
    }`}
  >
    <span>{label}</span>
    {typeof badge === 'number' && (
      <span
        className={`ml-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono tabular-nums ${
          active
            ? 'bg-white/20 text-white'
            : 'bg-slate-200 dark:bg-[#1a2845] text-slate-700 dark:text-slate-300'
        }`}
      >
        {badge}
      </span>
    )}
  </button>
);

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">{title}</div>
);

const ChartImage: React.FC<{ src: string; alt: string; unavailableLabel: string; className?: string }> = ({
  src,
  alt,
  unavailableLabel,
  className = '',
}) => {
  const [error, setError] = useState(false);
  if (error || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#121e36] rounded-xl border border-dashed border-slate-300 dark:border-[#243659] text-slate-400 dark:text-[#7c90b0] text-xs text-center min-h-[140px] w-full ${className}`}
      >
        <span>{unavailableLabel}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} referrerPolicy="no-referrer" className={className} onError={() => setError(true)} />;
};

const ChartCard: React.FC<{
  chart: ReportChart;
  zoomLabel: string;
  unavailableLabel: string;
  onZoom?: () => void;
}> = ({ chart, zoomLabel, unavailableLabel, onZoom }) => (
  <figure className="overflow-hidden rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526] flex flex-col group transition hover:border-slate-300 dark:hover:border-blue-500/40">
    <div className="relative bg-white p-3 flex-1 flex items-center justify-center min-h-[220px]">
      <ChartImage
        src={chart.image || ''}
        alt={chart.title}
        unavailableLabel={unavailableLabel}
        className="w-full h-auto max-h-72 object-contain mx-auto"
      />
      {onZoom && (
        <button
          type="button"
          onClick={onZoom}
          className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition bg-slate-900/80 hover:bg-slate-900 text-white px-2.5 py-1.5 rounded-xl text-xs flex items-center cursor-pointer whitespace-nowrap"
          title={zoomLabel}
        >
          {zoomLabel}
        </button>
      )}
    </div>
    <figcaption className="border-t border-slate-100 dark:border-[#1e2d4a] px-4 py-3 bg-slate-50/70 dark:bg-[#101a30]">
      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{chart.title}</p>
      {chart.caption && <p className="mt-0.5 text-xs text-slate-500 dark:text-[#7c90b0] line-clamp-2">{chart.caption}</p>}
    </figcaption>
  </figure>
);

const DataTable: React.FC<{ table: ReportTable; searchQuery?: string; t: UiStrings }> = ({
  table,
  searchQuery = '',
  t,
}) => {
  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return table.rows;
    const lower = searchQuery.toLowerCase();
    return table.rows.filter((row) => row.some((cell) => cell !== null && String(cell).toLowerCase().includes(lower)));
  }, [table.rows, searchQuery]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-[#1e2d4a] bg-white dark:bg-[#0d1526]">
      <div className="border-b border-slate-100 dark:border-[#1e2d4a] px-5 py-3.5 flex items-center justify-between bg-slate-50/70 dark:bg-[#101a30]">
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{table.title}</p>
          {table.caption && <p className="mt-0.5 text-xs text-slate-500 dark:text-[#7c90b0]">{table.caption}</p>}
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#7c90b0]">
          {filteredRows.length} {filteredRows.length === 1 ? t.rowSingular : t.rowPlural}
        </span>
      </div>
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-xs sm:text-sm tabular-nums">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#121e36]">
            <tr className="border-b border-slate-200 dark:border-[#1e2d4a] text-left">
              {table.columns.map((c, i) => (
                <th key={i} className="px-4 py-2.5 font-bold text-slate-700 dark:text-slate-100 whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#1e2d4a]">
            {filteredRows.map((row, ri) => (
              <tr key={ri} className="transition hover:bg-slate-50/80 dark:hover:bg-[#14203b]">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap ${
                      typeof cell === 'number' ? 'text-right font-mono' : ''
                    }`}
                  >
                    {cell === null ? <span className="text-slate-300 dark:text-slate-600">—</span> : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={table.columns.length} className="px-4 py-8 text-center text-xs text-slate-400 dark:text-[#7c90b0]">
                  {t.noMatchingRows.replace('{query}', searchQuery)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default App;
