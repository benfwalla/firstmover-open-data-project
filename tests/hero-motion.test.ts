import { describe, expect, test } from 'bun:test';
import { heroMotion } from '../src/lib/hero-motion';

describe('original hero motion', () => {
  test('starts hidden with copy fully visible', () => {
    expect(heroMotion(0)).toEqual({ copyY: 0, copyScale: 1, copyOpacity: 1, notificationOpacity: 0, offsets: [0, 0, 0] });
    expect(heroMotion(-1)).toEqual(heroMotion(0));
  });
  test('matches original fade and spread keyframes', () => {
    expect(heroMotion(0.08).notificationOpacity).toBe(0.5);
    expect(heroMotion(0.15).offsets).toEqual([30, 50, 40]);
    expect(heroMotion(0.2).notificationOpacity).toBe(1);
    expect(heroMotion(0.2).copyOpacity).toBe(0);
    expect(heroMotion(0.25).copyY).toBe(200);
    expect(heroMotion(0.25).copyScale).toBe(0.7);
    expect(heroMotion(0.4).offsets).toEqual([70, 110, 90]);
    expect(heroMotion(1)).toEqual(heroMotion(0.4));
  });
});
