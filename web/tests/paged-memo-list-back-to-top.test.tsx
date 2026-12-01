import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BackToTop } from "@/components/PagedMemoList/PagedMemoList";

vi.mock("@/utils/i18n", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/utils/i18n")>();
  return {
    ...actual,
    useTranslate: () => (key: string) => key,
  };
});

describe("BackToTop", () => {
  const originalScrollTo = window.scrollTo;

  beforeEach(() => {
    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    window.scrollTo = originalScrollTo;
  });

  it("stays hidden at top (scrollY === 0) and renders compact icon-only buttons when scrolled", () => {
    const onQuickRecord = vi.fn();
    render(<BackToTop onQuickRecord={onQuickRecord} />);

    expect(screen.queryByRole("button", { name: "router.back-to-top" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "editor.any-thoughts" })).not.toBeInTheDocument();

    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 10 });
    fireEvent.scroll(window);

    const quickRecordButton = screen.getByRole("button", { name: "editor.any-thoughts" });
    const backToTopButton = screen.getByRole("button", { name: "router.back-to-top" });

    expect(quickRecordButton).toBeInTheDocument();
    expect(backToTopButton).toBeInTheDocument();
    expect(backToTopButton.textContent).toBe("");
    expect(quickRecordButton.className).toContain("h-9");
    expect(backToTopButton.className).toContain("h-9");

    fireEvent.click(quickRecordButton);
    expect(onQuickRecord).toHaveBeenCalledTimes(1);

    fireEvent.click(backToTopButton);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
    fireEvent.scroll(window);

    expect(screen.queryByRole("button", { name: "router.back-to-top" })).not.toBeInTheDocument();
  });
});
