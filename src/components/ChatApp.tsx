import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChefHat, Plus, SendHorizontal, Trash2, Menu, MessageCircle, AlertCircle } from "lucide-react";
import { addMessage, createThread, deleteThread, ensureThread, useThreads } from "@/lib/chat-store";
import { getBotReply } from "@/lib/bot-reply.functions";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { ChatExample } from "@/components/ChatExample";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";

const SUGGESTIONS = [
  "Tengo pollo, arroz y tomate, ¿qué cocino?",
  "Una cena rápida en 20 minutos",
  "Antojo de algo dulce sin horno",
  "Ideas vegetarianas para la semana",
];

export function ChatApp({ threadId }: { threadId: string }) {
  const threads = useThreads();
  const navigate = useNavigate();
  const thread = threads.find((t) => t.id === threadId);
  const replyFn = useServerFn(getBotReply);
  const replyMutation = useMutation({ mutationFn: replyFn });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [humanOpen, setHumanOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { ensureThread(threadId); }, [threadId]);
  useEffect(() => { inputRef.current?.focus(); }, [threadId, typing]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [thread?.messages.length, typing]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || pendingRef.current) return;
    pendingRef.current = true;
    setExampleOpen(false);
    setError(null);
    setInput("");
    addMessage(threadId, "user", clean);
    setTyping(true);
    try {
      const history = [...(thread?.messages ?? []).map((m) => ({ role: m.role, content: m.text.slice(0, 4000) })), { role: "user" as const, content: clean }].slice(-12);
      const reply = await replyMutation.mutateAsync({ data: { messages: history } });
      if (reply.ok) addMessage(threadId, "assistant", `${reply.text}\n\nGenerado con ${reply.model} · OpenRouter. No verificado con búsqueda web.`);
      else setError(reply.error);
    } catch {
      setError("No pude obtener una respuesta. Tu mensaje sigue guardado; puedes intentarlo de nuevo o hablar con una persona.");
    } finally {
      pendingRef.current = false;
      setTyping(false);
    }
  }

  function newChat() {
    navigate({ to: "/chat/$threadId", params: { threadId: createThread() } });
  }

  function remove(id: string) {
    deleteThread(id);
    if (id === threadId) navigate({ to: "/" });
  }

  const messages = thread?.messages ?? [];

  return (
    <div className="flex h-dvh bg-background text-foreground">
      <aside className="hidden w-72 shrink-0 flex-col border-r bg-sidebar md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <ChefHat className="size-5" />
          </span>
          <span className="font-display text-2xl">Sazón</span>
        </div>
        <Button
          onClick={newChat}
          className="mx-4 mb-4 flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> Nueva conversación
        </Button>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {threads.map((t) => (
            <div
              key={t.id}
              className={`group flex items-center rounded-lg ${t.id === threadId ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60"}`}
            >
              <Link
                to="/chat/$threadId"
                params={{ threadId: t.id }}
                className="min-w-0 flex-1 truncate px-3 py-2 text-sm"
              >
                {t.title}
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => remove(t.id)}
                aria-label="Borrar conversación"
                className="mr-1 rounded p-1.5 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </nav>
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex flex-col">
          <SheetTitle>Conversaciones</SheetTitle>
          <SheetDescription>Tus chats guardados en este navegador.</SheetDescription>
          <Button onClick={() => { setMenuOpen(false); newChat(); }}><Plus />Nueva conversación</Button>
          <nav className="min-h-0 flex-1 overflow-y-auto">
            {threads.map((t) => <div key={t.id} className="flex items-center border-b"><Link to="/chat/$threadId" params={{ threadId: t.id }} onClick={() => setMenuOpen(false)} className="min-w-0 flex-1 truncate py-3 text-sm">{t.title}</Link><Button variant="ghost" size="icon" aria-label="Borrar conversación" onClick={() => { setMenuOpen(false); remove(t.id); }}><Trash2 /></Button></div>)}
          </nav>
        </SheetContent>
      </Sheet>
      <Dialog open={humanOpen} onOpenChange={setHumanOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
          <DialogTitle>Hablar con una persona</DialogTitle>
          <DialogDescription>El contacto humano todavía no está configurado. No se ha enviado ninguna solicitud ni hay una persona atendiendo este chat.</DialogDescription>
          <p className="text-sm leading-relaxed">Para dudas sobre alergias o salud, consulta directamente a un profesional de salud. Ante una emergencia, contacta a los servicios de emergencia de tu localidad.</p>
          <Button variant="outline" onClick={() => setHumanOpen(false)}>Volver al chat</Button>
        </DialogContent>
      </Dialog>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-4 py-3 md:hidden">
          <Button variant="ghost" size="icon" aria-label="Ver conversaciones" onClick={() => setMenuOpen(true)}><Menu /></Button>
          <span className="font-display text-xl">Sazón</span>
          <Button onClick={newChat} aria-label="Nueva conversación" className="rounded-full bg-primary p-2 text-primary-foreground">
            <Plus className="size-4" />
          </Button>
        </header>

        <div className="shrink-0 border-b bg-card px-4 py-3">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">Sazón · OpenRouter gratuito</span>
            <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" aria-pressed={exampleOpen} onClick={() => setExampleOpen(!exampleOpen)}>{exampleOpen ? "Cerrar ejemplo" : "Ver ejemplo"}</Button><Button variant="ghost" size="sm" onClick={() => setHumanOpen(true)}><MessageCircle />Hablar con una persona</Button></div>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl px-4 py-8">
            {exampleOpen && <ChatExample onHuman={() => setHumanOpen(true)} />}
            {messages.length === 0 && !typing ? (
              <div className="pt-4 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent text-accent-foreground">
                  <ChefHat className="size-8" />
                </span>
                <h1 className="mt-5 font-display text-4xl">¿Qué cocinamos hoy?</h1>
                <p className="mt-2 text-muted-foreground">Cuéntame qué tienes en la nevera o qué se te antoja.</p>
                <div className="mt-8 grid gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s) => (
                    <Button
                      key={s}
                      onClick={() => send(s)}
                      variant="outline"
                      className="h-auto whitespace-normal rounded-lg px-4 py-3 text-left text-sm hover:border-primary"
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <p className="max-w-[80%] break-words whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                        {m.text}
                      </p>
                    </div>
                  ) : (
                    <div key={m.id} className="flex gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                        <ChefHat className="size-4" />
                      </span>
                      <p className="min-w-0 break-words whitespace-pre-wrap pt-1 leading-relaxed">{m.text}</p>
                    </div>
                  ),
                )}
                {typing && (
                  <div className="flex gap-3" role="status" aria-label="Escribiendo">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                      <ChefHat className="size-4" />
                    </span>
                    <span className="text-sm text-muted-foreground">Consultando OpenRouter…</span>
                    <span className="flex items-center gap-1 pt-1">
                      {[0, 150, 300].map((d) => (
                        <span key={d} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </span>
                  </div>
                )}
                {error && <div role="alert" className="rounded-lg border border-destructive/40 p-4"><p className="flex items-start gap-2 text-sm"><AlertCircle className="size-5 shrink-0 text-destructive" />{error}</p><Button variant="link" onClick={() => setHumanOpen(true)}>Hablar con una persona</Button></div>}
                <div ref={endRef} />
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-3 pt-2"
        >
          <p className="mb-2 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Límites:</strong> la IA puede equivocarse; no ofrece garantías sobre alergias ni consejo médico. OpenRouter gratuito tiene cupos y disponibilidad variable. Al enviar, compartes el mensaje y hasta 11 mensajes anteriores con OpenRouter. El historial se guarda en este navegador.</p>
          <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-sm focus-within:border-primary">
            <textarea
              ref={inputRef}
              value={input}
              maxLength={4000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={1}
              placeholder="Escribe tus ingredientes o antojo…"
              aria-label="Mensaje"
              className="min-w-0 max-h-40 flex-1 resize-none bg-transparent px-2 py-2 outline-hidden placeholder:text-muted-foreground"
            />
            <Button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Enviar"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
            >
              <SendHorizontal className="size-4" />
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
