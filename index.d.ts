export interface Observation {
  id: string;
  subject: string;
  predicate: string;
  object: any;
  issuer: string;
  time: number;
  evidence?: string | null;
  signature?: string | null;
}

export interface Attestor {
  id: string;
}

export interface AttestationOpts {
  trust?: number;
  justification?: string;
  time?: number;
}

export interface Attestation {
  type: 'attestation';
  id: string;
  observation_id: string;
  attestor: string;
  trust: number;
  justification: string | null;
  time: number;
  is_irrevocable: true;
}

export declare function attest(
  observation: Observation,
  attestor: string | Attestor,
  opts?: AttestationOpts,
): Attestation;
export declare function aggregateTrust(attestations: Attestation[]): number;
