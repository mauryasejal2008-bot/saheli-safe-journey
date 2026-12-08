import { StrictMode, type ReactNode } from "react";
import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLocalStore } from "@/lib/store";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe("local persistence reliability", () => {
  it("synchronises consecutive updates between mounted consumers", () => {
    const first = renderHook(() => useLocalStore<number>("counter", 0));
    const second = renderHook(() => useLocalStore<number>("counter", 0));
    act(() => {
      first.result.current[1]((value) => value + 1);
      second.result.current[1]((value) => value + 1);
    });
    expect(first.result.current[0]).toBe(2);
    expect(second.result.current[0]).toBe(2);
    expect(localStorage.getItem("n360:counter")).toBe("2");
  });
  it("does not double-apply updates in Strict Mode", () => {
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;
    const hook = renderHook(() => useLocalStore<number>("counter", 0), { wrapper });
    act(() => hook.result.current[1]((value) => value + 1));
    expect(hook.result.current[0]).toBe(1);
    expect(localStorage.getItem("n360:counter")).toBe("1");
  });
  it("does not report success or change state when persistence fails", () => {
    const hook = renderHook(() => useLocalStore<number>("counter", 7));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    let saved = true;
    act(() => {
      saved = hook.result.current[1](8);
    });
    expect(saved).toBe(false);
    expect(hook.result.current[0]).toBe(7);
  });
  it("restores actual data on remount", () => {
    const hook = renderHook(() => useLocalStore<number>("counter", 0));
    act(() => hook.result.current[1](42));
    hook.unmount();
    const restored = renderHook(() => useLocalStore<number>("counter", 0));
    expect(restored.result.current[0]).toBe(42);
  });
});
