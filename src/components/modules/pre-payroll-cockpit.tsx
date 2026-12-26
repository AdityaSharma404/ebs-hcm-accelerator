"use client";

import { AlertCircle, CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { ebsMockData } from "@/data/ebsMockData";
import { StatusBadge } from "@/components/ui/status-badge";

export function PrePayrollCockpit() {
  const { errorTranslations, kpis, messages, sourceTable } =
    ebsMockData.prePayroll;
  const [selectedTranslation, setSelectedTranslation] = useState<
    (typeof errorTranslations)[number] | null
  >(null);

  return (
    <div className="space-y-5">
      <section
        aria-label="Pre-payroll key performance indicators"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            key={kpi.id}
          >
            <p className="min-h-10 text-xs font-semibold leading-5 text-slate-600">
              {kpi.label}
            </p>
            <p className="mt-3 text-2xl font-bold text-slate-950">
              {kpi.count}{" "}
              <span className="text-xs font-medium text-slate-500">
                {kpi.unit}
              </span>
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {kpi.detail}
            </p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              PAY_MESSAGE_LINES Error Translator
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select a supported message code to review its likely cause and
              guided EBS navigation.
            </p>
          </div>
          <StatusBadge tone="warning">{sourceTable}</StatusBadge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Person number</th>
                <th className="px-5 py-3 font-semibold">Process</th>
                <th className="px-5 py-3 font-semibold">Message code</th>
                <th className="px-5 py-3 font-semibold">Summary</th>
                <th className="px-5 py-3 font-semibold">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {messages.map((message) => (
                <tr className="align-top text-slate-700" key={message.personNumber}>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-slate-900">
                    {message.personNumber}
                  </td>
                  <td className="px-5 py-4">{message.process}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">
                    {errorTranslations.some(
                      (translation) => translation.code === message.code,
                    ) ? (
                      <button
                        className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        onClick={() =>
                          setSelectedTranslation(
                            errorTranslations.find(
                              (translation) =>
                                translation.code === message.code,
                            ) ?? null,
                          )
                        }
                        type="button"
                      >
                        {message.code}
                      </button>
                    ) : (
                      message.code
                    )}
                  </td>
                  <td className="max-w-md px-5 py-4 text-xs leading-5">
                    {message.summary}
                    <p className="mt-1 text-[11px] text-slate-400">
                      Source: {message.sourceTable}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <SeverityBadge severity={message.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        These records are static fixtures, not a live payroll run. Confirm
        message details and diagnostic steps in the target EBS instance before
        acting. Menu names can vary by responsibility and localization.
      </p>

      {selectedTranslation ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/35"
          onClick={() => setSelectedTranslation(null)}
        >
          <section
            aria-labelledby="payroll-error-title"
            aria-modal="true"
            className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-blue-700">
                  {selectedTranslation.code}
                </p>
                <h2
                  className="mt-2 text-lg font-bold text-slate-950"
                  id="payroll-error-title"
                >
                  {selectedTranslation.title}
                </h2>
              </div>
              <button
                aria-label="Close error details"
                className="rounded-md px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                onClick={() => setSelectedTranslation(null)}
                type="button"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Plain-English root cause
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {selectedTranslation.rootCause}
                </p>
              </section>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  EBS navigation
                </h3>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
                  {selectedTranslation.navigation.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
              <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                  Suggested fix
                </h3>
                <p className="mt-2 text-sm leading-6 text-emerald-950">
                  {selectedTranslation.fix}
                </p>
              </section>
              <p className="text-xs leading-5 text-slate-500">
                Illustrative guidance based on this anonymized sample.
                Confirm the message text, configuration, and responsibility
                paths in the target EBS instance.
              </p>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function SeverityBadge({
  severity,
}: {
  severity: (typeof ebsMockData.prePayroll.messages)[number]["severity"];
}) {
  if (severity === "Critical") {
    return (
      <StatusBadge tone="danger">
        <span className="inline-flex items-center gap-1">
          <CircleX className="size-3" aria-hidden="true" />
          Critical
        </span>
      </StatusBadge>
    );
  }
  if (severity === "High") {
    return (
      <StatusBadge tone="danger">
        <span className="inline-flex items-center gap-1">
          <AlertCircle className="size-3" aria-hidden="true" />
          High
        </span>
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="warning">
      <span className="inline-flex items-center gap-1">
        <CircleCheck className="size-3" aria-hidden="true" />
        {severity}
      </span>
    </StatusBadge>
  );
}

