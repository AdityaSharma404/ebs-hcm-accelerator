import { ebsMockData } from "@/data/ebsMockData";
import type { FormulaSample } from "@/data/ebsMockData";

const formulaContexts = [
  "ASSIGNMENT_ID",
  "DATE_EARNED",
  "EFFECTIVE_DATE",
  "PERSON_ID",
  "BUSINESS_GROUP_ID",
  "PAYROLL_ID",
  "LEGISLATIVE_DATA_GROUP_ID",
] as const;

export type LintStatus = "Risk" | "Review" | "Pass" | "Not analyzed";

export interface LintCheck {
  id: string;
  title: string;
  status: LintStatus;
  message: string;
  evidence: string;
}

export interface FormulaFunctionDependency {
  kind: "Formula Function";
  name: string;
  functionId: string | null;
  suppliedArgumentCount: number;
  declaredArgumentCount: number | null;
  signature: string | null;
  packageName: string | null;
  sourceLine: number | null;
  registryStatus: string;
  sourceStatus: string;
}

export interface ValueSetDependency {
  kind: "Value Set";
  name: string;
}

export interface FormulaAnalysis {
  businessLogic: string[];
  contexts: string[];
  dependencies: Array<FormulaFunctionDependency | ValueSetDependency>;
  lintChecks: LintCheck[];
}

export function analyzeFastFormula(
  formulaCode: string,
  plSqlCode: string,
  sample?: FormulaSample,
): FormulaAnalysis {
  const contexts = extractContexts(formulaCode);
  const dependencies = extractDependencies(formulaCode, plSqlCode);

  return {
    businessLogic: deriveBusinessLogic(formulaCode, contexts, dependencies, sample),
    contexts,
    dependencies,
    lintChecks: lintPayrollCode(plSqlCode),
  };
}

function extractContexts(formulaCode: string): string[] {
  const normalized = formulaCode.toUpperCase();
  return formulaContexts.filter((context) =>
    new RegExp(`\\b${context}\\b`).test(normalized),
  );
}

function extractDependencies(
  formulaCode: string,
  plSqlCode: string,
): FormulaAnalysis["dependencies"] {
  const normalizedSql = stripCommentsAndStrings(plSqlCode);
  const declaredFunctions = new Set(
    [...normalizedSql.matchAll(/\bFUNCTION\s+(XX_[A-Z0-9_$#]+)\s*\(/gi)].map(
      (match) => match[1].toUpperCase(),
    ),
  );
  const calledFunctions = [
    ...new Set(
      [...formulaCode.matchAll(/\b(XX_[A-Z0-9_$#]+)\s*\(/gi)].map((match) =>
        match[1].toUpperCase(),
      ),
    ),
  ];
  const registry = ebsMockData.fastFormula.functionRegistry;

  const functionDependencies: FormulaFunctionDependency[] = calledFunctions.map(
    (name) => {
      const record = registry.find((item) => item.name === name);
      const suppliedArgumentCount = getCallArgumentCount(formulaCode, name);
      const sourceContainsFunction = declaredFunctions.has(name);
      const resolvedPackage = sourceContainsFunction
        ? findPackageNameForFunction(normalizedSql, name)
        : record?.packageName ?? null;
      const signatureMatches =
        record && suppliedArgumentCount === record.argumentCount;

      return {
        kind: "Formula Function",
        name,
        functionId: record?.functionId ?? null,
        suppliedArgumentCount,
        declaredArgumentCount: record?.argumentCount ?? null,
        signature: record?.signature ?? null,
        packageName: resolvedPackage,
        sourceLine: record?.sourceLine ?? null,
        registryStatus: record
          ? signatureMatches
            ? "FF_FUNCTIONS fixture match"
            : `Argument count mismatch · expects ${record.argumentCount}`
          : "No FF_FUNCTIONS fixture match",
        sourceStatus: sourceContainsFunction
          ? `Found in pasted ${ebsMockData.fastFormula.plSqlSource}`
          : record
            ? `Fixture ${ebsMockData.fastFormula.plSqlSource} reference`
            : "Not found in pasted package source",
      };
    },
  );

  const valueSetDependencies: ValueSetDependency[] = [
    ...new Set(
      [...formulaCode.matchAll(/\bGET_VALUE_SET\s*\(\s*['"]([^'"]+)['"]/gi)].map(
        (match) => match[1],
      ),
    ),
  ].map((name) => ({ kind: "Value Set", name }));

  return [...functionDependencies, ...valueSetDependencies];
}

function getCallArgumentCount(source: string, functionName: string): number {
  const escapedName = functionName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const call = new RegExp(`\\b${escapedName}\\s*\\(`, "i").exec(source);
  if (!call) return 0;

  const openParen = source.indexOf("(", call.index + call[0].length - 1);
  let depth = 1;
  let argumentCount = 0;
  let hasContent = false;
  let inString = false;

  for (let index = openParen + 1; index < source.length; index += 1) {
    const character = source[index];
    if (character === "'") {
      if (inString && source[index + 1] === "'") {
        index += 1;
        hasContent = true;
        continue;
      }
      inString = !inString;
      hasContent = true;
      continue;
    }
    if (inString) continue;
    if (character === "(") depth += 1;
    if (character === ")") {
      depth -= 1;
      if (depth === 0) return hasContent ? argumentCount + 1 : 0;
    }
    if (depth === 1 && character === ",") argumentCount += 1;
    if (!/\s/.test(character)) hasContent = true;
  }

  return 0;
}

function findPackageNameForFunction(
  source: string,
  functionName: string,
): string | null {
  const escapedName = functionName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const declaration = new RegExp(
    `\\bFUNCTION\\s+${escapedName}\\s*\\(`,
    "i",
  ).exec(source);
  if (!declaration) return null;

  const packageDeclarations = [
    ...source
      .slice(0, declaration.index)
      .matchAll(
        /\bPACKAGE(?:\s+BODY)?\s+(?:[A-Z0-9_$#]+\.)?([A-Z0-9_$#]+)\b/gi,
      ),
  ];
  return packageDeclarations.at(-1)?.[1]?.toUpperCase() ?? null;
}

function deriveBusinessLogic(
  formulaCode: string,
  contexts: string[],
  dependencies: FormulaAnalysis["dependencies"],
  sample?: FormulaSample,
): string[] {
  if (sample?.formulaCode.trim() === formulaCode.trim()) {
    return [...sample.businessLogic];
  }

  const logic: string[] = [];
  const inputs = /\bINPUTS?\s+ARE\s+([^\r\n]+)/i.exec(formulaCode)?.[1]?.trim();
  const defaults = [
    ...formulaCode.matchAll(
      /\bDEFAULT\s+FOR\s+([A-Z0-9_$#]+)\s+IS\s+([^\r\n]+)/gi,
    ),
  ];
  const calls = dependencies
    .filter(
      (dependency): dependency is FormulaFunctionDependency =>
        dependency.kind === "Formula Function",
    )
    .map((dependency) => dependency.name);
  const valueSets = dependencies
    .filter(
      (dependency): dependency is ValueSetDependency =>
        dependency.kind === "Value Set",
    )
    .map((dependency) => dependency.name);
  const returnExpression = /\bRETURN\b([\s\S]*)/i.exec(formulaCode)?.[1]
    ?.trim()
    .replace(/;\s*$/, "");

  if (inputs) logic.push(`Accepts these formula input(s): ${inputs}.`);
  if (defaults.length) {
    logic.push(
      `Applies default values for ${defaults.map((match) => match[1]).join(", ")} when no value is supplied.`,
    );
  }
  if (contexts.length) {
    logic.push(`Uses EBS context(s): ${contexts.join(", ")}.`);
  }
  if (calls.length) {
    logic.push(`Calls Formula Function(s): ${calls.join(", ")}.`);
  }
  if (valueSets.length) {
    logic.push(`Looks up Value Set(s): ${valueSets.join(", ")}.`);
  }
  if (returnExpression) {
    logic.push(`Returns a result based on: ${returnExpression}.`);
  } else if (formulaCode.trim()) {
    logic.push("No RETURN expression was detected; confirm the formula source.");
  }
  if (!logic.length) {
    logic.push("Paste FastFormula source and analyze it to see a logic summary.");
  }

  return logic;
}

function lintPayrollCode(plSqlCode: string): LintCheck[] {
  if (!plSqlCode.trim()) {
    return [
      {
        id: "effective-date",
        title: "Effective-date filters",
        status: "Not analyzed",
        message: "Paste PL/SQL source to check date-effective table queries.",
        evidence: "No PL/SQL supplied",
      },
      {
        id: "transaction-control",
        title: "Transaction control",
        status: "Not analyzed",
        message: "Paste PL/SQL source to check for COMMIT or ROLLBACK.",
        evidence: "No PL/SQL supplied",
      },
      {
        id: "no-data-found",
        title: "NO_DATA_FOUND handling",
        status: "Not analyzed",
        message: "Paste PL/SQL source to inspect SELECT INTO exception handling.",
        evidence: "No PL/SQL supplied",
      },
    ];
  }

  const source = stripCommentsAndStrings(plSqlCode);
  const tableReferences = [
    ...source.matchAll(/\b((?:PER|PAY|FF|HR|HXC)_[A-Z0-9_$#]+_F)\b/gi),
  ];
  const effectiveDatedTables = [
    ...new Set(tableReferences.map((match) => match[1].toUpperCase())),
  ];
  const sourceUpper = source.toUpperCase();
  const statementsMissingStartDate = [
    ...new Set(
      tableReferences
        .filter((match) => {
          const tablePosition = match.index ?? 0;
          const selectPosition = sourceUpper.lastIndexOf("SELECT", tablePosition);
          const statementEnd = source.indexOf(";", tablePosition);
          const statement = source.slice(
            Math.max(0, selectPosition),
            statementEnd < 0 ? source.length : statementEnd,
          );
          return !/\b(?:WHERE|AND|OR)\b[^;]*?\b(?:[A-Z0-9_$#]+\.)?EFFECTIVE_START_DATE\s*(?:<=|>=|=|<|>|BETWEEN)\s*/i.test(
            statement,
          );
        })
        .map((match) => match[1].toUpperCase()),
    ),
  ];

  const transactionStatements = [
    ...new Set(
      [...source.matchAll(/\b(COMMIT|ROLLBACK)\b(?:\s+WORK)?\s*;?/gi)].map(
        (match) => match[1].toUpperCase(),
      ),
    ),
  ];
  const hasSelectInto = /\bSELECT\b[\s\S]*?\bINTO\b/i.test(source);
  const hasNoDataFoundHandler = /\bWHEN\s+NO_DATA_FOUND\b/i.test(source);

  return [
    {
      id: "effective-date",
      title: "EFFECTIVE_START_DATE filters",
      status: effectiveDatedTables.length
        ? statementsMissingStartDate.length
          ? "Risk"
          : "Pass"
        : "Pass",
      message: effectiveDatedTables.length
        ? statementsMissingStartDate.length
          ? "Date-effective table query found without an EFFECTIVE_START_DATE predicate."
          : "Detected date-effective table queries with an EFFECTIVE_START_DATE predicate."
        : "No supported date-effective _F table references detected.",
      evidence: effectiveDatedTables.length
        ? statementsMissingStartDate.length
          ? `Review: ${statementsMissingStartDate.join(", ")}`
          : effectiveDatedTables.join(", ")
        : "No PER_, PAY_, FF_, HR_, or HXC_ *_F table detected",
    },
    {
      id: "transaction-control",
      title: "COMMIT / ROLLBACK statements",
      status: transactionStatements.length ? "Risk" : "Pass",
      message: transactionStatements.length
        ? "Transaction control inside a payroll Formula Function can interfere with the caller's transaction."
        : "No COMMIT or ROLLBACK statement detected.",
      evidence: transactionStatements.length
        ? transactionStatements.join(", ")
        : "No transaction-control statements found",
    },
    {
      id: "no-data-found",
      title: "NO_DATA_FOUND handling",
      status: hasSelectInto && !hasNoDataFoundHandler ? "Review" : "Pass",
      message:
        hasSelectInto && !hasNoDataFoundHandler
          ? "SELECT INTO is present without an explicit WHEN NO_DATA_FOUND handler."
          : hasSelectInto
            ? "An explicit WHEN NO_DATA_FOUND handler is present."
            : "No SELECT INTO statement requiring this check was detected.",
      evidence: hasSelectInto
        ? hasNoDataFoundHandler
          ? "WHEN NO_DATA_FOUND detected"
          : "SELECT INTO detected; no explicit handler found"
        : "No SELECT INTO found",
    },
  ];
}

function stripCommentsAndStrings(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--[^\r\n]*/g, " ")
    .replace(/'(?:''|[^'])*'/g, "''");
}
