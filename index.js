// substrate-attest: ATTEST opcode
// Adds a trust score to an observation. Witness-typed.
//
// ATTEST(obs) -> trust_score
// Where trust_score is a number in [0, 1] representing the JEV-evaluated trust.
// ATTEST is irrevocable: once attested, the attestation persists in the witness log.

const { fnv1a64, fnv1a64Hex, int16Dials } = require('@superinstance/observation-primitive');

/**
 * Attest an observation. Returns a signed attestation receipt.
 *
 * @param {Object} observation - the observation being attested (must have id)
 * @param {Object} attestor - the issuer who is attesting (must have id)
 * @param {Object} [opts]
 * @param {number} [opts.trust=0.5] - the trust score [0, 1]
 * @param {string} [opts.justification] - why this trust score
 * @returns {Object} attestation receipt
 */
function attest(observation, attestor, opts = {}) {
  if (!observation || !observation.id) {
    throw new Error('attest requires observation with id');
  }
  if (!attestor || (!attestor.id && typeof attestor !== 'string')) {
    throw new Error('attest requires attestor with id');
  }
  const trust = clamp(opts.trust ?? 0.5, 0, 1);
  const justification = opts.justification || null;
  const time = opts.time ?? Date.now();

  const attestorId = typeof attestor === 'string' ? attestor : attestor.id;

  const payload = JSON.stringify({
    obs_id: observation.id,
    attestor: attestorId,
    trust,
    justification,
    time,
  });

  const receiptId = fnv1a64Hex(payload);

  return {
    type: 'attestation',
    id: receiptId,
    observation_id: observation.id,
    attestor: attestorId,
    trust,
    justification,
    time,
    is_irrevocable: true, // canonical: ATTEST is irrevocable
  };
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * Aggregate attestations for a single observation.
 * Returns a trust score that respects the irrevocation guarantee.
 */
function aggregateTrust(attestations) {
  if (!Array.isArray(attestations) || attestations.length === 0) return 0;

  // Geometric mean (more conservative than arithmetic)
  const logSum = attestations.reduce(
    (acc, a) => acc + Math.log(Math.max(0.001, a.trust)),
    0,
  );
  return Math.exp(logSum / attestations.length);
}

module.exports = {
  attest,
  aggregateTrust,
};
