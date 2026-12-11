import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FlaskConical, Languages, Scale, Users } from 'lucide-react';

import { AfeluLogo } from '@/components/brand/afelu-logo';
import results from '@/benchmark/results/latest.json';

export const metadata: Metadata = {
  title: 'Tigrinya & Amharic AI Benchmark',
  description:
    'An open benchmark comparing how well Afelu and other AI models understand and write Tigrinya and Amharic.',
  alternates: { canonical: '/leaderboard' },
};

interface ModelRow {
  id: string;
  label: string;
  model: string | null;
  overall: number | null;
  byLanguage: Record<string, number | null>;
  byType: Record<string, number | null>;
  scoredItems: number;
  errors: number;
}

interface Results {
  benchmarkVersion: string;
  generatedAt: string | null;
  itemCount: number;
  reviewedItems: number;
  judge: { label: string; model: string } | null;
  languages: { code: string; name: string }[];
  models: ModelRow[];
}

const data = results as Results;

const TYPE_LABELS: Record<string, string> = {
  mcq: 'Knowledge',
  translate: 'Translation',
  open: 'Open answers',
};

export default function LeaderboardPage() {
  const hasResults = data.models.length > 0 && data.generatedAt !== null;
  const preliminary = data.reviewedItems < data.itemCount;

  return (
    <main className="landing-shell min-h-dvh">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
        <AfeluLogo />
        <Link
          href="/chat"
          className="rounded-full border border-emerald-950/10 bg-white/70 px-5 py-2.5 text-sm font-semibold text-emerald-950 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
        >
          Open Afelu
        </Link>
      </nav>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20 pt-8 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Afelu Benchmark v{data.benchmarkVersion}
        </p>
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold tracking-[-0.04em] text-emerald-950 sm:text-5xl">
          How well does AI actually speak Tigrinya and Amharic?
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-slate-600">
          We ask Afelu and other AI models the same questions in Tigrinya and Amharic,
          then score every answer the same way. The questions, the scoring code and the
          raw answers are all open.
        </p>

        {preliminary && (
          <div className="mt-8 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-4 text-sm leading-6 text-amber-950">
            <strong>Preliminary.</strong> {data.reviewedItems} of {data.itemCount} questions
            have been checked by native speakers so far. Scores may change as questions are
            reviewed and corrected.
          </div>
        )}

        {hasResults ? <ResultsTable /> : <EmptyState />}

        <Methodology />
      </section>
    </main>
  );
}

function ResultsTable() {
  const gradedTypes = Object.entries(TYPE_LABELS).filter(([type]) =>
    data.models.some((row) => row.byType[type] !== null && row.byType[type] !== undefined),
  );
  const openUngraded = !gradedTypes.some(([type]) => type === 'open');

  return (
    <div className="mt-10">
      <div className="overflow-x-auto rounded-3xl border border-white/80 bg-white/80 shadow-[0_32px_100px_-40px_rgba(6,78,59,.35)] backdrop-blur-xl">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">Benchmark scores by model and language</caption>
          <thead>
            <tr className="border-b border-emerald-950/10 text-xs uppercase tracking-wide text-slate-500">
              <th scope="col" className="px-5 py-4 font-semibold">
                #
              </th>
              <th scope="col" className="px-5 py-4 font-semibold">
                Model
              </th>
              <th scope="col" className="px-5 py-4 text-right font-semibold">
                Overall
              </th>
              {data.languages.map((language) => (
                <th key={language.code} scope="col" className="px-4 py-4 text-right font-semibold">
                  {language.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.models.map((row, index) => (
              <tr
                key={row.id}
                className={
                  row.id === 'afelu'
                    ? 'border-b border-emerald-950/5 bg-emerald-50/70'
                    : 'border-b border-emerald-950/5 last:border-0'
                }
              >
                <td className="px-5 py-4 tabular-nums text-slate-500">{index + 1}</td>
                <th scope="row" className="px-5 py-4 font-semibold text-emerald-950">
                  {row.label}
                  {row.model && (
                    <span className="block text-xs font-normal text-slate-500">{row.model}</span>
                  )}
                </th>
                <td className="px-5 py-4 text-right text-base font-semibold tabular-nums text-emerald-950">
                  {pct(row.overall)}
                </td>
                {data.languages.map((language) => (
                  <td key={language.code} className="px-4 py-4 text-right tabular-nums text-slate-700">
                    {pct(row.byLanguage[language.code])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className={`mt-6 grid gap-4 ${gradedTypes.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
      >
        {gradedTypes.map(([type, label]) => (
          <div key={type} className="rounded-2xl border border-white/80 bg-white/70 p-5 backdrop-blur">
            <p className="text-sm font-semibold text-emerald-950">{label}</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {data.models.map((row) => (
                <li key={row.id} className="flex justify-between gap-3 text-slate-600">
                  <span>{row.label}</span>
                  <span className="tabular-nums">{pct(row.byType[type])}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Last run{' '}
        {new Date(data.generatedAt!).toLocaleDateString('en', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
        {data.judge && ` · open answers graded by ${data.judge.label} (${data.judge.model})`}.
        {openUngraded &&
          ' Open-ended answers are not graded yet, so scores cover knowledge and translation questions only.'}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-10 rounded-3xl border border-dashed border-emerald-900/20 bg-white/60 p-10 text-center backdrop-blur">
      <FlaskConical className="mx-auto size-8 text-emerald-700" />
      <p className="mt-4 text-lg font-semibold text-emerald-950">The first run is on its way</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {data.itemCount} questions across {data.languages.length} languages are ready. Results
        will appear here once the first comparison has been run.
      </p>
      <Link
        href="/chat"
        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
      >
        Try Afelu now
        <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function Methodology() {
  const points = [
    {
      icon: Languages,
      title: 'Asked in the language',
      body: 'Questions are written in Tigrinya and Amharic, not translated from English, and cover grammar, local knowledge, everyday tasks and culture.',
    },
    {
      icon: Scale,
      title: 'Three kinds of scoring',
      body: 'Multiple-choice answers must match exactly. Translations are scored with chrF against a native reference. Open answers are graded against a written rubric. Answering Tigrinya in Amharic, or the reverse, is marked as a failure.',
    },
    {
      icon: Users,
      title: 'Reviewed by native speakers',
      body: 'A question is marked as reviewed only after a native speaker has checked it. Speak Tigrinya or Amharic? Help us review and add questions.',
    },
  ];

  return (
    <div className="mt-16">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-emerald-950">How it works</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {points.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border border-white/80 bg-white/70 p-6 backdrop-blur">
            <Icon className="size-5 text-emerald-700" />
            <p className="mt-3 font-semibold text-emerald-950">{title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function pct(value: number | null | undefined): string {
  return value === null || value === undefined ? '–' : `${Math.round(value * 100)}`;
}
