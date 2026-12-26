"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Braces,
  CircleCheck,
  CircleHelp,
  CircleX,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import { ebsMockData } from "@/data/ebsMockData";
import {
  analyzeFastFormula,
  type FormulaAnalysis,
  type FormulaFunctionDependency,
} from "@/lib/fastformula-analyzer";
import { StatusBadge } from "@/components/ui/status-badge";

const formulaSamples = ebsMockData.fastFormula.samples;
const defaultSample = formulaSamples[0];

export function FastFormulaXray() {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    defaultSample.id,
  );
  const [formulaCode, setFormulaCode] = useState<string>(defaultSample.formulaCode);
  const [plSqlCode, setPlSqlCode] = useState<string>(defaultSample.plSqlCode);
  const [analysis, setAnalysis] = useState<FormulaAnalysis>(() =>
    analyzeFastFormula(defaultSample.formulaCode, defaultSample.plSqlCode, defaultSample),
  );
  const [sourceChanged, setSourceChanged] = useState(false);

  function chooseSample(sampleId: string) {
    setSelectedSampleId(sampleId);
    setSourceChanged(false);

    if (sampleId === "custom") {
      setFormulaCode("");
      setPlSqlCode("");
      setAnalysis(analyzeFastFormula("", ""));
      return;
    }

    const sample = formulaSamples.find((item) => item.id === sampleId);
    if (!sample) return;
    setFormulaCode(sample.formulaCode);
    setPlSqlCode(sample.plSqlCode);
    setAnalysis(analyzeFastFormula(sample.formulaCode, sample.plSqlCode, sample));
  }

  function analyzeSource() {
    if (!formulaCode.trim() && !plSqlCode.trim()) return;
    const sample = formulaSamples.find(
      (item) =>
        item.id === selectedSampleId &&
        item.formulaCode.trim() === formulaCode.trim(),
    );
    setAnalysis(analyzeFastFormula(formulaCode, plSqlCode, sample));
    setSourceChanged(false);
  }

  function updateFormulaCode(value: string) {
    setSelectedSampleId("custom");
    setFormulaCode(value);
    setSourceChanged(true);
  }

  function updatePlSqlCode(value: string) {
    setSelectedSampleId("custom");
    setPlSqlCode(value);
    setSourceChanged(true);
  }

  const flaggedChecks = analysis.lintChecks.filter(
    (check) => check.status === "Risk" || check.status === "Review",
  ).length;

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Formula source
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose a sample or paste FastFormula and its related PL/SQL
              package source.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Local static analysis
          </span>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="grid w-full max-w-lg gap-1.5 text-xs font-semibold text-slate-700">
              Sample FastFormula
              <select
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                onChange={(event) => chooseSample(event.target.value)}
                value={selectedSampleId}
              >
                <option value="custom">Custom — paste your own code</option>
                {formulaSamples.map((sample) => (
                  <option key={sample.id} value={sample.id}>
                    {sample.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              disabled={!formulaCode.trim() && !plSqlCode.trim()}
              onClick={analyzeSource}
              type="button"
            >
              <ScanSearch className="size-4" aria-hidden="true" />
              Analyze
            </button>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
              FastFormula code
              <textarea
                autoCapitalize="off"
                autoComplete="off"
                className="min-h-56 resize-y rounded-lg border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                maxLength={20000}
                onChange={(event) => updateFormulaCode(event.target.value)}
                placeholder="Paste FastFormula source here…"
                spellCheck={false}
                value={formulaCode}
              />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
              Related PL/SQL package source
              <textarea
                autoCapitalize="off"
                autoComplete="off"
                className="min-h-56 resize-y rounded-lg border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                maxLength={30000}
                onChange={(event) => updatePlSqlCode(event.target.value)}
                placeholder="Paste the Formula Function package code here…"
                spellCheck={false}
                value={plSqlCode}
              />
            </label>
          </div>
          <p className="text-[11px] leading-5 text-slate-500">
            Source stays in this browser session. Do not paste production
            employee data, credentials, or confidential code into an
            unapproved environment.
          </p>
        </div>
      </section>

      {sourceChanged ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Source changed. Select <strong>Analyze</strong> to refresh the output
          panels.
        </p>
      ) : null}

      <section
        aria-labelledby="business-logic-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <PanelHeading
          icon={<Braces className="size-4 text-blue-700" aria-hidden="true" />}
          eyebrow="OUTPUT 01"
          title="Plain-English Business Logic"
          headingId="business-logic-heading"
        />
        {analysis.businessLogic.length ? (
          <ol className="mt-4 grid gap-3 md:grid-cols-2">
            {analysis.businessLogic.map((step, index) => (
              <li
                className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700"
                key={`${index}-${step}`}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            Analyze source to generate a business-logic summary.
          </p>
        )}
        <p className="mt-3 text-[11px] text-slate-500">
          The summary is rule-based and may not capture every FastFormula
          semantic.
        </p>
      </section>

      <section
        aria-labelledby="dependency-map-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <PanelHeading
          icon={
            <ScanSearch className="size-4 text-blue-700" aria-hidden="true" />
          }
          eyebrow="OUTPUT 02"
          title="Dependency Map"
          headingId="dependency-map-heading"
        />

        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-700">Contexts</p>
          {analysis.contexts.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {analysis.contexts.map((context) => (
                <code
                  className="rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 font-mono text-xs font-semibold text-blue-800"
                  key={context}
                >
                  {context}
                </code>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No recognized EBS contexts found in the formula source.
            </p>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {analysis.dependencies.filter(
            (dependency) => dependency.kind === "Formula Function",
          ).length ? (
            analysis.dependencies
              .filter(
                (dependency): dependency is FormulaFunctionDependency =>
                  dependency.kind === "Formula Function",
              )
              .map((dependency) => (
                <FunctionDependencyRow
                  dependency={dependency}
                  key={dependency.name}
                />
              ))
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
              No custom XX_ Formula Function calls were detected.
            </p>
          )}
        </div>

        {analysis.dependencies.some(
          (dependency) => dependency.kind === "Value Set",
        ) ? (
          <div className="mt-4 rounded-lg border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-700">
              Value Set references
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {analysis.dependencies
                .filter((dependency) => dependency.kind === "Value Set")
                .map((dependency) => (
                  <code
                    className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700"
                    key={dependency.name}
                  >
                    {dependency.name}
                  </code>
                ))}
            </div>
          </div>
        ) : null}
      </section>

      <section
        aria-labelledby="safety-linter-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <PanelHeading
            icon={
              <AlertTriangle
                className="size-4 text-amber-600"
                aria-hidden="true"
              />
            }
            eyebrow="OUTPUT 03"
            title="Payroll Safety Linter"
            headingId="safety-linter-heading"
          />
          <StatusBadge tone={flaggedChecks ? "warning" : "success"}>
            {flaggedChecks} item{flaggedChecks === 1 ? "" : "s"} to review
          </StatusBadge>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {analysis.lintChecks.map((check) => (
            <LintCard check={check} key={check.id} />
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-5 text-slate-500">
          Static heuristics only. This linter does not compile PL/SQL or replace
          an EBS payroll validation.
        </p>
      </section>
    </div>
  );
}

function PanelHeading({
  icon,
  eyebrow,
  title,
  headingId,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  headingId: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-lg bg-slate-100">
        {icon}
      </span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          {eyebrow}
        </p>
        <h2
          className="mt-0.5 text-sm font-bold text-slate-900"
          id={headingId}
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

function FunctionDependencyRow({
  dependency,
}: {
  dependency: FormulaFunctionDependency;
}) {
  const signatureMismatch = dependency.registryStatus.startsWith(
    "Argument count mismatch",
  );

  return (
    <article className="rounded-lg border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-bold text-slate-900">
            {dependency.name}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Formula call · {dependency.suppliedArgumentCount} argument
            {dependency.suppliedArgumentCount === 1 ? "" : "s"}
          </p>
        </div>
        <StatusBadge tone={signatureMismatch ? "warning" : "success"}>
          {dependency.registryStatus}
        </StatusBadge>
      </div>

      <div className="mt-4 grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr_auto_1.2fr]">
        <DependencyNode
          label="FastFormula"
          value={dependency.name}
          detail="Function call"
        />
        <ArrowRight className="hidden size-4 self-center text-slate-400 md:block" aria-hidden="true" />
        <DependencyNode
          label={ebsMockData.fastFormula.functionSourceTable}
          value={dependency.functionId ?? "No fixture match"}
          detail={
            dependency.signature ??
            "No signature available in the local function registry."
          }
        />
        <ArrowRight className="hidden size-4 self-center text-slate-400 md:block" aria-hidden="true" />
        <DependencyNode
          label={ebsMockData.fastFormula.plSqlSource}
          value={dependency.packageName ?? "Package not resolved"}
          detail={`${dependency.sourceStatus}${dependency.sourceLine ? ` · sample line ${dependency.sourceLine}` : ""}`}
        />
      </div>
    </article>
  );
}

function DependencyNode({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="min-w-0 rounded-md bg-slate-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words font-mono text-xs font-semibold text-slate-800">
        {value}
      </p>
      <p className="mt-1 break-words text-[11px] leading-4 text-slate-500">
        {detail}
      </p>
    </div>
  );
}

function LintCard({ check }: { check: FormulaAnalysis["lintChecks"][number] }) {
  const tone: "danger" | "warning" | "success" | "neutral" =
    check.status === "Risk"
      ? "danger"
      : check.status === "Review"
        ? "warning"
        : check.status === "Pass"
          ? "success"
          : "neutral";
  const Icon =
    check.status === "Risk"
      ? CircleX
      : check.status === "Review"
        ? AlertTriangle
        : check.status === "Pass"
          ? CircleCheck
          : CircleHelp;

  return (
    <article className="rounded-lg border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-bold text-slate-900">{check.title}</h3>
        <StatusBadge tone={tone}>
          <span className="inline-flex items-center gap-1">
            <Icon className="size-3" aria-hidden="true" />
            {check.status}
          </span>
        </StatusBadge>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-600">{check.message}</p>
      <p className="mt-2 break-words font-mono text-[10px] leading-4 text-slate-500">
        {check.evidence}
      </p>
    </article>
  );
}
