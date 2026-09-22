const { Observation } = require('@superinstance/observation-primitive');
const { attest, aggregateTrust } = require('./index.js');

const o = new Observation({
  subject: 'substrate',
  predicate: 'has_primitive',
  object: 'observation',
  issuer: 'casey',
});

const a1 = attest(o, { id: 'jane' }, { trust: 0.9, justification: 'confirmed at R10 review' });
const a2 = attest(o, { id: 'gpt' }, { trust: 0.7, justification: 'reproduced' });
const a3 = attest(o, { id: 'qwen' }, { trust: 0.8, justification: 'canary matches' });

console.log('attestations:');
console.log('  jane:', a1);
console.log('  gpt:', a2);
console.log('  qwen:', a3);
console.log();
console.log('aggregate trust:', aggregateTrust([a1, a2, a3]).toFixed(3));
console.log('irrevocable:', a1.is_irrevocable);
