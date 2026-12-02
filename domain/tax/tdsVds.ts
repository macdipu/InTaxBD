// TDS and VDS for one bill, four ways a bill can be quoted.
// bill = amount entered; t = TDS rate; v = VDS (VAT) rate. Rates are fractions (0.05 = 5%).
// Rates are always user input: they depend on the payment type and the latest NBR provisions.
export type BillTypeId = 'inclTaxExclVat' | 'inclTaxVat' | 'exclTaxVat' | 'inclVatExclTax';

export interface BillType {
  id: BillTypeId;
  label: string;
  note: string;
}

export const BILL_TYPES: BillType[] = [
  {
    id: 'inclTaxExclVat',
    label: 'Including Tax & Excluding VAT',
    note: 'TDS is inside the bill amount (deducted from it); VAT is charged on top. Total payable = Bill + VDS.',
  },
  {
    id: 'inclTaxVat',
    label: 'Including Tax & VAT',
    note: 'Bill amount already includes VAT. VAT is backed out as Bill ÷ (1 + VAT rate) × VAT rate; TDS applies on the amount excluding VAT.',
  },
  {
    id: 'exclTaxVat',
    label: 'Excluding Tax & VAT',
    note: 'Bill amount is the net amount the vendor should receive; TDS is grossed up and VAT added on top, both borne by the payer.',
  },
  {
    id: 'inclVatExclTax',
    label: 'Including VAT and Excluding Tax',
    note: 'Bill amount already includes VAT; TDS is not inside it, so TDS is grossed up on the ex-VAT amount and borne by the payer.',
  },
];

export interface TdsVdsResult {
  tds: number;
  vds: number;
  netToVendor: number;
  totalPayable: number;
  /** TDS + VDS to deposit to the government. */
  deposit: number;
}

export const calcTdsVds = (id: BillTypeId, bill: number, t: number, v: number): TdsVdsResult => {
  let tds: number, vds: number, net: number, total: number;
  switch (id) {
    case 'inclTaxExclVat':
      tds = bill * t; vds = bill * v; net = bill - tds; total = bill + vds;
      break;
    case 'inclTaxVat':
      vds = (bill / (1 + v)) * v; tds = (bill - vds) * t; net = bill - tds - vds; total = bill;
      break;
    case 'exclTaxVat':
      tds = (bill / (1 - t)) * t; vds = (bill + tds) * v; net = bill; total = tds + vds + bill;
      break;
    default:
      vds = (bill / (1 + v)) * v; tds = ((bill - vds) / (1 - t)) * t; net = bill - vds; total = bill + tds;
  }
  return { tds, vds, netToVendor: net, totalPayable: total, deposit: tds + vds };
};
