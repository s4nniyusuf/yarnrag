import { NavLink } from "react-router"
import { CircleHelp, KeyRound, MessageCircle } from "lucide-react"
import { Container } from "@/components/layout/container"

const links = [
  { to: "/", label: "Ask", compactLabel: "Ask", icon: MessageCircle, end: true },
  { to: "/api-key", label: "API Key", compactLabel: "API", icon: KeyRound },
  {
    to: "/limits-about",
    label: "Limits & About",
    compactLabel: "About",
    icon: CircleHelp,
  },
]

function Navbar() {
  return (
    <header className="border-b border-border bg-white">
      <Container className="flex h-16 items-center justify-between gap-3">
        <NavLink
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-sm"
          aria-label="YarnRAG home"
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-md bg-primary font-heading text-base font-bold text-primary-foreground"
          >
            Y
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight sm:text-xl">
            YarnRAG
          </span>
        </NavLink>

        <nav aria-label="Main navigation" className="flex items-center gap-0.5 sm:gap-2">
          {links.map(({ to, label, compactLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
            >
              <Icon aria-hidden="true" className="hidden size-4 sm:block" />
              <span className="sm:hidden">{compactLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
          <a
            href="https://github.com/s4nniyusuf/yarnrag"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Star YarnRAG on GitHub"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-deep-green focus-visible:text-primary sm:px-3"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4"
            >
              <path d="M12 .297a12 12 0 0 0-3.797 23.383c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.304-5.466-1.334-5.466-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 0 1 6.006 0c2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.805 5.624-5.476 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297z" />
            </svg>
            <span className="hidden sm:inline">Star on GitHub</span>
          </a>
        </nav>
      </Container>
    </header>
  )
}

export { Navbar }
