const fs = require('fs');
const file = process.argv[2] || 'src/Dashboard.jsx';
let code = fs.readFileSync(file, 'utf8');

const edits = [
  ['{ min: 3000, rate: 0.05 },',
   '{ min: 3000, rate: 0.05 },\n  { min: 2200, rate: 0.03 },'],
  ['below {peso(IND_TIERS[1].min, 0)} = none.',
   '{peso(IND_TIERS[2].min, 0)} to {peso(IND_TIERS[1].min - 0.01)} = {IND_TIERS[2].rate * 100}%, below {peso(IND_TIERS[2].min, 0)} = none.'],
];

if (code.includes('min: 2200, rate')) throw new Error('Tier already added.');
for (const [from, to] of edits) {
  if (!code.includes(from)) throw new Error('Not found: ' + from);
  code = code.replace(from, () => to);
}

fs.writeFileSync(file + '.bak', fs.readFileSync(file));
fs.writeFileSync(file, code);
console.log('Updated ' + file);