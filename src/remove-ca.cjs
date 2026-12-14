// Usage (from your project folder):  node remove-ca.cjs src/Dashboard.jsx
const fs = require('fs');

const file = process.argv[2] || 'src/Dashboard.jsx';
const original = fs.readFileSync(file, 'utf8');
const crlf = original.includes('\r\n');
let code = original.replace(/\r\n/g, '\n');
const failed = [];

function edit(name, pattern, replacement) {
  if (!pattern.test(code)) return failed.push(name);
  code = code.replace(pattern, () => replacement);
}

edit('payslip Cash Balance', /^.*<span>Cash Balance<\/span>.*\n/m,
  "        ${driver.partial_ca > 0 ? `<div class=\"row\"><span>Cash Balance</span><b>-${money(driver.partial_ca)}</b></div>` : ''}\n");

edit('previous period CA', /^[ \t]*if \(prevPeriod\) \{\n[\s\S]*?prev_ca \+= Number\(b\.charge_ca\);\n[ \t]*\}\n[ \t]*\}\);\n[ \t]*\}\n/m, '');

edit('deductions total', /const deductions = r\.prev_ca \+ /, 'const deductions = ');

edit('export allowable CA', /^[ \t]*'ALLOWABLE CA \(not in Net Pay\)': pos.*\n/m, '');
edit('export previous CA', /^[ \t]*'CA - Prev Period \(-\)'.*\n/m, '');
edit('export CA total', /^[ \t]*'CASH ADVANCE TOTAL \(-\)'.*\n/m, '');

edit('daily export CA value', /^[ \t]*const ca = b \? Number\(b\.charge_ca.*\n/m, '');
edit('daily export CA column', /^[ \t]*'Allowable CA': ca\.toFixed\(2\),\n/m, '');

edit('payroll note', /Deductions = CA charged last period.*\n/,
  'Deductions = CA partial payment + Coop + SSS + Pag-Ibig + Philhealth + Loans + Other. Click a driver for the day-by-day breakdown. <b>Incentives are shown separately for reference only. They are not added to basic pay, the payslip or Net Pay.</b>\n');

edit('unused prevPeriod', /^[ \t]*const prevPeriod = getPrevPeriod\(startDate, endDate\);\n/m, '');
edit('unused prevRangeString', /^[ \t]*const prevRangeString = .*\n/m, '');

if (failed.length) {
  console.error('Nothing was changed. Could not find: ' + failed.join(', '));
  process.exit(1);
}

fs.writeFileSync(file + '.backup', original);
fs.writeFileSync(file, crlf ? code.replace(/\n/g, '\r\n') : code);
console.log('Done. Updated ' + file + ' (backup: ' + file + '.backup)');