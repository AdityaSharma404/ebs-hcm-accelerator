"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  ClipboardCheck,
  Database,
  Eye,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { DateTrackAuditor } from "@/components/modules/datetrack-auditor";
import { FastFormulaXray } from "@/components/modules/fastformula-xray";
import { PrePayrollCockpit } from "@/components/modules/pre-payroll-cockpit";
import { UserHookGenerator } from "@/components/modules/user-hook-generator";
import { systemProfile, type EbsModuleId } from "@/data/ebsMockData";

const navigation: {
  id: EbsModuleId;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "fastFormula",
    label: "FastFormula X-Ray",
    description:
      "Review formula logic, linked functions, value sets, and sample analysis findings.",
    icon: Eye,
  },
  {
    id: "userHookGenerator",
    label: "User Hook Generator",
    description:
      "Generate and review modular PL/SQL API hook bundles for EBS R12.2.",
    icon: Workflow,
  },
  {
    id: "prePayroll",
    label: "Pre-Payroll Cockpit",
    description:
      "Review payroll risk KPIs and translate sample process errors into guided EBS checks.",
    icon: ClipboardCheck,
  },
  {
    id: "dateTrack",
    label: "DateTrack Auditor",
    description:
      "Run sample supervisor and assignment-overlap checks, then review DateTrack slices.",
    icon: CalendarDays,
  },
];

const modulePanels: Record<EbsModuleId, ReactNode> = {
  fastFormula: <FastFormulaXray />,
  userHookGenerator: <UserHookGenerator />,
  prePayroll: <PrePayrollCockpit />,
  dateTrack: <DateTrackAuditor />,
};

export function AcceleratorShell() {
  const [activeModule, setActiveModule] =
    useState<EbsModuleId>("fastFormula");
  const activeItem =
    navigation.find((item) => item.id === activeModule) ?? navigation[0];

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:flex md:min-h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="hidden h-[76px] items-center gap-3 border-b border-slate-100 px-5 md:flex">
          <span className="grid size-9 place-items-center rounded-lg bg-blue-700 text-white">
            <Database className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">HCM Accelerator</p>
            <p className="text-[11px] text-slate-500">R12.2 workbench</p>
          </div>
        </div>

        <div className="px-4 pb-1 pt-4 md:px-3 md:pt-6">
          <p className="hidden px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 md:block">
            HCM modules
          </p>
          <nav
            aria-label="HCM modules"
            className="flex gap-1 overflow-x-auto pb-3 md:block md:space-y-1 md:overflow-visible md:pb-0"
          >
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeModule;
              return (
                <button
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-10 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors md:w-full ${
                    isActive
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  type="button"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto hidden p-4 md:block">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-bold text-blue-900">Demo workspace</p>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              All records are anonymized fixtures. No EBS connection is active.
            </p>
          </div>
          <p className="px-1 pt-4 text-[10px] text-slate-400">
            Modular HCM starter · build 0.1
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 bg-[#0F172A] px-4 py-3 text-white sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-bold sm:text-base">
              Oracle E-Business Suite
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              HCM Accelerator <span className="px-1 text-slate-500">/</span>{" "}
              {systemProfile.release}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-600 px-3 py-1.5 text-[11px] font-semibold text-slate-200 sm:inline-flex">
              <Database className="size-3.5" aria-hidden="true" />
              MOCK DATA
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              PII Masking: {systemProfile.piiMasking}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-700">
                HCM TOOLKIT <span className="px-1 text-slate-300">/</span>{" "}
                R12.2 SAMPLE
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {activeItem.label}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                {activeItem.description}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
              <span className="size-2 rounded-full bg-emerald-500" />
              Standalone sample workspace
            </span>
          </div>

          <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            <p>
              Demo data only. Person numbers are synthetic, PII masking is
              enabled, and all module results are illustrative—not connected to
              an EBS instance.
            </p>
          </div>

          {modulePanels[activeModule]}
        </main>
      </div>
    </div>
  );
}
