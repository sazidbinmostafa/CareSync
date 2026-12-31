
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Send,
  Sparkles,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  assistantService,
  type AssistantChatMessage,
  type AssistantConversationSummary,
  type AssistantStatus,
} from "@/lib/assistant-service";
import { useSession } from "@/lib/auth-client";

const QUICK_PROMPTS = [
  "I have recurring headaches and dizziness. Which specialist should I consult?",
  "What doctor should I see for a persistent skin rash?",
  "How should I prepare for my first Cardiology consultation?",
  "My child has a mild fever and cough. What department handles this?",
];

/** Renders inline **bold** segments safely without dangerouslySetInnerHTML. */
function renderInlineBold(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={i}>{part}</span>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();

        if (!line) return <div key={idx} className="h-1.5" />;

        const headingMatch = line.match(/^#{1,4}\s+(.*)$/);

        if (headingMatch) {
          return (
            <p key={idx} className="pt-1 text-sm font-semibold text-ink">
              {renderInlineBold(headingMatch[1])}
            </p>
          );
        }

        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);

        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
              <p className="flex-1 leading-7">
                {renderInlineBold(bulletMatch[1])}
              </p>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-7">
            {renderInlineBold(line)}
          </p>
        );
      })}
    </div>
  );
}

export function AssistantChat() {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const [status, setStatus] = useState<AssistantStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [conversations, setConversations] = useState<
    AssistantConversationSummary[]
  >([]);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<AssistantChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const wasAuthenticated = useRef(isAuthenticated);

  const loadConversations = useCallback(async () => {
    if (!isAuthenticated) {
      setConversations([]);
      return;
    }

    try {
      const list = await assistantService.listConversations();
      setConversations(list);
    } catch {
      // Best-effort history loading.
    }
  }, [isAuthenticated]);

  // Load assistant status.
  useEffect(() => {
    let active = true;

    assistantService
      .getStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch(() => {
        if (active) {
          setStatus({
            configured: false,
            provider: "groq",
            model: "openai/gpt-oss-120b",
            message: "Unable to reach the AI assistant service right now.",
          });
        }
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load authenticated user's conversation history.
  useEffect(() => {
  if (!isAuthenticated) return;

  let active = true;

  assistantService
    .listConversations()
    .then((list) => {
      if (active) setConversations(list);
    })
    .catch(() => {
      // Best-effort history loading.
    });

  return () => {
    active = false;
  };
}, [isAuthenticated]);

  // Start a fresh conversation when authentication changes.
  // Guest conversations cannot be transferred into authenticated history.
  useEffect(() => {
    if (wasAuthenticated.current === isAuthenticated) return;

    wasAuthenticated.current = isAuthenticated;

    setSessionId(undefined);
    setMessages([]);
    setError(null);
  }, [isAuthenticated]);

  // Keep the latest message visible.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, sending]);

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();

    if (!text || sending || !status?.configured) return;

    setError(null);

    if (!rawText) setInput("");

    const optimistic: AssistantChatMessage = {
      role: "user",
      text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimistic]);
    setSending(true);

    try {
      const res = await assistantService.chat({
        message: text,
        sessionId,
      });

      setSessionId(res.sessionId);

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: res.reply,
          createdAt: new Date().toISOString(),
          recommendedDepartments: res.recommendedDepartments,
          recommendedDoctors: res.recommendedDoctors ?? [],
        },
      ]);

      if (isAuthenticated) {
        void loadConversations();
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to get a response from the AI assistant.";

      setError(message);
      toast.error(message);

      setMessages((prev) => prev.slice(0, -1));

      if (!rawText) setInput(text);
    } finally {
      setSending(false);
    }
  };

  const openConversation = async (targetSessionId: string) => {
    try {
      const detail = await assistantService.getConversation(targetSessionId);

      setSessionId(detail.sessionId);
      setMessages(detail.messages);
      setError(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load conversation.",
      );
    }
  };

  const deleteConversation = async (targetSessionId: string) => {
    try {
      await assistantService.deleteConversation(targetSessionId);

      setConversations((prev) =>
        prev.filter((c) => c.sessionId !== targetSessionId),
      );

      if (sessionId === targetSessionId) {
        setSessionId(undefined);
        setMessages([]);
      }

      toast.success("Conversation deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete conversation.",
      );
    }
  };

  const startNewChat = () => {
    setSessionId(undefined);
    setMessages([]);
    setError(null);
    setInput("");
  };

  if (statusLoading) {
    return (
      <div className="flex items-center justify-center rounded-3xl border border-line bg-card p-14 text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Checking AI assistant availability...
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <div className="space-y-4">
        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
          <CardContent className="p-4">
            <Button
              type="button"
              onClick={startNewChat}
              className="h-10 w-full rounded-xl bg-brand text-white hover:bg-brand-hover"
            >
              <MessageSquarePlus className="mr-2 size-4" />
              New Conversation
            </Button>

            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
              <span>Status</span>

              <Badge
                variant="outline"
                className={
                  status?.configured
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                }
              >
                {status?.configured ? "Ready" : "Not configured"}
              </Badge>
            </div>

            {isAuthenticated ? (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recent Chats
                </p>

                {conversations.length === 0 ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Your saved chats will appear here.
                  </p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {conversations.map((conv) => (
                      <div
                        key={conv.sessionId}
                        className={`group flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs transition ${
                          conv.sessionId === sessionId
                            ? "border-line-brand bg-brand-soft text-brand"
                            : "border-transparent hover:bg-surface"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            void openConversation(conv.sessionId)
                          }
                          className="min-w-0 flex-1 truncate text-left font-medium"
                        >
                          {conv.title}
                        </button>

                        <button
                          type="button"
                          aria-label="Delete conversation"
                          onClick={() =>
                            void deleteConversation(conv.sessionId)
                          }
                          className="rounded p-1 text-muted-foreground opacity-60 hover:bg-rose-500/10 hover:text-rose-600 hover:opacity-100"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-surface p-3 text-xs leading-5 text-muted-foreground">
                <Link
                  href="/login"
                  className="font-semibold text-brand hover:underline"
                >
                  Sign in
                </Link>{" "}
                to save your assistant conversation history across sessions.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-amber-500/25 bg-amber-500/5 py-0">
          <CardContent className="p-4 text-xs leading-6 text-amber-900 dark:text-amber-200">
            <p className="flex items-center gap-1.5 font-semibold">
              <AlertTriangle className="size-3.5 shrink-0" />
              Safety reminder
            </p>

            <p className="mt-1.5">
              This assistant provides general guidance only and cannot
              diagnose conditions. For emergencies, call{" "}
              <strong>999</strong> immediately.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chat panel */}
      <Card className="flex min-h-135 flex-col overflow-hidden rounded-3xl border-line bg-card py-0 shadow-sm">
        <div className="flex items-center justify-between border-b border-line bg-surface/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Bot className="size-5" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-ink">
                CareSync AI Health Assistant
              </h2>

              <p className="text-xs text-muted-foreground">
                Powered by{" "}
                {status?.provider === "groq"
                  ? "Groq"
                  : status?.provider || "AI"}{" "}
                ({status?.model || "AI model"})
              </p>
            </div>
          </div>

          <Link
            href="/doctors"
            className="hidden items-center gap-1.5 rounded-xl border border-line-brand px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft sm:inline-flex"
          >
            <Stethoscope className="size-3.5" />
            Browse Specialists
          </Link>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {!status?.configured ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm leading-7 text-amber-900 dark:text-amber-200">
              <p className="font-semibold">
                AI Health Assistant is currently unavailable
              </p>

              <p className="mt-1">{status?.message}</p>
            </div>
          ) : null}

          {messages.length === 0 ? (
            <div className="py-6">
              <div className="mx-auto max-w-xl text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Sparkles className="size-6" />
                </div>

                <h3 className="mt-4 text-xl font-bold text-ink">
                  How can I help guide your care?
                </h3>

                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Describe your symptoms or questions to discover which
                  CareSync department or specialist may be right for you.
                </p>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={!status?.configured || sending}
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-2xl border border-line bg-surface/60 p-4 text-left text-xs leading-6 text-ink transition hover:border-line-brand hover:bg-brand-soft/40 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "user";

              return (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`flex gap-3 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser ? (
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Bot className="size-4" />
                    </div>
                  ) : null}

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                      isUser
                        ? "bg-brand text-white"
                        : "border border-line bg-surface text-foreground"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <FormattedReply text={msg.text} />
                    )}

                    {!isUser &&
                    msg.recommendedDepartments &&
                    msg.recommendedDepartments.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-line/70 pt-3">
                        <span className="w-full text-[11px] font-semibold text-muted-foreground">
                          Suggested departments:
                        </span>

                        {msg.recommendedDepartments.map((dept) => (
                          <Link
                            key={dept}
                            href={`/doctors?department=${encodeURIComponent(
                              dept,
                            )}`}
                            className="inline-flex items-center gap-1 rounded-full border border-line-brand bg-card px-3 py-1 text-xs font-semibold text-brand hover:bg-brand-soft"
                          >
                            <Stethoscope className="size-3" />
                            {dept}
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {!isUser &&
                    msg.recommendedDoctors &&
                    msg.recommendedDoctors.length > 0 ? (
                      <div className="mt-3 space-y-2 border-t border-line/70 pt-3">
                        <span className="block text-[11px] font-semibold text-muted-foreground">
                          Matching verified specialists:
                        </span>

                        <div className="grid gap-2 sm:grid-cols-2">
                          {msg.recommendedDoctors.map((doc) => (
                            <Link
                              key={doc.id}
                              href={`/doctors/${encodeURIComponent(doc.id)}`}
                              className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-card p-3 transition hover:border-line-brand hover:bg-brand-soft/30"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-ink group-hover:text-brand">
                                  {doc.fullName}
                                </p>

                                <p className="truncate text-[11px] text-muted-foreground">
                                  {doc.specialization} • BDT{" "}
                                  {Number(
                                    doc.consultationFee || 0,
                                  ).toLocaleString()}
                                </p>

                                {doc.city ? (
                                  <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                                    <MapPin className="size-2.5 shrink-0" />
                                    {doc.city}
                                  </p>
                                ) : null}
                              </div>

                              <ArrowRight className="size-3.5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {isUser ? (
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy/10 text-ink dark:bg-white/10">
                      <UserRound className="size-4" />
                    </div>
                  ) : null}
                </div>
              );
            })
          )}

          {sending ? (
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Bot className="size-4" />
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Thinking...
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
              {error}
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="border-t border-line bg-surface/40 p-4"
        >
          <div className="flex gap-2.5">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              disabled={!status?.configured || sending}
              placeholder="Ask about symptoms, preparing for a visit, or which specialist to see..."
              className="flex-1 resize-none rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20 disabled:opacity-60"
            />

            <Button
              type="submit"
              disabled={!status?.configured || sending || !input.trim()}
              className="h-auto rounded-xl bg-brand px-5 text-white hover:bg-brand-hover disabled:opacity-50"
            >
              {sending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}

              <span className="sr-only">Send message</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
