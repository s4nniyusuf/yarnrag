import { Route, Routes } from "react-router"
import { PageLayout } from "@/components/layout/page-layout"
import { AskPage } from "@/features/ask/ask-page"
import { LimitsAboutPage } from "@/features/about/limits-about-page"

function App() {
  return (
    <PageLayout>
      <Routes>
        <Route path="/" element={<AskPage />} />
        <Route
          path="/api-key"
          element={
            <ShellMessage
              title="API key"
              detail="This page will be available when the backend key flow is ready."
            />
          }
        />
        <Route
          path="/limits-about"
          element={<LimitsAboutPage />}
        />
        <Route
          path="*"
          element={
            <ShellMessage
              title="Page not found"
              detail="That route is not part of YarnRAG."
            />
          }
        />
      </Routes>
    </PageLayout>
  )
}

function ShellMessage({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="w-full max-w-2xl py-12 sm:py-20">
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
        Nigerian conversations, connected
      </p>
      <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
      <p className="mt-5 max-w-lg text-lg leading-8 text-muted-foreground">{detail}</p>
    </section>
  )
}

export default App
