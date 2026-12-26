"use client";

import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CircleX,
  Clock3,
  Play,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { ebsMockData } from "@/data/ebsMockData";
import { StatusBadge } from "@/components/ui/status-badge";

export function DateTrackAuditor() {
  const { assignmentTable, healthFindings, paymentTable, slices, timecardTable } =
    ebsMockData.dateTrack;
  const issueCount = slices.filter((slice) => slice.state !== "Continuous").length;
  const [hasRunHealthCheck, setHasRunHealthCheck] = useState(false);
  const healthCounts = {
    Red: healthFindings.filter((finding) => finding.status === "Red").length,
    Amber: healthFindings.filter((finding) => finding.status === "Amber").length,
    Green: healthFindings.filter((finding) => finding.status === "Green").length,
  };

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-3">
        <SourceCard
          icon={<CalendarDays className="size-4" aria-hidden="true" />}
          label="Assignments"
          table={assignmentTable}
        />
        <SourceCard
          icon={<CalendarDays className="size-4" aria-hidden="true" />}
          label="Payment methods"
          table={paymentTable}
        />
        <SourceCard
          icon={<Clock3 className="size-4" aria-hidden="true" />}
          label="Timecard blocks"
          table={timecardTable}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              DateTrack relationship health check
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Check active employees reporting to terminated supervisors and
              overlapping assignment records.
            </p>
          </div>
          <button
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            onClick={() => setHasRunHealthCheck(true)}
            type="button"
          >
            <Play className="size-4" aria-hidden="true" />
            {hasRunHealthCheck ? "Run Health Check Again" : "Run Health Check"}
          </button>
        </div>

        {hasRunHealthCheck ? (
          <div className="space-y-4 p-5">
            <div
              aria-label="Health check summary"
              className="grid gap-3 sm:grid-cols-3"
            >
              <HealthCount status="Red" count={healthCounts.Red} />
              <HealthCount status="Amber" count={healthCounts.Amber} />
              <HealthCount status="Green" count={healthCounts.Green} />
            </div>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {healthFindings.map((finding) => (
                <article
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  key={finding.id}
                >
                  <div className="flex items-start gap-3">
                    <HealthIcon status={finding.status} />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {finding.check}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {finding.detail}
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-slate-500">
                        {finding.personNumber} · {finding.sourceTable}
                      </p>
                    </div>
                  </div>
                  <StatusBadge tone={healthTone(finding.status)}>
                    {finding.status}
                  </StatusBadge>
                </article>
              ))}
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Results use anonymized fixture data; this check does not query an
              EBS instance.
            </p>
          </div>
        ) : (
          <p className="px-5 py-4 text-xs leading-5 text-slate-500">
            Run the check to display sample Red, Amber, and Green findings.
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Effective-dated record samples
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Review slice continuity across common HCM record families.
            </p>
          </div>
          <StatusBadge tone={issueCount ? "warning" : "success"}>
            {issueCount} timeline reviews
          </StatusBadge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Person number</th>
                <th className="px-5 py-3 font-semibold">Record</th>
                <th className="px-5 py-3 font-semibold">Source table</th>
                <th className="px-5 py-3 font-semibold">Effective from</th>
                <th className="px-5 py-3 font-semibold">Effective to</th>
                <th className="px-5 py-3 font-semibold">Timeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {slices.map((slice) => (
                <tr className="align-top text-slate-700" key={slice.personNumber}>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-slate-900">
                    {slice.personNumber}
                  </td>
                  <td className="px-5 py-4">{slice.record}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">
                    {slice.sourceTable}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs">
                    {slice.startDate}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs">
                    {slice.endDate}
                  </td>
                  <td className="max-w-xs px-5 py-4">
                    <StatusBadge
                      tone={
                        slice.state === "Continuous"
                          ? "success"
                          : slice.state === "Overlap"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {slice.state}
                    </StatusBadge>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {slice.detail}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Effective dates are inclusive in EBS. These examples are synthetic;
          verify date boundaries and business rules against the relevant
          application setup.
        </p>
      </aside>
    </div>
  );
}

function HealthIcon({ status }: { status: "Red" | "Amber" | "Green" }) {
  if (status === "Red") {
    return (
      <CircleX
        className="mt-0.5 size-5 shrink-0 text-rose-600"
        aria-hidden="true"
      />
    );
  }
  if (status === "Amber") {
    return (
      <CircleAlert
        className="mt-0.5 size-5 shrink-0 text-amber-600"
        aria-hidden="true"
      />
    );
  }
  return (
    <CheckCircle2
      className="mt-0.5 size-5 shrink-0 text-emerald-600"
      aria-hidden="true"
    />
  );
}

function HealthCount({
  status,
  count,
}: {
  status: "Red" | "Amber" | "Green";
  count: number;
}) {
  return (
    <article className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
      <div className="flex items-center gap-2">
        <HealthIcon status={status} />
        <span className="text-sm font-semibold text-slate-700">{status}</span>
      </div>
      <span className="text-lg font-bold text-slate-950">{count}</span>
    </article>
  );
}

function healthTone(status: "Red" | "Amber" | "Green") {
  if (status === "Red") return "danger";
  if (status === "Amber") return "warning";
  return "success";
}

function SourceCard({
  icon,
  label,
  table,
}: {
  icon: ReactNode;
  label: string;
  table: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-blue-700">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
      </div>
      <p className="mt-3 font-mono text-xs font-semibold text-slate-900">
        {table}
      </p>
    </article>
  );
}
