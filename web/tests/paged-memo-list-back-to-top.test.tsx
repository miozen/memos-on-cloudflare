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

  it("stays hidden at top (scrollY === 0) and appears as soon as page scrolls down", () => {
    render(<BackToTop />);

    expect(screen.queryByRole("button", { name: "router.back-to-top" })).not.toBeInTheDocument();

    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 10 });
    fireEvent.scroll(window);

    const button = screen.getByRole("button", { name: "router.back-to-top" });
    expect(button).toBeInTheDocument();
    expect(button.className).toContain("fixed");
    expect(button.className).toContain("right-4");

    fireEvent.click(button);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
    fireEvent.scroll(window);

    expect(screen.queryByRole("button", { name: "router.back-to-top" })).not.toBeInTheDocument();
  });
});
