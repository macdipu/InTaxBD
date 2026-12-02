// Re-runs the worked examples printed in the NBR Income Tax Guide 2026-27.
// Run with `npm run check:tax`. When a new year's guide comes out, update TAX_RULES, then
// replace these examples with the new guide's and make sure they still pass.
import { calculateTax, TaxInput } from './bangladeshTax';

const base: TaxInput = {
  category: 'general', firstTime: false, salary: 0, business: 0, rentReceived: 0, rentInterestAndTaxes: 0,
  agriculture: 0, otherIncome: 0, investment: 0, netWealth: 0, taxPaid: 0, mustFileTrigger: false,
};

let failed = 0;
const check = (name: string, got: number, want: number) => {
  const ok = got === want;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got}, want ${want}`);
};

// Guide pp. 88-89: government pay-order bank employee. Only basic pay, festival allowance and bonus are taxed.
let r = calculateTax({ ...base, salaryGovt: 426000 + 71000 + 106500, investment: 51000 });
check('pay-order: total income', r.totalIncome, 603500);
check('pay-order: tax before rebate', r.taxBeforeRebate, 20350);
check('pay-order: rebate', r.rebate, 5100);
check('pay-order: tax payable', r.totalTax, 15250);

// Guide pp. 90-92: private employee, woman taxpayer, net wealth 20.5 crore.
r = calculateTax({
  ...base, category: 'womanOrSenior', salary: 1293000, rentReceived: 130000 / 0.75, agriculture: 60000,
  otherIncome: 110000, investment: 310000, netWealth: 205000000, taxPaid: 47000,
});
check('private: salary exempt (1/3 under the 5 lakh cap)', Math.round(r.salaryExempt), 431000);
check('private: total income', Math.round(r.totalIncome), 1162000);
check('private: tax before rebate', r.taxBeforeRebate, 92400);
check('private: rebate', r.rebate, 31000);
check('private: surcharge (30% of tax before rebate)', r.surcharge, 27720);
check('private: balance to pay', r.balance, 42120);

// Guide p. 68: salary 12,60,000, one third (4,20,000) is below the 5 lakh cap.
r = calculateTax({ ...base, salary: 1260000 });
check('salary exemption at one third', Math.round(r.salaryExempt), 420000);

// Guide p. 57: gazetted war-wounded freedom fighter threshold is 5,50,000.
r = calculateTax({ ...base, category: 'freedomFighter', business: 650000 });
check('freedom fighter: tax on 6,50,000', r.taxBeforeRebate, 10000);

// Guide p. 57, example 17: each disabled child adds 50,000 to the tax-free amount.
r = calculateTax({ ...base, business: 600000, disabledDependants: 2 });
check('disabled children (man, 2 children): tax on 6,00,000', r.taxBeforeRebate, 10000);
r = calculateTax({ ...base, category: 'womanOrSenior', business: 700000, disabledDependants: 2 });
check('disabled children (woman, 2 children): tax on 7,00,000', r.taxBeforeRebate, 15000);

// Guide p. 34: repair allowance is 25% of rent for a home and 30% for commercial property.
r = calculateTax({ ...base, rentReceived: 100000 });
check('home rent: taxable', Math.round(r.rentTaxable), 75000);
r = calculateTax({ ...base, rentReceived: 100000, rentCommercial: true });
check('commercial rent: taxable', Math.round(r.rentTaxable), 70000);

// Guide p. 52: gold profit 12,00,000 at 5% = 60,000; developer flat profit 1,10,00,000 at 15% = 16,50,000.
r = calculateTax({ ...base, goldGain: 1200000, flatGain: 11000000 });
check('capital gains tax (gold + developer flat)', r.capitalGainsTax, 1710000);

// Only gold profit and nothing else: just the 5% gains tax, no minimum tax on top.
r = calculateTax({ ...base, goldGain: 1200000 });
check('gold profit only: total tax', r.totalTax, 60000);

// Guide p. 33: 10% of year-end refundable advance is rent income; premium counts in full.
r = calculateTax({ ...base, rentReceived: 0, rentAdvanceBalance: 1000000, rentPremium: 50000 });
check('special rent income (advance 10% + premium)', r.rentTaxable, 150000);
// Farming plus bank interest only: first 5 lakh of farming income is exempt.
r = calculateTax({ ...base, agriculture: 700000, agriExemptEligible: true });
check('farming exemption (700000 farming)', r.totalIncome, 200000);
r = calculateTax({ ...base, agriculture: 300000, agriExemptEligible: true });
check('farming exemption (300000 farming)', r.totalIncome, 0);

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll checks passed');
