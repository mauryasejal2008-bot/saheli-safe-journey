import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGeolocation } from "@/lib/geo";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("explicit location permissions", () => {
  it("hides saved coordinates when permission is denied", async () => {
    localStorage.setItem(
      "n360:lastLocation",
      JSON.stringify({ lat: 28.6, lon: 77.2, accuracy: 10, timestamp: Date.now() }),
    );
    vi.stubGlobal("navigator", {
      geolocation: {},
      permissions: {
        query: async () => ({ state: "denied", addEventListener() {}, removeEventListener() {} }),
      },
    });
    const hook = renderHook(() => useGeolocation());
    await act(async () => {
      await Promise.resolve();
    });
    expect(hook.result.current.permission).toBe("denied");
    expect(hook.result.current.coords).toBeNull();
  });
  it("shares the successful permission state across location controls", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: (success: (position: unknown) => void) =>
          success({
            coords: { latitude: 28.6, longitude: 77.2, accuracy: 10 },
            timestamp: Date.now(),
          }),
      },
    });
    const first = renderHook(() => useGeolocation());
    const second = renderHook(() => useGeolocation());
    await act(async () => {
      await first.result.current.request();
    });
    expect(second.result.current.permission).toBe("granted");
    expect(second.result.current.coords?.lat).toBe(28.6);
  });
  it("returns a useful denied state without coordinates", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: (_success: unknown, failure: (error: { code: number }) => void) =>
          failure({ code: 1 }),
      },
    });
    const hook = renderHook(() => useGeolocation());
    await act(async () => {
      await hook.result.current.request();
    });
    expect(hook.result.current.permission).toBe("denied");
    expect(hook.result.current.loading).toBe(false);
    expect(hook.result.current.coords).toBeNull();
    expect(hook.result.current.error).toContain("denied");
  });
});
