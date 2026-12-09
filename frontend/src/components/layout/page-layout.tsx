import type { ReactNode } from "react"
import { Container } from "@/components/layout/container"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

function PageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex flex-1">
        <Container className="flex flex-1 items-center">{children}</Container>
      </main>
      <Footer />
    </div>
  )
}

export { PageLayout }
