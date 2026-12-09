import type { ReactNode } from "react"
import { ArrowUpRight, MessageSquareText } from "lucide-react"
import { Container } from "@/components/layout/container"

const repositoryUrl = "https://github.com/s4nniyusuf/yarnrag"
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

        <nav aria-label="Social and project links" className="flex flex-wrap gap-x-5 gap-y-1">
          <ExternalLink href={repositoryUrl} label="GitHub repository">
            <GitHubMark />
            <span>GitHub</span>
          </ExternalLink>
          <ExternalLink href="https://x.com/s4nni_yusuf" label="Developer on X">
            <XMark />
            <span>X</span>
          </ExternalLink>
          <ExternalLink
            href="https://www.linkedin.com/in/sanniyusuf/"
            label="Developer on LinkedIn"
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

function GitHubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
      <path d="M12 .297a12 12 0 0 0-3.797 23.383c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.304-5.466-1.334-5.466-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 0 1 6.006 0c2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.805 5.624-5.476 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297z" />
    </svg>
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
