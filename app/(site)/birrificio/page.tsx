"use client";

import Header from "@/components/layout/header";
import Button from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export default function BirrificioPage() {
  const { messages } = useI18n();
  const breweryPage = messages.breweryPage;

  return (
    <div className="flex flex-1 flex-col bg-background">
      <Header activePath="/birrificio" sticky />

      <main className="flex-1 bg-neutral text-primary">
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center px-4 py-16 sm:px-6 md:min-h-[calc(100svh-5.5rem)] md:px-8 lg:px-12">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-secondary/70" />
                <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary/68">
                  {breweryPage.eyebrow}
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="max-w-[12ch] font-display text-[2.7rem] leading-[0.95] font-semibold tracking-[-0.05em] text-primary sm:text-[3.3rem] md:text-[4.2rem]">
                  {breweryPage.title}
                </h1>
                <p className="max-w-[42ch] text-base leading-7 text-primary/78 sm:text-[1.05rem] sm:leading-8">
                  {breweryPage.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button href="/">{breweryPage.backHome}</Button>

                <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary/42">
                  {breweryPage.status}
                </span>
              </div>
            </div>

            <div className="rounded-[2rem] border border-primary/10 bg-[linear-gradient(135deg,rgba(197,160,89,0.12),rgba(13,34,38,0.06))] p-6 shadow-[0_30px_80px_rgba(45,27,13,0.12)] sm:p-8">
              <div className="space-y-4">
                <p className="font-display text-[1.5rem] leading-tight tracking-[-0.04em] text-primary sm:text-[1.9rem]">
                  {breweryPage.suggestedTitle}
                </p>
                <ul className="space-y-3 text-sm leading-6 text-primary/74 sm:text-base sm:leading-7">
                  {breweryPage.suggestedItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
