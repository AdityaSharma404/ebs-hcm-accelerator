"use client";

import { useState } from "react";
import {
  Check,
  Clipboard,
  Code2,
  Download,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { ebsMockData } from "@/data/ebsMockData";
import { userHookApis, type UserHookPhase } from "@/data/user-hook-apis";
import {
  defaultUserHookRule,
  generateUserHookBundle,
  type UserHookBundle,
} from "@/lib/user-hook-bundle";

type BundleTab = "package" | "registration" | "preprocessor";

const bundleTabs: { id: BundleTab; label: string; filename: string }[] = [
  {
    id: "package",
    label: "Package Spec & Body",
    filename: ".pks + .pkb",
  },
  {
    id: "registration",
    label: "Hook Registration",
    filename: "register_hook.sql",
  },
  {
    id: "preprocessor",
    label: "Pre-processor",
    filename: "hrahkone.sql steps",
  },
];

export function UserHookGenerator() {
  const [apiId, setApiId] = useState(userHookApis[0].id);
  const [phase, setPhase] = useState<UserHookPhase>("AP");
  const [rule, setRule] = useState(defaultUserHookRule);
  const [bundle, setBundle] = useState<UserHookBundle | null>(null);
  const [activeTab, setActiveTab] = useState<BundleTab>("package");
  const [copyMessage, setCopyMessage] = useState("");

  const selectedApi =
    userHookApis.find((api) => api.id === apiId) ?? userHookApis[0];
  const { hooks, sourceTable } = ebsMockData.userHookGenerator;
  const currentCode = bundle
    ? {
        package: bundle.packageSource,
        registration: bundle.registrationScript,
        preprocessor: bundle.preprocessorScript,
      }[activeTab]
    : "";

  function generateBundle() {
    setBundle(generateUserHookBundle(apiId, phase, rule));
    setActiveTab("package");
    setCopyMessage("");
  }

  async function copyCurrentCode() {
    if (!currentCode) return;
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopyMessage("Copied current tab to clipboard.");
    } catch {
      setCopyMessage(
        "Clipboard access was blocked. Select and copy the code manually.",
      );
    }
  }

  function downloadBundle() {
    if (!bundle) return;
    const file = new Blob([bundle.combinedSql], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${bundle.api.packageName.toLowerCase()}_bundle.sql`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const supportedAssignmentRule =
    apiId === "update-emp-asg" &&
    /^\s*(?:block\s+assignment\s+update\s+if\s+)?grade\s+is\s+.+?\s+and\s+location\s+is\s+not\s+.+?\s*[.!]?\s*$/i.test(
      rule,
    );

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
              <Workflow className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Build an API User Hook bundle
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-500">
                Generate a package, instance-aware registration script, and
                pre-processor run steps. Hook callbacks use read-only IN
                parameters; the API hook ID is looked up in the target instance.
              </p>
            </div>
          </div>
          <StatusBadge tone="neutral">Local code generation</StatusBadge>
        </div>

        <div className="grid gap-4 p-5 lg:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
            EBS API
            <select
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setApiId(event.target.value);
                setBundle(null);
                setCopyMessage("");
              }}
              value={apiId}
            >
              {userHookApis.map((api) => (
                <option key={api.id} value={api.id}>
                  {api.label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
            Hook phase
            <select
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                setPhase(event.target.value as UserHookPhase);
                setBundle(null);
                setCopyMessage("");
              }}
              value={phase}
            >
              <option value="BP">Before Process</option>
              <option value="AP">After Process (recommended)</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-slate-700 lg:col-span-2">
            Plain-English validation rule
            <textarea
              className="min-h-20 resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              maxLength={1000}
              onChange={(event) => {
                setRule(event.target.value);
                setBundle(null);
              }}
              value={rule}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-2">
            <div className="flex min-w-0 items-start gap-2 text-xs leading-5">
              {supportedAssignmentRule ? (
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
              ) : (
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
              )}
              <p className={supportedAssignmentRule ? "text-emerald-900" : "text-amber-900"}>
                {supportedAssignmentRule
                  ? "This Grade/Location rule can be generated for UPDATE_EMP_ASG. Location is interpreted as HR_LOCATIONS_ALL.TOWN_OR_CITY."
                  : "This rule/API combination needs manual PL/SQL logic. The bundle will include the rule as a TODO, not claim it is enforced."}
              </p>
            </div>
            <button
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              disabled={!rule.trim()}
              onClick={generateBundle}
              type="button"
            >
              <Code2 className="size-4" aria-hidden="true" />
              Generate Bundle
            </button>
          </div>
          {selectedApi.caution ? (
            <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900 lg:col-span-2">
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {selectedApi.caution}
            </p>
          ) : null}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Generated files
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {bundle
                ? `${bundle.api.label} · ${bundle.phase === "BP" ? "Before Process" : "After Process"}`
                : "Generate a bundle to preview, copy, or download its SQL."}
            </p>
          </div>
          <button
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!bundle}
            onClick={downloadBundle}
            type="button"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download All (.sql)
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 pt-3">
          <div
            aria-label="Generated code tabs"
            className="flex flex-wrap gap-1"
            role="tablist"
          >
            {bundleTabs.map((tab) => (
              <button
                aria-selected={activeTab === tab.id}
                className={`rounded-t-lg border-b-2 px-3 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "border-blue-700 text-blue-800"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
                disabled={!bundle}
                id={`hook-tab-${tab.id}`}
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setCopyMessage("");
                }}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            className="mb-1 inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!bundle}
            onClick={copyCurrentCode}
            type="button"
          >
            {copyMessage.startsWith("Copied") ? (
              <Check className="size-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Clipboard className="size-3.5" aria-hidden="true" />
            )}
            Copy
          </button>
        </div>

        {bundle ? (
          <div
            aria-labelledby={`hook-tab-${activeTab}`}
            className="relative"
            id={`hook-panel-${activeTab}`}
            role="tabpanel"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-4 py-2 text-[11px] text-slate-300">
              <span className="font-mono">
                {activeTab === "package"
                  ? `${bundle.api.packageName}.pks + .pkb`
                  : bundleTabs.find((tab) => tab.id === activeTab)?.filename}
              </span>
              {activeTab === "package" ? (
                <StatusBadge
                  tone={bundle.ruleStatus === "implemented" ? "success" : "warning"}
                >
                  {bundle.ruleStatus === "implemented"
                    ? "Rule translated"
                    : "Manual rule implementation"}
                </StatusBadge>
              ) : null}
            </div>
            <pre className="max-h-[560px] min-h-72 overflow-auto bg-slate-950 p-5 text-xs leading-6 text-slate-100">
              <code>{currentCode}</code>
            </pre>
            {copyMessage ? (
              <p
                aria-live="polite"
                className="border-t border-slate-800 bg-slate-900 px-5 py-2 text-xs text-slate-300"
              >
                {copyMessage}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <Code2
                className="mx-auto size-8 text-slate-300"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Your generated bundle will appear here
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Select an API and phase, review the rule, then generate.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">
              EBS hook setup checks
            </h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-600">
            <li>
              The callback signature uses a read-only subset of API data. The
              pre-processor support scripts on the target instance are the
              final check for available hook parameters and datatypes.
            </li>
            <li>
              Compile the package before registration. Review the registration
              result and pre-processor log; test in a non-production instance.
            </li>
            <li>
              The Grade/Location template checks assignment effective dates,
              grade validity dates, and location inactivity. Confirm your
              organization’s definition of “Location” before deployment.
            </li>
          </ul>
          <a
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
            href={selectedApi.sourceUrl}
            rel="noreferrer"
            target="_blank"
          >
            Verify API signature in ETRM
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <a
            className="ml-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
            href="https://docs.oracle.com/cd/E26401_01/doc.122/e59084/T2650T402390.htm"
            rel="noreferrer"
            target="_blank"
          >
            Oracle API User Hook guide
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </article>

        <aside className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 text-amber-900">
            <ShieldAlert className="size-4" aria-hidden="true" />
            <h2 className="text-sm font-bold">Pre-processor filename</h2>
          </div>
          <p className="mt-3 text-xs leading-5 text-amber-900">
            You requested <code className="font-mono">hrahkgen.sql</code>.
            Oracle’s R12.2 guide documents{" "}
            <code className="font-mono">hrahkone.sql</code> for one API module
            and <code className="font-mono">hrahkall.sql</code> for all modules.
            The generated tab provides the documented single-module steps.
          </p>
          <p className="mt-3 text-[11px] leading-5 text-amber-800">
            The UI generates files locally only. It does not connect to EBS,
            register a hook, or run the pre-processor.
          </p>
        </aside>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">
            Anonymized hook registration fixtures
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Demo metadata only · source table {sourceTable}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Hook</th>
                <th className="px-5 py-3 font-semibold">API</th>
                <th className="px-5 py-3 font-semibold">Phase</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Last run</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hooks.map((hook) => (
                <tr className="text-slate-700" key={hook.name}>
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">
                    {hook.name}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs">{hook.api}</td>
                  <td className="px-5 py-3 text-xs">{hook.phase}</td>
                  <td className="px-5 py-3">
                    <StatusBadge
                      tone={hook.status === "Enabled" ? "success" : "neutral"}
                    >
                      {hook.status}
                    </StatusBadge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-xs">
                    {hook.lastRun}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
