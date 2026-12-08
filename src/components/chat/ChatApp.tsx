import { useEffect, useRef, useState } from "react";
import { History, MessageSquarePlus, Send, Trash2, X } from "lucide-react";
import { answer, GREETING, SUGGESTIONS } from "@/lib/bank/assistant";
import { BRL_RATE } from "@/lib/bank/finance";
import { loadConversations, newId, saveConversations, type ChatMessage, type Conversation } from "@/lib/bank/history";
import { BlockView, BrlContext, RichText, Suggestions } from "./Blocks";
import { cn } from "@/lib/utils";

const rateText = BRL_RATE.toLocaleString("pt-BR", { minimumFractionDigits: 2 });

function Monogram({ className }: { className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-xl bg-primary font-display font-bold text-primary-foreground", className)}>
      D
    </span>
  );
}

export function ChatApp() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentId, setCurrentId] = useState<string>(() => newId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [brl, setBrl] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setConversations(loadConversations());
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  const persist = (id: string, msgs: ChatMessage[]) => {
    setConversations((prev) => {
      const title = msgs.find((m) => m.role === "user")?.text.slice(0, 60) ?? "Conversa";
      const next = [{ id, title, updatedAt: Date.now(), messages: msgs }, ...prev.filter((c) => c.id !== id)];
      saveConversations(next);
      return next;
    });
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    const userMsg: ChatMessage = { id: newId(), role: "user", text };
    const base = [...messages, userMsg];
    setMessages(base);
    setInput("");
    setTyping(true);
    const id = currentId;
    window.setTimeout(() => {
      let reply: ChatMessage;
      try {
        const r = answer(text);
        reply = { id: newId(), role: "assistant", text: r.text, reply: r };
      } catch {
        reply = { id: newId(), role: "assistant", text: "Tive um problema ao calcular essa resposta. Tente novamente ou reformule a pergunta.", error: true };
      }
      const next = [...base, reply];
      setMessages(next);
      setTyping(false);
      persist(id, next);
    }, 550);
  };

  const newChat = () => {
    setCurrentId(newId());
    setMessages([]);
    setHistoryOpen(false);
    inputRef.current?.focus();
  };

  const openChat = (c: Conversation) => {
    setCurrentId(c.id);
    setMessages(c.messages);
    setHistoryOpen(false);
  };

  const removeChat = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveConversations(next);
      return next;
    });
    if (id === currentId) newChat();
  };

  const historyList = (
    <div className="flex h-full flex-col">
      <button
        type="button"
        onClick={newChat}
        className="m-3 flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        <MessageSquarePlus className="size-4" /> Nova conversa
      </button>
      <p className="px-4 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Histórico</p>
      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 && <p className="px-2 text-sm text-muted-foreground">Nenhuma conversa ainda.</p>}
        {conversations.map((c) => (
          <div
            key={c.id}
            className={cn("group grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg", c.id === currentId ? "bg-accent" : "hover:bg-accent/60")}
          >
            <button type="button" onClick={() => openChat(c)} className="min-w-0 px-3 py-2 text-left text-sm">
              <span className="block truncate">{c.title}</span>
              <span className="text-[11px] text-muted-foreground">{new Date(c.updatedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
            </button>
            <button type="button" aria-label="Apagar conversa" onClick={() => removeChat(c.id)} className="mr-1 rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-destructive">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <BrlContext.Provider value={brl}>
      <div className="flex h-dvh flex-col bg-background">
        <div className="bg-banner px-3 py-1.5 text-center text-xs font-medium text-banner-foreground">
          Demonstração · Dados fictícios (Plaid Sandbox) · Referência 08/12/2026
        </div>
        <header className="flex items-center gap-3 border-b bg-card px-4 py-3">
          <button type="button" aria-label="Histórico" onClick={() => setHistoryOpen(true)} className="rounded-lg p-2 hover:bg-accent md:hidden">
            <History className="size-5" />
          </button>
          <Monogram className="size-9 text-lg" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-base font-semibold leading-tight">Banco Desafio DIO</h1>
            <p className="truncate text-xs text-muted-foreground">Nilo, seu assistente de finanças</p>
          </div>
          <button
            type="button"
            aria-pressed={brl}
            onClick={() => setBrl((v) => !v)}
            className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors", brl ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent")}
          >
            {brl ? "Ocultar R$" : "Ver também em R$"}
          </button>
        </header>
        {brl && (
          <p className="border-b bg-muted px-4 py-1.5 text-center text-[11px] text-muted-foreground">
            Conversão ilustrativa, taxa fixa R$ {rateText} – não é cotação oficial.
          </p>
        )}

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-72 shrink-0 border-r bg-sidebar md:block">{historyList}</aside>
          {historyOpen && (
            <div className="fixed inset-0 z-40 md:hidden">
              <div className="absolute inset-0 bg-foreground/30" onClick={() => setHistoryOpen(false)} />
              <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] bg-sidebar shadow-xl">
                <button type="button" aria-label="Fechar histórico" onClick={() => setHistoryOpen(false)} className="absolute right-2 top-2 rounded-md p-1.5 hover:bg-accent">
                  <X className="size-4" />
                </button>
                <div className="pt-8 h-full">{historyList}</div>
              </aside>
            </div>
          )}

          <main className="flex min-w-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
                <AssistantBubble>
                  <p>{GREETING}</p>
                  {messages.length === 0 && <div className="mt-3"><Suggestions items={SUGGESTIONS} onAsk={send} /></div>}
                </AssistantBubble>
                {messages.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">{m.text}</div>
                    </div>
                  ) : (
                    <AssistantBubble key={m.id} error={m.error}>
                      <p><RichText text={m.text} /></p>
                      {m.reply?.blocks.map((b, i) => <div key={i} className="mt-3"><BlockView block={b} onAsk={send} /></div>)}
                      {m.reply?.scope && <p className="mt-3 text-[11px] text-muted-foreground">{m.reply.scope}</p>}
                    </AssistantBubble>
                  ),
                )}
                {typing && (
                  <AssistantBubble>
                    <span className="flex items-center gap-1 py-1" aria-label="Nilo está digitando">
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
                    </span>
                  </AssistantBubble>
                )}
                <div ref={endRef} />
              </div>
            </div>

            <div className="border-t bg-card px-4 pb-2 pt-3">
              <form
                className="mx-auto flex max-w-3xl items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  rows={1}
                  aria-label="Mensagem"
                  placeholder="Pergunte sobre contas, saldos ou gastos…"
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border bg-background px-3 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                >
                  <Send className="size-4" /> <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">Projeto de estudo – desafio DIO. Não é um banco real.</p>
            </div>
          </main>
        </div>
      </div>
    </BrlContext.Provider>
  );
}

function AssistantBubble({ children, error }: { children: React.ReactNode; error?: boolean | undefined }) {
  return (
    <div className="flex gap-3">
      <Monogram className="mt-0.5 size-8 text-sm" />
      <div className={cn("min-w-0 flex-1 rounded-2xl rounded-tl-md border bg-muted/60 px-4 py-3 text-sm leading-relaxed", error && "border-destructive/40 bg-destructive/5")}>
        {children}
      </div>
    </div>
  );
}
