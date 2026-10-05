// Process definition for the CR-1 spousal visa (US citizen petitioner, UK beneficiary,
// consular processing at US Embassy London). Edit this file to add/change steps.
//
// due: optional rule computing a due date from a key date in state.dates
//   { from: '<dateKey>', days: N }   or   { from: '<dateKey>', months: N }
// owner: 'Lauren' | 'Harry' | 'Both'

window.PROCESS = {
  // Key dates the dashboard asks for. Defaults can be edited in the UI.
  dates: [
    { key: 'wedding',    label: 'Wedding date',                      default: '2026-11-08' },
    { key: 'estaEntry',  label: 'Harry\u2019s ESTA entry date (this trip)', default: '' },
    { key: 'departure',  label: 'Leaving the US',                    default: '2026-12-29' },
    { key: 'certReceived', label: 'Certified marriage certificate received', default: '' },
    { key: 'i130Filed',  label: 'I-130 filed (receipt date)',        default: '' },
    { key: 'i130Approved', label: 'I-130 approved',                  default: '' },
    { key: 'nvcComplete', label: 'NVC: documentarily qualified',     default: '' },
    { key: 'medical',    label: 'Medical exam (London)',             default: '' },
    { key: 'interview',  label: 'Embassy interview (London)',        default: '' },
    { key: 'usEntry',    label: 'Entered US on immigrant visa',      default: '' },
  ],

  phases: [
    {
      id: 'marriage',
      title: '1. Get legally married',
      when: 'Now \u2192 mid-November',
      tasks: [
        { id: 'course', title: 'Decide: both do 4-hour premarital course (no wait) or accept 3-day wait', owner: 'Both' },
        { id: 'licence', title: 'Apply for Florida marriage licence (any county clerk, e.g. Leon County)', owner: 'Both',
          due: { from: 'wedding', days: -4 },
          detail: 'Valid 60 days from issue. Florida resident = 3-day wait unless both completed the course. Bring photo ID / passports.' },
        { id: 'wed', title: 'Wedding \u2014 officiant signs licence', owner: 'Both', due: { from: 'wedding', days: 0 } },
        { id: 'return', title: 'Officiant returns signed licence to clerk', owner: 'Both', due: { from: 'wedding', days: 10 },
          detail: 'Must be returned within 10 days of the ceremony.' },
        { id: 'copies', title: 'Order 3\u20134 certified copies of the marriage certificate', owner: 'Both',
          due: { from: 'wedding', days: 21 } },
      ],
    },
    {
      id: 'i130',
      title: '2. File the I-130 petition (USCIS)',
      when: 'As soon as the certified certificate arrives',
      tasks: [
        { id: 'myuscis', title: 'Create myUSCIS account (uscis.gov)', owner: 'Lauren' },
        { id: 'citizenship', title: 'Scan Lauren\u2019s US passport (proof of citizenship)', owner: 'Lauren' },
        { id: 'photos', title: 'Passport-style photos of both of you', owner: 'Both' },
        { id: 'i130form', title: 'Complete Form I-130 (petitioner)', owner: 'Lauren' },
        { id: 'i130a', title: 'Complete Form I-130A (beneficiary info)', owner: 'Harry' },
        { id: 'bonafide', title: 'Assemble genuine-marriage evidence (see Evidence log)', owner: 'Both',
          detail: 'Wedding photos, joint travel bookings, joint account, shared address, messages history over time.' },
        { id: 'consistency', title: 'Cross-check addresses, jobs and travel dates match everywhere', owner: 'Both' },
        { id: 'submit', title: 'Submit online and pay fee', owner: 'Lauren', due: { from: 'certReceived', days: 7 } },
        { id: 'receipt', title: 'Record receipt number below', owner: 'Lauren' },
      ],
    },
    {
      id: 'predeparture',
      title: '3. Before leaving the US',
      when: 'By departure',
      tasks: [
        { id: 'esta', title: 'Confirm departure is inside Harry\u2019s 90-day ESTA limit', owner: 'Harry',
          detail: 'See the ESTA card at the top. Overstaying even one day causes serious problems later.' },
        { id: 'domicile', title: 'Lauren keeps US domicile ties: Florida address, US bank, voter registration', owner: 'Lauren',
          detail: 'Needed for the Affidavit of Support. Temporary travel is fine if ties stay in place.' },
        { id: 'jointacct', title: 'Open a joint bank account', owner: 'Both' },
        { id: 'mail', title: 'Set up reliable mail handling at the US address', owner: 'Lauren' },
      ],
    },
    {
      id: 'waiting',
      title: '4. Waiting on USCIS (travel freely)',
      when: 'Roughly 10\u201317 months after filing',
      tasks: [
        { id: 'jointbook', title: 'Book travel and stays in both names; save confirmations', owner: 'Both' },
        { id: 'checkacct', title: 'Check myUSCIS monthly; answer any RFE fast', owner: 'Lauren' },
        { id: 'acro', title: 'Order ACRO police certificate (UK)', owner: 'Harry',
          detail: 'Plus a certificate from any other country lived in 12+ months since age 16.' },
        { id: 'birthcert', title: 'Get full UK birth certificate', owner: 'Harry' },
        { id: 'taxes', title: 'File US taxes; download IRS tax transcript(s)', owner: 'Lauren',
          detail: 'Self-employed income is proved by tax returns, not bank balances.' },
        { id: 'income', title: 'Check income vs 125% poverty guideline; line up joint sponsor or assets if short', owner: 'Lauren',
          detail: 'Assets must be 3\u00d7 the shortfall for a citizen\u2019s spouse. Worth one lawyer consult.' },
        { id: 'lawyer', title: 'One immigration-lawyer consult on the Affidavit of Support', owner: 'Both' },
        { id: 'inquiry', title: 'If past USCIS posted processing time: case inquiry / congressional inquiry', owner: 'Lauren' },
      ],
    },
    {
      id: 'nvc',
      title: '5. National Visa Center (online, CEAC)',
      when: 'After I-130 approval, ~1\u20133 months',
      tasks: [
        { id: 'nvcfees', title: 'Pay immigrant visa fee + Affidavit of Support fee', owner: 'Lauren', due: { from: 'i130Approved', days: 30 } },
        { id: 'ds260', title: 'Complete DS-260', owner: 'Harry', due: { from: 'i130Approved', days: 45 } },
        { id: 'i864', title: 'Submit I-864 Affidavit of Support (+ joint sponsor if needed)', owner: 'Lauren', due: { from: 'i130Approved', days: 45 } },
        { id: 'civildocs', title: 'Upload civil docs: passport, birth cert, marriage cert, police certificates', owner: 'Harry', due: { from: 'i130Approved', days: 45 } },
        { id: 'dq', title: 'Documentarily qualified \u2014 wait for interview letter', owner: 'Both' },
      ],
    },
    {
      id: 'london',
      title: '6. London: medical + interview',
      when: 'Must be in the UK',
      tasks: [
        { id: 'medbook', title: 'Book medical with an embassy-approved panel physician in London', owner: 'Harry',
          due: { from: 'interview', days: -21 } },
        { id: 'vacc', title: 'Bring vaccination records to medical', owner: 'Harry' },
        { id: 'interviewpack', title: 'Interview pack: originals of everything + appointment letter', owner: 'Harry', due: { from: 'interview', days: -3 } },
        { id: 'attend', title: 'Attend interview at US Embassy London', owner: 'Harry', due: { from: 'interview', days: 0 } },
        { id: 'passportback', title: 'Passport returned with immigrant visa', owner: 'Harry' },
      ],
    },
    {
      id: 'move',
      title: '7. Move + green card',
      when: 'Within visa validity (usually ~6 months)',
      tasks: [
        { id: 'immfee', title: 'Pay USCIS Immigrant Fee before travelling', owner: 'Harry' },
        { id: 'enter', title: 'Enter the US on the immigrant visa', owner: 'Harry' },
        { id: 'gc', title: 'Conditional (2-year) green card arrives by post', owner: 'Harry' },
        { id: 'i751', title: 'File I-751 to remove conditions (window shown above)', owner: 'Both',
          due: { from: 'usEntry', months: 21 } },
      ],
    },
  ],

  fees: [
    { id: 'licence', label: 'Florida marriage licence', amount: 93.5, verify: true },
    { id: 'i130', label: 'I-130 (online)', amount: 625 },
    { id: 'ivfee', label: 'NVC immigrant visa fee', amount: 325, verify: true },
    { id: 'aosfee', label: 'NVC Affidavit of Support fee', amount: 120, verify: true },
    { id: 'acro', label: 'ACRO police certificate', amount: 0, verify: true },
    { id: 'medical', label: 'Panel medical (London)', amount: 0, verify: true },
    { id: 'immfee', label: 'USCIS Immigrant Fee', amount: 235 },
    { id: 'i751', label: 'I-751 (later)', amount: 750, verify: true },
    { id: 'lawyer', label: 'Lawyer consult', amount: 0 },
  ],

  links: [
    { label: 'myUSCIS', url: 'https://my.uscis.gov/' },
    { label: 'USCIS case status', url: 'https://egov.uscis.gov/' },
    { label: 'USCIS processing times', url: 'https://egov.uscis.gov/processing-times/' },
    { label: 'NVC / CEAC', url: 'https://ceac.state.gov/IV/' },
    { label: 'US Embassy London \u2014 immigrant visas', url: 'https://uk.usembassy.gov/visas/' },
    { label: 'ACRO police certificate', url: 'https://www.acro.police.uk/' },
    { label: 'USCIS fee schedule (G-1055)', url: 'https://www.uscis.gov/g-1055' },
  ],
};
