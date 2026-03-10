"use client";

import { useEffect, useRef, useState } from "react";

type SourceDoc = {
  content?: string;
  metadata?: {
    source?: string;
    [key: string]: unknown;
  };
};

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: SourceDoc[];
};

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi — ask me anything about health department compliance.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const question = input.trim();
    if (!question || loading) return;

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      const data = await res.json();

      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: data.text || "I could not generate a response.",
          sources: Array.isArray(data.sourceDocuments)
            ? data.sourceDocuments
            : [],
        },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "There was a problem connecting to the assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f8] text-black">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4">
        <header className="py-10 text-center">
          <h1 className="text-4xl font-semibold tracking-tight">
            What can I help with?
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Health Department Compliance Assistant
          </p>
        </header>

        <section className="flex-1 overflow-y-auto pb-32">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={
                  message.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-3xl bg-black px-5 py-4 text-white shadow-sm"
                      : "max-w-[85%] rounded-3xl bg-white px-5 py-4 text-gray-900 shadow-sm ring-1 ring-black/5"
                  }
                >
                  <div className="whitespace-pre-wrap text-[15px] leading-7">
                    {message.content}
                  </div>

                  {message.role === "assistant" &&
                    message.sources &&
                    message.sources.length > 0 && (
                      <div className="mt-4 border-t border-gray-200 pt-3">
                        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                          Sources
                        </div>

                        <div className="space-y-2">
                          {message.sources.slice(0, 3).map((source, i) => {
                            const sourceUrl =
                              typeof source.metadata?.source === "string"
                                ? source.metadata.source
                                : "";

                            return (
                              <div
                                key={i}
                                className="rounded-2xl bg-gray-50 px-3 py-3 text-sm text-gray-700"
                              >
                                {sourceUrl ? (
                                  <a
                                    href={sourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-blue-600 hover:underline break-all"
                                  >
                                    {sourceUrl}
                                  </a>
                                ) : (
                                  <div className="font-medium text-gray-800">
                                    Regulation source
                                  </div>
                                )}

                                {source.content && (
                                  <p className="mt-2 text-gray-600">
                                    {source.content}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-3xl bg-white px-5 py-4 text-gray-500 shadow-sm ring-1 ring-black/5">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </section>

        <div className="sticky bottom-0 bg-gradient-to-t from-[#f7f7f8] via-[#f7f7f8] to-transparent pb-6 pt-4">
          <div className="rounded-[28px] bg-white p-3 shadow-sm ring-1 ring-black/10">
            <div className="flex items-end gap-3">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything"
                className="max-h-40 min-h-[28px] flex-1 resize-none border-0 bg-transparent px-3 py-2 text-[15px] outline-none"
              />

              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="rounded-full bg-blue-600 px-5 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}