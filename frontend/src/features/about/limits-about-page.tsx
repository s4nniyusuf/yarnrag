import { Link } from "react-router"
import { ArrowUpRight, BookOpenText, CircleHelp, KeyRound, ShieldAlert } from "lucide-react"

const categories = ["Politics", "Education", "Sports", "Jokes", "Romance", "Technology"]

const limitations = [
  "The collection does not include every discussion on Nairaland.",
  "Some questions may not have relevant discussions in the collection.",
  "Retrieved discussions can be incomplete or out of date.",
  "AI-generated answers can be inaccurate. Check the linked discussions before relying on an answer.",
  "YarnRAG does not represent the official views of Nairaland or its users.",
]

const externalLinkProps = { target: "_blank", rel: "noopener noreferrer" }

function LimitsAboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl py-10 sm:py-16">
      <header className="border-b border-border pb-8 sm:pb-10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          YarnRAG | About &amp; limits
        </p>
        <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          What YarnRAG can and cannot tell you
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          YarnRAG helps you explore public Nairaland discussions by asking questions in your own words. It finds relevant threads and uses AI to bring their content together in an answer.
        </p>
      </header>

      <div className="divide-y divide-border">
        <section aria-labelledby="coverage-title" className="py-8 sm:py-9">
          <div className="flex gap-4">
            <BookOpenText aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 id="coverage-title" className="font-heading text-2xl font-semibold tracking-tight">A focused collection</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                The current dataset contains about 2,780 Nairaland threads, each with at least 3 comments. It covers discussions in these categories:
              </p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Dataset categories">
                {categories.map((category) => (
                  <li key={category} className="rounded-sm border border-border bg-white px-3 py-1.5 text-sm font-medium text-deep-green">{category}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">This is a limited collection, not an index of the entire Nairaland website.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="limitations-title" className="py-8 sm:py-9">
          <div className="flex gap-4">
            <ShieldAlert aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 id="limitations-title" className="font-heading text-2xl font-semibold tracking-tight">Please use your judgment</h2>
              <ul className="mt-4 space-y-3">
                {limitations.map((limitation) => (
                  <li key={limitation} className="flex gap-3 leading-7 text-muted-foreground">
                    <span aria-hidden="true" className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-accent-green" />
                    <span>{limitation}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="usage-title" className="py-8 sm:py-9">
          <div className="flex gap-4">
            <KeyRound aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 id="usage-title" className="font-heading text-2xl font-semibold tracking-tight">Questions and API keys</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Visitors receive three free questions. After those, continuing requires your own supported language-model (LLM) API key. Your provider may charge for API usage; its prices, billing rules, and limits are outside YarnRAG&apos;s control.
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Free questions are counted by internet address, so people sharing a connection also share them. Your key is kept in the server&apos;s memory for up to 12 hours. Add or remove it on the <Link to="/api-key" className="font-medium text-deep-green underline underline-offset-4">API Key page</Link>.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="attribution-title" className="py-8 sm:py-9">
          <div className="flex gap-4">
            <CircleHelp aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 id="attribution-title" className="font-heading text-2xl font-semibold tracking-tight">Sources and project</h2>
              <p className="mt-3 leading-7 text-muted-foreground">YarnRAG uses discussions from Nairaland. It is an independent project and is not affiliated with or endorsed by Nairaland.</p>
              <nav aria-label="Project and developer links" className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                <ExternalLink href="https://www.nairaland.com/">Nairaland</ExternalLink>
                <ExternalLink href="https://github.com/s4nniyusuf/yarnrag">YarnRAG on GitHub</ExternalLink>
                <ExternalLink href="https://x.com/s4nni_yusuf">Developer on X</ExternalLink>
                <ExternalLink href="https://www.linkedin.com/in/sanniyusuf/">Developer on LinkedIn</ExternalLink>
              </nav>
            </div>
          </div>
        </section>
      </div>
    </article>
  )
}

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-deep-green underline-offset-4 hover:underline focus-visible:underline" {...externalLinkProps}>
      {children}<ArrowUpRight aria-hidden="true" className="size-3.5" />
    </a>
  )
}

export { LimitsAboutPage }
