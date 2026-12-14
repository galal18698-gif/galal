import test from 'node:test';
import assert from 'node:assert/strict';
import { ROMANTIC_ECHO_PRESET } from './audioEffects';

test('ROMANTIC_ECHO_PRESET balances gentle warm echo under strong dry signal and loud boost', () => {
  assert.ok(ROMANTIC_ECHO_PRESET.tap1Feedback > 0.1 && ROMANTIC_ECHO_PRESET.tap1Feedback < 0.45);
  assert.ok(ROMANTIC_ECHO_PRESET.tap2Feedback > 0.05 && ROMANTIC_ECHO_PRESET.tap2Feedback < 0.4);
  assert.ok(ROMANTIC_ECHO_PRESET.tap1WetGain >= 0.2 && ROMANTIC_ECHO_PRESET.tap1WetGain <= 0.45);
  assert.ok(ROMANTIC_ECHO_PRESET.dryGain > ROMANTIC_ECHO_PRESET.tap1WetGain + ROMANTIC_ECHO_PRESET.tap2WetGain);
  assert.ok(ROMANTIC_ECHO_PRESET.masterBoost >= 1.4 && ROMANTIC_ECHO_PRESET.masterBoost <= 2.2);
});
