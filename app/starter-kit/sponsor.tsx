const BILL = 'https://yaltopiabill.com';

const FEATURES: [string, string][] = [
  ['VAT', 'Invoices with VAT worked out, and the figures for your monthly VAT return'],
  ['Withholding tax', 'Tax withheld on each payment, ready for the monthly withholding report'],
  ['Salary taxation', 'Employment income tax and pension worked out for every payslip'],
  ['Income and profit tax', 'Books kept through the year, so the annual business income tax return is not a scramble'],
  ['Dividend tax', 'Dividend tax worked out and recorded when you pay shareholders'],
];

/** The sponsored block in the starter kit. It says it is sponsored, in words and in its label. */
export default function YaltopiaBill() {
  return (
    <aside className="ct-sponsor" aria-labelledby="sponsor-h">
      <div className="ct-sponsor__head">
        <p className="ct-sponsor__label">Sponsored</p>
        <h2 id="sponsor-h">Stay compliant with Yaltopia Bill</h2>
        <p>Yaltopia Bill keeps your invoices, payroll and tax records in one place, so each monthly and annual filing starts from numbers you already have. Yaltopia Bill sponsors this starter kit.</p>
      </div>
      <ul className="ct-sponsor__list">
        {FEATURES.map(([name, text]) => <li key={name}><strong>{name}</strong><span>{text}</span></li>)}
      </ul>
      <div className="ct-sponsor__foot">
        <a className="ct-btn" href={BILL} rel="sponsored noopener">Try Yaltopia Bill</a>
        <span>You still file and pay through the Ministry of Revenues, and an accountant should review your returns.</span>
      </div>
    </aside>
  );
}
