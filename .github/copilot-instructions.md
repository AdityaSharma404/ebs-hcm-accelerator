# Oracle EBS R12.2 HCM Accelerator — Project Rules
- Stack: Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons.
- Design: Enterprise dark-navy top bar (#0F172A), clean white cards, Red/Amber/Green status badges.
- Always display a visible "PII Masking: ON" green badge in the top navigation bar.
- Domain Accuracy: Use authentic Oracle EBS R12.2 HCM table names (FF_FORMULAS_F, FF_FUNCTIONS,
HR_API_HOOK_CALLS, PAY_MESSAGE_LINES, PER_ALL_ASSIGNMENTS_F, PAY_PERSONAL_PAYMENT_METHODS_F,
HXC_TIME_BUILDING_BLOCKS) and real error codes (APP-PAY-51118, HR_6881_HRPROC_ORA_ERR).
- Data Mode: Start with realistic, anonymized EBS R12.2 mock data in /src/data/ebsMockData.ts
so the app runs standalone without a live DB.
- Verification: After major edits, run `npm run build` in the terminal to verify zero errors.