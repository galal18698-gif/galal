export interface EchoPresetParams {
  dryGain: number;
  masterBoost: number;
  tap1DelaySec: number;
  tap1Feedback: number;
  tap1WetGain: number;
  tap1LowpassHz: number;
  tap2DelaySec: number;
  tap2Feedback: number;
  tap2WetGain: number;
  tap2LowpassHz: number;
}

/**
 * Lightweight, zero-stutter dual-tap stereo echo preset with gentle warm echo and loud master boost.
 */
export const ROMANTIC_ECHO_PRESET: EchoPresetParams = {
  dryGain: 1.0,
  masterBoost: 1.65,
  tap1DelaySec: 0.22,
  tap1Feedback: 0.24,
  tap1WetGain: 0.28,
  tap1LowpassHz: 3000,
  tap2DelaySec: 0.38,
  tap2Feedback: 0.18,
  tap2WetGain: 0.2,
  tap2LowpassHz: 2300,
};
