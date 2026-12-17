"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, ExternalLink, Loader2, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";

interface RecommendedListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  image?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedListings?: RecommendedListing[];
  isError?: boolean;
}

const STARTER_PROMPTS = [
  "I need a used iPhone under 30,000 BDT in Dhaka",
  "Show me like-new furniture or office chairs",
  "How does seller verification & Stripe checkout work?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm **Bechedaw Assistant**. Describe what you're looking for (including budget or city), or ask me anything about buying, selling, conditions, or Stripe & SSLCommerz payments!",
};

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | undefined>(undefined);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{
        reply: string;
        interactionId?: string;
        recommendedListings?: RecommendedListing[];
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          ...(interactionId ? { previousInteractionId: interactionId } : {}),
        }),
      });

      if (res.interactionId) {
        setInteractionId(res.interactionId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          recommendedListings: res.recommendedListings || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            (error as Error).message ||
            "Bechedaw Assistant is currently unavailable. Please try again shortly.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInteractionId(undefined);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[540px] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-primary px-4 py-3.5 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-heading text-sm font-bold leading-tight">
                    Bechedaw Assistant
                  </p>
                  <p className="text-[11px] text-primary-foreground/80">
                    AI Shopping Guide &bull; Real Catalog
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  className="rounded-lg p-1.5 text-primary-foreground/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Bechedaw Assistant"
                  className="rounded-lg p-1.5 text-primary-foreground/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-muted/25 p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap shadow-xs ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-xs"
                        : msg.isError
                          ? "border border-destructive/30 bg-destructive/10 text-destructive rounded-bl-xs"
                          : "border border-border/80 bg-card text-foreground rounded-bl-xs"
                    }`}
                  >
                    {msg.content}
                  </div>

                  {msg.recommendedListings && msg.recommendedListings.length > 0 && (
                    <div className="mt-2 w-[92%] space-y-2">
                      {msg.recommendedListings.map((item) => (
                        <Link
                          key={item.id}
                          href={`/listings/${item.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2 shadow-xs transition-colors hover:border-primary/50 hover:bg-secondary/40"
                        >
                          {item.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-foreground">
                              {item.title}
                            </p>
                            <p className="text-[11px] font-semibold text-primary">
                              {formatBDT(item.price)}{" "}
                              <span className="font-normal text-muted-foreground">
                                &bull; {item.condition} &bull; {item.location}
                              </span>
                            </p>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {messages.length === 1 && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Try asking:
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-xl border border-border bg-card px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-primary hover:bg-secondary/50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>Searching marketplace &amp; thinking...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-border bg-card p-3"
            >
              <Input
                placeholder="Ask for products, prices, or help..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="h-10 rounded-xl text-xs"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="h-10 w-10 shrink-0 rounded-xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle Bechedaw AI Shopping Assistant"
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Bechedaw AI</span>
          </>
        )}
      </button>
    </div>
  );
}
