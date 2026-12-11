import Link from 'next/link';
import {
  ArrowRight,
  Languages,
  MessageCircleMore,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { AfeluLogo, AfeluMark } from '@/components/brand/afelu-logo';
import { brand } from '@/lib/brand';

const languages = ['አማርኛ', 'ትግርኛ', 'Kiswahili', 'Yorùbá', 'Hausa', 'isiZulu'];

export default function Home() {
  return (
    <main className="landing-shell min-h-dvh overflow-hidden">
      <nav className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
        <AfeluLogo />
        <div className="flex items-center gap-2">
          <Link
            href="/workflows"
            className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-white/60 sm:inline-flex"
          >
            Workflows
          </Link>
          <Link
            href="/chat"
            className="rounded-full border border-emerald-950/10 bg-white/70 px-5 py-2.5 text-sm font-semibold text-emerald-950 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
          >
            Open Afelu
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto grid min-h-[calc(100dvh-96px)] w-full max-w-6xl items-center gap-14 px-6 pb-20 pt-10 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:pb-28">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/65 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-900 shadow-sm backdrop-blur">
            <Sparkles className="size-3.5 text-amber-500" />
            AI that speaks your language
          </div>
          <h1 className="text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] text-emerald-950 sm:text-6xl lg:text-7xl">
            Local language.
            <br />
            <span className="text-emerald-700">World of knowledge.</span>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-8 text-slate-600">
            Afelu is a thoughtful AI companion designed for African voices, questions,
            and ideas—from everyday learning to ambitious work.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/chat"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-emerald-900 px-7 py-3.5 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(6,78,59,.8)] transition hover:-translate-y-0.5 hover:bg-emerald-800"
            >
              Start a conversation
              <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </Link>
            <div className="flex items-center justify-center gap-2 px-4 py-3 text-sm text-slate-500 sm:justify-start">
              <ShieldCheck className="size-4 text-emerald-700" />
              Free to try · no sign-up
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-2">
            {languages.map((language) => (
              <span
                key={language}
                className="rounded-full border border-emerald-950/10 bg-white/55 px-3 py-1.5 text-sm text-slate-600 backdrop-blur"
              >
                {language}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="hero-orbit" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_32px_100px_-30px_rgba(6,78,59,.35)] backdrop-blur-xl sm:p-5">
            <div className="mb-5 flex items-center justify-between border-b border-emerald-950/8 pb-4">
              <div className="flex items-center gap-3">
                <AfeluMark className="size-10" />
                <div>
                  <p className="font-semibold text-emerald-950">Afelu</p>
                  <p className="text-xs text-emerald-700">Ready in your language</p>
                </div>
              </div>
              <Languages className="size-5 text-emerald-700" />
            </div>

            <div className="space-y-4">
              <div className="max-w-[86%] rounded-2xl rounded-tl-md bg-emerald-50 p-4 text-sm leading-6 text-slate-700">
                Selam! ሰላም! I’m Afelu. What would you like to explore today?
              </div>
              <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-md bg-emerald-900 p-4 text-sm leading-6 text-white">
                ብዛዕባ ግብረ ሰናይ ንግዲ ሓሳብ ሃበኒ።
              </div>
              <div className="max-w-[90%] rounded-2xl rounded-tl-md bg-emerald-50 p-4 text-sm leading-6 text-slate-700">
                ብሓጎስ። ኣብ ከባቢኻ ዘሎ ጸገም ብቐሊሉ ዝፈትሕ፣ ብውሑድ ወጻኢ ዝጅምር ሓሳብ ንርአ…
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-950/10 bg-white p-3 text-sm text-slate-400">
              <MessageCircleMore className="size-4" />
              Ask Afelu anything…
              <span className="ml-auto grid size-8 place-items-center rounded-full bg-amber-400 text-emerald-950">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-10 flex items-center justify-center gap-3 pb-8 text-center text-xs text-slate-500">
        <span>Built with care by Yoseph Studios</span>
        <span aria-hidden="true">·</span>
        <Link href="/workflows" className="font-medium text-emerald-800 hover:underline">
          Afelu Workflows
        </Link>
        <span aria-hidden="true">·</span>
        <Link href="/leaderboard" className="font-medium text-emerald-800 hover:underline">
          Language benchmark
        </Link>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: brand.name,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Web',
            url: brand.url,
            description: brand.description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            creator: {
              '@type': 'Organization',
              name: 'Yoseph Studios',
            },
          }).replace(/</g, '\\u003c'),
        }}
      />
    </main>
  );
}
