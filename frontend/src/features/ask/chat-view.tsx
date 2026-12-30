import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "react-router"
import { ArrowLeft, BookOpen, ChevronDown, CircleAlert, ExternalLink, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatAnswer } from "@/features/ask/format-answer"
import type { ChatMessage, Source } from "@/features/ask/types"

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" })

type ChatViewProps = {
  messages: ChatMessage[]
  isWaiting: boolean
  error: string | null
  needsKey: boolean
  freeQuestionsNote: string | null
  composer: ReactNode
  onNewChat: () => void
  onBack: () => void
}

function ChatView({ messages, isWaiting, error, needsKey, freeQuestionsNote, composer, onNewChat, onBack }: ChatViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
  }, [messages.length, isWaiting, error])

  return (
    <section
      aria-label="Conversation"
      className="fixed inset-0 z-40 flex h-dvh w-full flex-col bg-background"
    >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-3 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            disabled={isWaiting}
            aria-label="Back to the YarnRAG home page"
            className="-ml-1.5 flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg py-1 pr-2 pl-1.5 text-left transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-60"
          >
            <ArrowLeft aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-heading text-base font-bold text-primary-foreground"
            >
              Y
            </span>
            <span className="ml-1 min-w-0">
              <span className="block font-heading text-sm font-semibold leading-tight">YarnRAG</span>
              <span className="block truncate text-xs text-muted-foreground">
                {isWaiting ? "Reading the conversations…" : "Grounded in Nairaland conversations"}
              </span>
            </span>
          </button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onNewChat}
            disabled={isWaiting || messages.length === 0}
            className="min-h-10 gap-1.5 rounded-full px-3"
          >
            <SquarePen aria-hidden="true" className="size-4" />
            New chat
          </Button>
        </header>

        <div
          ref={scrollRef}
          role="log"
          aria-label="Messages"
          aria-live="polite"
          className="chat-wallpaper min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 lg:px-[max(1.5rem,calc((100vw-56rem)/2))]"
        >
          {messages.length === 0 && !isWaiting && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="font-heading text-lg font-semibold">New chat</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Ask about what Nigerians are discussing on Nairaland, from politics and sports to jokes and relationships.
              </p>
            </div>
          )}
          <ol className="flex flex-col gap-2.5">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isWaiting && <TypingIndicator />}
          </ol>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-t border-destructive/25 bg-white px-4 py-3 text-sm text-foreground"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p>
              {error}
              {needsKey && (
                <Link to="/api-key" className="ml-1.5 font-semibold text-primary underline underline-offset-4">
                  Add API key
                </Link>
              )}
            </p>
          </div>
        )}

        <div className="shrink-0 border-t border-border bg-white px-3 py-2 sm:px-6 sm:py-3 lg:px-[max(1.5rem,calc((100vw-56rem)/2))]">
          {composer}
          {freeQuestionsNote && (
            <p className="mt-1.5 text-center text-xs font-medium text-foreground">{freeQuestionsNote}</p>
          )}
          <p className="mt-1.5 text-center text-xs text-muted-foreground">
            YarnRAG's answers may be incomplete or inaccurate.
          </p>
        </div>
    </section>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"

  return (
    <li className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-3.5 pt-2 pb-1.5 text-sm leading-6 sm:max-w-[75%]",
          isUser
            ? "rounded-br-sm bg-[var(--bubble-user)] text-foreground"
              : "rounded-bl-sm bg-white text-foreground",
        )}
      >
        <span className="sr-only">{isUser ? "You said:" : "YarnRAG replied:"}</span>
        <p className="break-words whitespace-pre-line">
          {isUser ? message.text : formatAnswer(message.text)}
        </p>
        {!isUser && message.sources.length > 0 && (
          <SourcesToggle messageId={message.id} sources={message.sources} />
        )}
        <time
          dateTime={message.sentAt.toISOString()}
          className="mt-0.5 block text-right text-[0.68rem] text-muted-foreground"
        >
          {timeFormat.format(message.sentAt)}
        </time>
      </div>
    </li>
  )
}

function SourcesToggle({ messageId, sources }: { messageId: number; sources: Source[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const listId = `sources-${messageId}`

  return (
    <div className="mt-2 border-t border-border pt-1">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:underline"
      >
        <BookOpen aria-hidden="true" className="size-3.5" />
        Sources ({sources.length})
        <ChevronDown
          aria-hidden="true"
          className={cn("size-3.5 transition-transform", isOpen && "rotate-180")}
        />
      </button>

      <ul id={listId} hidden={!isOpen} className="flex flex-col gap-2 pt-1 pb-1.5">
        {sources.map((source, index) => (
          <li key={source.link ?? index} className="leading-5">
            {source.link ? (
              <a
                href={source.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 font-medium text-primary underline-offset-4 hover:underline focus-visible:underline"
              >
                <span>{source.title ?? source.link}</span>
                <ExternalLink aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              </a>
            ) : (
              <span className="font-medium">{source.title ?? "Untitled discussion"}</span>
            )}
            {source.category && (
              <span className="ml-2 text-xs capitalize text-muted-foreground">{source.category}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function TypingIndicator() {
  return (
    <li className="flex justify-start">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3">
        <span className="sr-only">YarnRAG is typing</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            style={{ animationDelay: `${delay}ms` }}
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
          />
        ))}
      </div>
    </li>
  )
}

export { ChatView }
