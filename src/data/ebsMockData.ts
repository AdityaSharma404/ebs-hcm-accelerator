export type FindingSeverity = "Critical" | "High" | "Medium" | "Low";

export const systemProfile = {
  release: "Oracle EBS R12.2",
  environment: "Anonymized demo fixtures",
  piiMasking: "ON",
} as const;

export const ebsMockData = {
  fastFormula: {
    sourceTable: "FF_FORMULAS_F",
    functionSourceTable: "FF_FUNCTIONS",
    plSqlSource: "DBA_SOURCE",
    functionRegistry: [
      {
        name: "XX_IN_HOUSING_ALLOWANCE_FACTOR",
        functionId: "74201",
        argumentCount: 2,
        signature: "P_ASSIGNMENT_ID IN NUMBER, P_DATE_EARNED IN DATE",
        packageName: "XX_IN_HOUSING_ALLOWANCE_PKG",
        sourceLine: 112,
      },
      {
        name: "XX_GET_DAILY_RATE",
        functionId: "61023",
        argumentCount: 3,
        signature:
          "P_ASSIGNMENT_ID IN NUMBER, P_DATE_EARNED IN DATE, P_BUSINESS_GROUP_ID IN NUMBER",
        packageName: "XX_HCM_PAYROLL_UTIL_PKG",
        sourceLine: 284,
      },
    ],
    samples: [
      {
        id: "xx-in-housing-allowance-calc",
        label: "XX_IN_HOUSING_ALLOWANCE_CALC — India Housing Allowance",
        name: "XX_IN_HOUSING_ALLOWANCE_CALC",
        formulaType: "Payroll Calculation",
        businessLogic: [
          "Start with the base-pay amount supplied to the formula.",
          "Use the assignment and earned-date contexts to request a housing allowance factor from a Formula Function.",
          "Return base pay multiplied by that factor.",
        ],
        formulaCode: `DEFAULT FOR BASE_PAY IS 0
INPUTS ARE BASE_PAY (NUMBER)

l_allowance_factor = XX_IN_HOUSING_ALLOWANCE_FACTOR(
  ASSIGNMENT_ID,
  DATE_EARNED
)

RETURN BASE_PAY * l_allowance_factor`,
        plSqlCode: `CREATE OR REPLACE PACKAGE BODY XX_IN_HOUSING_ALLOWANCE_PKG AS
  FUNCTION XX_IN_HOUSING_ALLOWANCE_FACTOR (
    p_assignment_id IN NUMBER,
    p_date_earned   IN DATE
  ) RETURN NUMBER IS
    l_factor NUMBER;
  BEGIN
    SELECT NVL(paa.attribute5, 0)
      INTO l_factor
      FROM PER_ALL_ASSIGNMENTS_F paa
     WHERE paa.assignment_id = p_assignment_id;

    COMMIT;
    RETURN l_factor;
  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK;
      RAISE;
  END XX_IN_HOUSING_ALLOWANCE_FACTOR;
END XX_IN_HOUSING_ALLOWANCE_PKG;
/`,
      },
      {
        id: "xx-hcm-regular-pay",
        label: "XX_HCM_REGULAR_PAY — Regular Pay",
        name: "XX_HCM_REGULAR_PAY",
        formulaType: "Payroll Calculation",
        businessLogic: [
          "Default hours worked to zero when no value is supplied.",
          "Request the daily rate for the assignment and date earned.",
          "Return hours worked multiplied by the daily rate. The sample also looks up a grade band, but does not use it in the returned calculation.",
        ],
        formulaCode: `DEFAULT FOR HOURS_WORKED IS 0
INPUTS ARE HOURS_WORKED (NUMBER)

l_daily_rate = XX_GET_DAILY_RATE(
  ASSIGNMENT_ID,
  DATE_EARNED
)
l_grade_band = GET_VALUE_SET(
  'XX_HCM_GRADE_BAND_VS',
  'PERSON_ID=' || TO_CHAR(PERSON_ID)
)

RETURN HOURS_WORKED * l_daily_rate`,
        plSqlCode: `CREATE OR REPLACE PACKAGE BODY XX_HCM_PAYROLL_UTIL_PKG AS
  FUNCTION XX_GET_DAILY_RATE (
    p_assignment_id     IN NUMBER,
    p_date_earned       IN DATE,
    p_business_group_id IN NUMBER
  ) RETURN NUMBER IS
    l_daily_rate NUMBER;
  BEGIN
    SELECT NVL(paf.normal_hours, 0)
      INTO l_daily_rate
      FROM PER_ALL_ASSIGNMENTS_F paf
     WHERE paf.assignment_id = p_assignment_id
       AND paf.business_group_id = p_business_group_id
       AND paf.effective_start_date <= p_date_earned
       AND paf.effective_end_date >= p_date_earned;

    RETURN l_daily_rate;
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      RETURN 0;
  END XX_GET_DAILY_RATE;
END XX_HCM_PAYROLL_UTIL_PKG;
/`,
      },
    ],
  },
  userHookGenerator: {
    sourceTable: "HR_API_HOOK_CALLS",
    hooks: [
      {
        name: "XX_HR_ASG_AUDIT_HOOK",
        api: "HR_ASSIGNMENT_API.UPDATE_EMP_ASG",
        phase: "After Process",
        status: "Enabled",
        lastRun: "26-Dec-2026 08:17",
        result: "Completed",
      },
      {
        name: "XX_HR_PERSON_SYNC_HOOK",
        api: "HR_PERSON_API.UPDATE_PERSON",
        phase: "Before Process",
        status: "Enabled",
        lastRun: "26-Dec-2026 08:09",
        result: "Review required",
      },
      {
        name: "XX_HR_LOCATION_VALIDATION",
        api: "HR_LOCATION_API.UPDATE_LOCATION",
        phase: "Before Process",
        status: "Disabled",
        lastRun: "25-Dec-2026 16:32",
        result: "Not executed",
      },
    ],
    sample: `PROCEDURE xx_hr_asg_audit_hook
  (p_assignment_id IN NUMBER,
   p_effective_date IN DATE) IS
BEGIN
  -- Demo starter only: add reviewed, non-blocking logic here.
  NULL;
END xx_hr_asg_audit_hook;`,
    note:
      "Illustrative hook metadata only. Verify supported hook points, API signatures, and deployment steps against the target R12.2 patch level.",
  },
  prePayroll: {
    sourceTable: "PAY_MESSAGE_LINES",
    runName: "HCM_PREPAYROLL_DEMO_2026_12_26",
    payroll: "US Biweekly Payroll (sample)",
    period: "14-Dec-2026 to 27-Dec-2026",
    startedAt: "26-Dec-2026 09:15",
    kpis: [
      {
        id: "missing-bank-details",
        label: "Missing Bank Details in PAY_PERSONAL_PAYMENT_METHODS_F",
        count: 3,
        unit: "employees",
        detail: "Payment method or bank details need review.",
      },
      {
        id: "terminated-recurring-elements",
        label: "Terminated Employees with Active Recurring Elements",
        count: 2,
        unit: "employees",
        detail: "Review recurring entries after termination.",
      },
      {
        id: "unapproved-timecards",
        label: "Unapproved OTL Timecards",
        count: 7,
        unit: "timecards",
        detail: "Open timecards have not completed approval.",
      },
      {
        id: "errored-payroll-actions",
        label: "Errored Payroll Actions",
        count: 2,
        unit: "actions",
        detail: "Errored actions in the sample payroll run.",
      },
    ],
    counts: {
      processed: 1248,
      review: 7,
      errors: 2,
    },
    messages: [
      {
        personNumber: "EBS-10482",
        process: "Payroll prepayments",
        code: "APP-PAY-51118",
        summary: "Payment method is not valid for the effective payroll date.",
        severity: "High" as const,
        sourceTable: "PAY_MESSAGE_LINES",
      },
      {
        personNumber: "EBS-20917",
        process: "Assignment validation",
        code: "HR_6881_HRPROC_ORA_ERR",
        summary:
          "A date-effective assignment record could not be validated; inspect the related process log.",
        severity: "Critical" as const,
        sourceTable: "PAY_MESSAGE_LINES",
      },
      {
        personNumber: "EBS-31605",
        process: "Element entries",
        code: "No error code",
        summary:
          "An element entry overlaps another effective-dated entry for the same assignment.",
        severity: "Medium" as const,
        sourceTable: "PAY_MESSAGE_LINES",
      },
    ],
    errorTranslations: [
      {
        code: "APP-PAY-51118",
        title: "Payment method is not valid for the payroll date",
        rootCause:
          "The employee does not have a personal payment method that is valid for the payroll effective date. The payment-method dates may not cover the payroll date, or the method may be missing required bank details.",
        navigation: [
          "US Super HRMS Manager > People > Enter and Maintain",
          "Query the employee, open the active Assignment, then choose the Payroll tab > Payment Methods.",
          "Review the payment method's effective dates and confirm the required payment and bank details are present for the payroll date.",
        ],
        fix:
          "Correct or create the payment method so it is effective on the payroll date, then verify the employee's intended primary method and rerun the applicable payroll process.",
      },
      {
        code: "HR_6881_HRPROC_ORA_ERR",
        title: "The HR processor encountered an underlying Oracle error",
        rootCause:
          "This is a wrapper message: it does not identify the underlying ORA error by itself. In this sample, the employee's date-effective assignment could not be validated. The concurrent request log contains the specific failing validation and ORA details.",
        navigation: [
          "From the responsibility that submitted the payroll process, choose View > Requests.",
          "Find and select the failed payroll request, then choose View Log (and View Output when available) to read the underlying ORA error and employee context.",
          "For the assignment sample, use US Super HRMS Manager > People > Enter and Maintain, query the employee, and open the Assignment window to review its effective dates and status.",
        ],
        fix:
          "Use the request log's underlying ORA message to identify the failing setup or record. For an assignment-date validation, correct the assignment dates/status so the assignment is valid on the process date, then rerun the process. Do not treat the wrapper code alone as the root cause.",
      },
    ],
  },
  dateTrack: {
    assignmentTable: "PER_ALL_ASSIGNMENTS_F",
    paymentTable: "PAY_PERSONAL_PAYMENT_METHODS_F",
    timecardTable: "HXC_TIME_BUILDING_BLOCKS",
    healthFindings: [
      {
        id: "terminated-supervisor",
        check: "Active employee reporting to a terminated supervisor",
        status: "Red",
        personNumber: "EBS-40291",
        sourceTable: "PER_ALL_ASSIGNMENTS_F",
        detail:
          "The employee's assignment is active, but the assigned supervisor's person record ended 30-Nov-2026.",
      },
      {
        id: "overlapping-assignment",
        check: "Overlapping DateTrack assignment records",
        status: "Amber",
        personNumber: "EBS-20917",
        sourceTable: "PER_ALL_ASSIGNMENTS_F",
        detail:
          "Two assignment slices overlap from 15-Nov-2026 through 30-Nov-2026; review the inclusive effective-date boundaries.",
      },
      {
        id: "valid-supervisor",
        check: "Active employee supervisor relationship",
        status: "Green",
        personNumber: "EBS-10482",
        sourceTable: "PER_ALL_ASSIGNMENTS_F",
        detail:
          "The active assignment has a current supervisor and no overlapping assignment slice in this sample.",
      },
    ],
    slices: [
      {
        personNumber: "EBS-10482",
        record: "Primary assignment",
        sourceTable: "PER_ALL_ASSIGNMENTS_F",
        startDate: "01-Jan-2026",
        endDate: "31-Dec-4712",
        state: "Continuous",
        detail: "No gap detected in the sampled assignment timeline.",
      },
      {
        personNumber: "EBS-20917",
        record: "Personal payment method",
        sourceTable: "PAY_PERSONAL_PAYMENT_METHODS_F",
        startDate: "01-May-2026",
        endDate: "31-May-2026",
        state: "Overlap",
        detail:
          "A second payment-method slice begins 15-May-2026; review date-effective boundaries.",
      },
      {
        personNumber: "EBS-31605",
        record: "Timecard building block",
        sourceTable: "HXC_TIME_BUILDING_BLOCKS",
        startDate: "14-Dec-2026",
        endDate: "20-Dec-2026",
        state: "Gap",
        detail:
          "No submitted timecard block was found for 17-Dec-2026 in this synthetic sample.",
      },
    ],
  },
} as const;

export type EbsModuleId = keyof typeof ebsMockData;
export type FormulaSample = (typeof ebsMockData.fastFormula.samples)[number];
