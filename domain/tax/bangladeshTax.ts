// Bangladesh individual income tax estimator.
// All rates live in TAX_RULES so they can be updated each year in one place.
// Figures follow the Income Tax Act 2023 as amended for Assessment Year 2026-27.
// Checked against the NBR "Income Tax Guide 2026-27" (Aykor Nirdeshika 2026-27), published 24 Sep 2026.
// Page numbers below are the printed page numbers of that guide.
// This is an ESTIMATE. Confirm every rate against the current Finance Act / NBR notice before relying on it.

export type TaxpayerCategory = 'general' | 'womanOrSenior' | 'disabled' | 'freedomFighter';

export const TAX_RULES = {
  assessmentYear: '2026-2027',
  incomeYear: '01 July 2025 to 30 June 2026',
  // Tax-free threshold by taxpayer category (guide pp. 56-57).
  // 'disabled' also covers third-gender taxpayers. 'freedomFighter' covers gazetted war-wounded
  // freedom fighters and gazetted July 2024 fighters.
  threshold: {
    general: 400000,
    womanOrSenior: 450000,
    disabled: 525000,
    freedomFighter: 550000,
  } as Record<TaxpayerCategory, number>,
  // Extra tax-free amount for each disabled child or dependant (guide p. 57).
  disabledDependantAllowance: 50000,
  // Rates applied after the tax-free threshold: [width of band, rate]. null width = the rest.
  bands: [
    { width: 300000, rate: 0.1 },
    { width: 400000, rate: 0.15 },
    { width: 500000, rate: 0.2 },
    { width: 2000000, rate: 0.25 },
    { width: null as number | null, rate: 0.3 },
  ],
  minimumTax: 5000,
  minimumTaxFirstTime: 1000,
  // Salary: exempt part is the lower of one third of salary or this cap
  // (Sixth Schedule Part 1 para 27; guide pp. 22-23, 68, 91). Does NOT apply to
  // government pay-order employees, who are taxed only on basic pay, festival allowance and bonus (guide p. 23-24).
  salaryExemptCap: 500000,
  // House rent: standard deduction on rent received.
  // Allowed repair and upkeep deduction on rent: 25% for a home, 30% for commercial property (guide p. 34).
  rentDeductionRate: 0.25,
  rentDeductionRateCommercial: 0.3,
  // Investment rebate: lowest of (rate x taxable income), (rate x investment), cap.
  rebate: { incomeRate: 0.03, investmentRate: 0.1, cap: 750000 },
  // Capital gains taxed at their own flat rate, apart from the slabs (guide p. 52):
  // profit on selling gold ornaments 5%, profit on a flat received from a developer 15%.
  capitalGains: { gold: 0.05, developerFlat: 0.15 },
  // Special rent income (guide p. 33): 10% of refundable deposit/advance held at year end is added to rent
  // income; a non-refundable premium (salami) is added in full (spread over the lease or 5 years, whichever is less).
  rentAdvanceRate: 0.1,
  // Farming income up to this amount is tax-free when farming and bank interest are the only income.
  agriExemptCap: 500000,
  // Surcharge on tax for high net wealth (guide p. 71). It is charged on the tax worked out by applying
  // the rate slabs (before rebate). Owning more than one car, or a house over 8,000 sq ft, means at least 10%.
  surchargeMinForAssets: 0.1,
  surcharge: [
    { above: 500000000, rate: 0.35 },
    { above: 200000000, rate: 0.3 },
    { above: 100000000, rate: 0.2 },
    { above: 40000000, rate: 0.1 },
  ],
};

export interface TaxInput {
  category: TaxpayerCategory;
  firstTime: boolean;
  salary: number; // yearly gross salary, bonuses and allowances (not a government pay-order employee)
  salaryGovt?: number; // yearly taxable pay of a government pay-order employee: basic pay + festival allowance + bonus only
  goldGain?: number; // profit on selling personal gold ornaments (sale price minus cost)
  flatGain?: number; // profit on a flat received from a developer (value minus cost)
  rentAdvanceBalance?: number; // refundable deposit or advance held at year end (10% counts as rent income)
  rentPremium?: number; // non-refundable premium or salami for the year (counts in full as rent income)
  agriExemptEligible?: boolean; // farming and bank interest are the only income
  rentCommercial?: boolean; // rented property is used for business or shops (30% allowance instead of 25%)
  bigAssets?: boolean; // more than one car, or a house over 8,000 sq ft
  business: number; // yearly net profit
  rentReceived: number; // yearly rent received
  rentInterestAndTaxes: number; // loan interest, land tax, insurance on the rented property
  agriculture: number; // net agricultural income
  otherIncome: number; // interest, dividend, freelance, other
  investment: number; // eligible investment for rebate
  netWealth: number;
  taxPaid: number; // TDS and advance tax already paid
  mustFileTrigger: boolean; // owns a car, trade licence, city property etc.
  disabledDependants?: number; // number of disabled children or dependants (adds to the tax-free amount)
}

export interface Band {
  label: string;
  rate: number;
  amount: number; // income falling in this band
  tax: number;
}

export interface TaxResult {
  salaryExempt: number;
  salaryTaxable: number;
  salaryGovtTaxable: number;
  capitalGainsTax: number; // flat-rate tax on gold and developer-flat profit, on top of the slab tax
  rentTaxable: number;
  agriExempt: number;
  totalIncome: number;
  threshold: number;
  bands: Band[];
  taxBeforeRebate: number;
  rebate: number;
  taxAfterRebate: number;
  minimumApplied: boolean;
  surchargeRate: number;
  surcharge: number;
  totalTax: number;
  taxPaid: number;
  balance: number; // positive = still to pay, negative = refundable
  mustFile: boolean;
  belowLimitButTriggered: boolean;
  extraInvestmentForMaxRebate: number; // more investment that would still raise the rebate
  extraRebateAvailable: number;
}

const n = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

export const calculateTax = (raw: TaxInput): TaxResult => {
  const R = TAX_RULES;
  const salary = n(raw.salary);
  const salaryExempt = Math.min(salary / 3, R.salaryExemptCap);
  const salaryTaxable = salary - salaryExempt;
  const rentRate = raw.rentCommercial ? R.rentDeductionRateCommercial : R.rentDeductionRate;
  const specialRent = n(raw.rentAdvanceBalance ?? 0) * R.rentAdvanceRate + n(raw.rentPremium ?? 0);
  const rentTaxable = Math.max(0, n(raw.rentReceived) * (1 - rentRate) - n(raw.rentInterestAndTaxes)) + specialRent;
  const agriExempt = raw.agriExemptEligible ? Math.min(n(raw.agriculture), R.agriExemptCap) : 0;
  const salaryGovtTaxable = n(raw.salaryGovt ?? 0);
  const totalIncome = salaryTaxable + salaryGovtTaxable + rentTaxable + n(raw.business) + (n(raw.agriculture) - agriExempt) + n(raw.otherIncome);

  const threshold = R.threshold[raw.category] + n(raw.disabledDependants ?? 0) * R.disabledDependantAllowance;
  let left = Math.max(0, totalIncome - threshold);
  let lower = threshold;
  const bands: Band[] = [];
  let tax = 0;
  for (const b of R.bands) {
    const amount = b.width === null ? left : Math.min(left, b.width);
    const upper = b.width === null ? null : lower + b.width;
    bands.push({
      label: upper === null ? `Above ${lower.toLocaleString('en-IN')}` : `${lower.toLocaleString('en-IN')} to ${upper.toLocaleString('en-IN')}`,
      rate: b.rate,
      amount,
      tax: amount * b.rate,
    });
    tax += amount * b.rate;
    left -= amount;
    if (upper !== null) lower = upper;
  }

  const taxBeforeRebate = tax;
  const rebate = Math.min(
    taxBeforeRebate,
    R.rebate.incomeRate * totalIncome,
    R.rebate.investmentRate * n(raw.investment),
    R.rebate.cap,
  );
  let taxAfterRebate = taxBeforeRebate - rebate;

  // Minimum tax applies once income is above the tax-free threshold.
  const overLimit = totalIncome > threshold;
  const mustFile = overLimit || raw.mustFileTrigger || n(raw.goldGain ?? 0) + n(raw.flatGain ?? 0) > 0;
  const min = raw.firstTime ? R.minimumTaxFirstTime : R.minimumTax;
  // Minimum tax is for people over the tax-free limit or with another reason to file. Gold and flat
  // profit is taxed on its own, so it does not by itself trigger the minimum tax.
  const minimumApplied = (overLimit || raw.mustFileTrigger) && taxAfterRebate < min;
  if (minimumApplied) taxAfterRebate = min;

  const wealth = n(raw.netWealth);
  const surchargeRate = R.surcharge.find((s) => wealth > s.above)?.rate ?? 0;
  const rate = raw.bigAssets ? Math.max(surchargeRate, R.surchargeMinForAssets) : surchargeRate;
  // The guide works the surcharge out on the tax before rebate (printed p. 71 and example 18, p. 92).
  const surcharge = taxBeforeRebate * rate;
  // How much more investment would still earn rebate?
  const maxRebate = Math.min(taxBeforeRebate, R.rebate.incomeRate * totalIncome, R.rebate.cap);
  const investmentForMax = R.rebate.investmentRate > 0 ? maxRebate / R.rebate.investmentRate : 0;
  const extraInvestmentForMaxRebate = Math.max(0, Math.round(investmentForMax - n(raw.investment)));
  const extraRebateAvailable = Math.max(0, Math.round(maxRebate - rebate));

  const capitalGainsTax = n(raw.goldGain ?? 0) * R.capitalGains.gold + n(raw.flatGain ?? 0) * R.capitalGains.developerFlat;
  const totalTax = Math.round(taxAfterRebate + surcharge + capitalGainsTax);
  const taxPaid = n(raw.taxPaid);

  return {
    salaryExempt,
    salaryTaxable,
    salaryGovtTaxable,
    capitalGainsTax: Math.round(capitalGainsTax),
    rentTaxable,
    agriExempt,
    totalIncome,
    threshold,
    bands,
    taxBeforeRebate: Math.round(taxBeforeRebate),
    rebate: Math.round(rebate),
    taxAfterRebate: Math.round(taxAfterRebate),
    minimumApplied,
    surchargeRate: rate,
    surcharge: Math.round(surcharge),
    totalTax,
    taxPaid,
    balance: totalTax - taxPaid,
    mustFile,
    belowLimitButTriggered: !overLimit && raw.mustFileTrigger,
    extraInvestmentForMaxRebate,
    extraRebateAvailable,
  };
};
