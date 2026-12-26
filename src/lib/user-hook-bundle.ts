import {
  userHookApis,
  type UserHookApi,
  type UserHookParameter,
  type UserHookPhase,
} from "@/data/user-hook-apis";

export interface UserHookBundle {
  api: UserHookApi;
  phase: UserHookPhase;
  packageSource: string;
  registrationScript: string;
  preprocessorScript: string;
  combinedSql: string;
  ruleStatus: "implemented" | "manual";
}

const defaultRule =
  "Block assignment update if Grade is M5 and Location is not Pune";

function formatParameters(parameters: UserHookParameter[]) {
  return parameters
    .map((parameter) => `    ${parameter.name} IN ${parameter.type}`)
    .join(",\n");
}

function asSqlLiteral(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

function asSqlComments(value: string) {
  return value
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => `  -- ${line}`)
    .join("\n");
}

function assignmentRule(rule: string) {
  const match =
    /^\s*(?:block\s+assignment\s+update\s+if\s+)?grade\s+is\s+(.+?)\s+and\s+location\s+is\s+not\s+(.+?)\s*[.!]?\s*$/i.exec(
      rule,
    );

  if (!match) return null;
  return { grade: match[1].trim(), location: match[2].trim() };
}

function packageSource(
  api: UserHookApi,
  rule: string,
  ruleStatus: UserHookBundle["ruleStatus"],
) {
  const parameters = formatParameters(api.parameters);
  const ruleComment = asSqlComments(rule);
  const translatedRule =
    api.id === "update-emp-asg" && ruleStatus === "implemented"
      ? assignmentRule(rule)
      : null;

  const declarations = translatedRule
    ? `  l_grade_name per_grades.name%TYPE;
  l_location_town hr_locations_all.town_or_city%TYPE;
`
    : "";
  const implementation = translatedRule
    ? `  SELECT grade.name, location.town_or_city
    INTO l_grade_name, l_location_town
    FROM per_all_assignments_f assignment
    LEFT JOIN per_grades grade
      ON grade.grade_id = assignment.grade_id
     AND grade.date_from <= p_effective_date
     AND (grade.date_to IS NULL OR grade.date_to >= p_effective_date)
    LEFT JOIN hr_locations_all location
      ON location.location_id = assignment.location_id
     AND (location.inactive_date IS NULL OR location.inactive_date >= p_effective_date)
   WHERE assignment.assignment_id = p_assignment_id
     AND assignment.effective_start_date <= p_effective_date
     AND assignment.effective_end_date >= p_effective_date;

  IF UPPER(TRIM(l_grade_name)) = UPPER(${asSqlLiteral(translatedRule.grade)})
     AND UPPER(TRIM(NVL(l_location_town, ' '))) <>
         UPPER(${asSqlLiteral(translatedRule.location)}) THEN
    DBMS_STANDARD.RAISE_APPLICATION_ERROR(
      num => -20999,
      msg => ${asSqlLiteral(
        `Assignments with grade ${translatedRule.grade} must be at ${translatedRule.location}.`,
      )}
    );
  END IF;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_STANDARD.RAISE_APPLICATION_ERROR(
      num => -20998,
      msg => 'Assignment not found for the supplied effective date.'
    );
`
    : `  -- Business rule supplied for this API:
${ruleComment}
  -- TODO: Implement and validate this rule using the available hook inputs.
  NULL;
`;

  return `-- Hook callback inputs are read-only IN parameters.
-- Verify this signature against the API User Hook Support Scripts on the target instance.
CREATE OR REPLACE PACKAGE ${api.packageName} AS
  PROCEDURE ${api.procedureName}
  (
${parameters}
  );
END ${api.packageName};
/

CREATE OR REPLACE PACKAGE BODY ${api.packageName} AS
  PROCEDURE ${api.procedureName}
  (
${parameters}
  ) IS
${declarations}  BEGIN
${implementation}  END ${api.procedureName};
END ${api.packageName};
/
`;
}

function registrationScript(
  api: UserHookApi,
  phase: UserHookPhase,
) {
  const phaseLabel = phase === "BP" ? "Before Process" : "After Process";

  return `-- Register ${api.packageName}.${api.procedureName} at the ${phaseLabel} hook.
-- Hook point IDs are resolved per instance; do not hard-code API_HOOK_ID values.
DECLARE
  l_api_hook_id NUMBER;
  l_api_hook_call_id NUMBER;
  l_object_version_number NUMBER;
BEGIN
  SELECT hook.api_hook_id
    INTO l_api_hook_id
    FROM hr_api_hooks hook
    JOIN hr_api_modules module
      ON module.api_module_id = hook.api_module_id
   WHERE module.api_module_type = 'BP'
     AND module.module_name = '${api.moduleName}'
     AND hook.api_hook_type = '${phase}';

  hr_api_hook_call_api.create_api_hook_call
    (p_validate              => FALSE
    ,p_effective_date        => TRUNC(SYSDATE)
    ,p_api_hook_id           => l_api_hook_id
    ,p_api_hook_call_type    => 'PP'
    ,p_sequence              => 3000
    ,p_enabled_flag          => 'Y'
    ,p_call_package          => '${api.packageName}'
    ,p_call_procedure        => '${api.procedureName}'
    ,p_api_hook_call_id      => l_api_hook_call_id
    ,p_object_version_number => l_object_version_number
    );

  COMMIT;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_STANDARD.RAISE_APPLICATION_ERROR(
      num => -20997,
      msg => 'API hook not found. Confirm this API and phase are supported in the target EBS instance.'
    );
END;
/
`;
}

function preprocessorScript(api: UserHookApi) {
  return `-- Oracle EBS R12.2 supplies hrahkone.sql for one API module.
-- The documented scripts are hrahkone.sql (one module) and hrahkall.sql (all modules).
-- hrahkgen.sql is not the documented R12.2 script name.
--
-- Run the supplied script from SQL*Plus on the EBS apps tier. It is located in
-- $PER_TOP/admin/sql. When prompted, enter the API_MODULE_ID returned below.

SELECT api_module_id
  FROM hr_api_modules
 WHERE api_module_type = 'BP'
   AND module_name = '${api.moduleName}';

-- Then run the delivered $PER_TOP/admin/sql/hrahkone.sql script and provide
-- the API_MODULE_ID above when prompted. Review its log for invalid calls.
`;
}

export function generateUserHookBundle(
  apiId: string,
  phase: UserHookPhase,
  rule: string,
): UserHookBundle {
  const api = userHookApis.find((item) => item.id === apiId);
  if (!api) throw new Error(`Unsupported EBS API selection: ${apiId}`);

  const translatedRule = api.id === "update-emp-asg" && assignmentRule(rule);
  const ruleStatus = translatedRule ? "implemented" : "manual";
  const sources = packageSource(api, rule, ruleStatus);
  const registration = registrationScript(api, phase);
  const preprocessor = preprocessorScript(api);
  const combinedSql = `SET DEFINE OFF;
-- Generated Oracle EBS R12.2 User Hook bundle.
-- Compile the package, review the registration, then run the supplied pre-processor.
-- Oracle references:
-- ${api.sourceUrl}
-- https://docs.oracle.com/cd/E26401_01/doc.122/e59084/T2650T402390.htm

${sources}
${registration}
${preprocessor}
`;

  return {
    api,
    phase,
    packageSource: sources,
    registrationScript: registration,
    preprocessorScript: preprocessor,
    combinedSql,
    ruleStatus,
  };
}

export const defaultUserHookRule = defaultRule;
