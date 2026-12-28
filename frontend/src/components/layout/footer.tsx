import type { ReactNode } from "react"
import { ArrowUpRight, MessageSquareText } from "lucide-react"
import { Container } from "@/components/layout/container"

const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
}

function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <Container className="flex flex-col gap-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:py-7">
        <div>
          <p className="font-heading text-base font-semibold text-foreground">
            YarnRAG
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Conversations, thoughtfully connected.
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            Grounded in public discussions on
            <a
              className="font-medium text-deep-green underline-offset-4 hover:underline focus-visible:rounded-sm"
              href="https://www.nairaland.com/"
              {...externalLinkProps}
            >
              Nairaland
            </a>
            <MessageSquareText aria-hidden="true" className="size-4" />
          </p>
        </div>

        <nav
          aria-label="Project credits and links"
          className="flex flex-wrap items-center gap-x-5 gap-y-1"
        >
          <p className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground">
            Built by
            <ExternalLink href="https://github.com/s4nniyusuf" label="Sanni Yusuf on GitHub">
              <span className="font-semibold text-foreground">Sanni Yusuf</span>
            </ExternalLink>
          </p>
          <ExternalLink href="https://x.com/s4nni_yusuf" label="Sanni Yusuf on X">
            <XMark />
            <span>X</span>
          </ExternalLink>
          <ExternalLink
            href="https://www.linkedin.com/in/sanniyusuf/"
            label="Sanni Yusuf on LinkedIn"
          >
            <LinkedInMark />
            <span>LinkedIn</span>
          </ExternalLink>
        </nav>
      </Container>
    </footer>
  )
}

function ExternalLink({
  href,
  label,
  children,
}: {
  href: string
  label: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary"
      {...externalLinkProps}
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-60" />
    </a>
  )
}

function XMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.828L0 1.153h7.594l5.243 6.932Zm-1.29 19.494h2.039L6.486 3.24H4.298z" />
    </svg>
  )
}

function LinkedInMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.555 9h3.564v11.452H3.555zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z" />
    </svg>
  )
}

export { Footer }
