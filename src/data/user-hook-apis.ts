export type UserHookPhase = "BP" | "AP";

export interface UserHookParameter {
  name: string;
  type: "NUMBER" | "DATE" | "VARCHAR2";
}

export interface UserHookApi {
  id: string;
  label: string;
  moduleName: string;
  packageName: string;
  procedureName: string;
  parameters: UserHookParameter[];
  sourceUrl: string;
  caution?: string;
}

export const userHookApis: UserHookApi[] = [
  {
    id: "update-emp-asg",
    label: "HR_ASSIGNMENT_API.UPDATE_EMP_ASG",
    moduleName: "UPDATE_EMP_ASG",
    packageName: "XX_UH_UPDATE_EMP_ASG",
    procedureName: "VALIDATE_ASSIGNMENT_RULE",
    parameters: [
      { name: "p_assignment_id", type: "NUMBER" },
      { name: "p_effective_date", type: "DATE" },
    ],
    sourceUrl:
      "https://etrm.live/etrm-12.2.2/etrm.oracle.com/pls/trm1222/etrm_pnav822a-11.html?c_name=HR_ASSIGNMENT_API&c_owner=APPS&c_type=PACKAGE&c_detail_type=source",
    caution:
      "The R12.2.2 ETRM marks UPDATE_EMP_ASG as an out-of-date, backward-compatible API. Confirm the supported API and hook point in your target patch level before deployment.",
  },
  {
    id: "create-employee",
    label: "HR_EMPLOYEE_API.CREATE_EMPLOYEE",
    moduleName: "CREATE_EMPLOYEE",
    packageName: "XX_UH_CREATE_EMPLOYEE",
    procedureName: "VALIDATE_HIRE_RULE",
    parameters: [
      { name: "p_hire_date", type: "DATE" },
      { name: "p_business_group_id", type: "NUMBER" },
      { name: "p_last_name", type: "VARCHAR2" },
      { name: "p_sex", type: "VARCHAR2" },
    ],
    sourceUrl:
      "https://etrm.live/etrm-12.2.2/etrm.oracle.com/pls/trm1222/etrm_pnav54e8-13.html?c_name=HR_EMPLOYEE_API&c_owner=APPS&c_type=PACKAGE&c_detail_type=source",
  },
  {
    id: "create-person-absence",
    label: "HR_PERSON_ABSENCE_API.CREATE_PERSON_ABSENCE",
    moduleName: "CREATE_PERSON_ABSENCE",
    packageName: "XX_UH_CREATE_ABSENCE",
    procedureName: "VALIDATE_ABSENCE_RULE",
    parameters: [
      { name: "p_effective_date", type: "DATE" },
      { name: "p_person_id", type: "NUMBER" },
      { name: "p_business_group_id", type: "NUMBER" },
      { name: "p_absence_attendance_type_id", type: "NUMBER" },
      { name: "p_date_start", type: "DATE" },
      { name: "p_date_end", type: "DATE" },
    ],
    sourceUrl:
      "https://etrm.live/etrm-12.2.2/etrm.oracle.com/pls/trm1222/etrm_pnav4ea8-17.html?c_name=HR_PERSON_ABSENCE_API&c_owner=APPS&c_type=PACKAGE&c_detail_type=source",
  },
];
