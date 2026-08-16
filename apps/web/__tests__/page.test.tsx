import { render, screen, waitFor } from "@testing-library/react";

import HomePage from "../app/page";

describe("HomePage", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    // Every test renders the full homepage, which mounts ApiHealthBanner,
    // which always calls the health endpoint — mock it by default so tests
    // that don't care about health state aren't left with an unhandled
    // fetch call.
    global.fetch = jest.fn().mockResolvedValue({
      json: async () => ({ data: { status: "ok", dependencies: {}, timestamp: "" } }),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.resetAllMocks();
  });

  it("renders the hero headline", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "فایل پاورپوینت آماده، برای همین امروز" })).toBeInTheDocument();
  });

  it("renders the brand name in the header", () => {
    render(<HomePage />);

    expect(screen.getByText("اسلایدبازار")).toBeInTheDocument();
  });

  it("renders the category section with mock categories", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "دسته‌بندی‌ها" })).toBeInTheDocument();
    expect(screen.getByText("دانشگاهی")).toBeInTheDocument();
  });

  it("renders product sections with mock products", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "جدیدترین پاورپوینت‌ها" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "پرفروش‌ترین‌ها" })).toBeInTheDocument();
  });

  it("does not show a health warning banner when the API is healthy", async () => {
    render(<HomePage />);

    await waitFor(() => {
      expect(screen.queryByText(/ارتباط با سرور برقرار نشد/)).not.toBeInTheDocument();
    });
  });

  it("shows a warning banner when the API is unreachable", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("network error")) as unknown as typeof fetch;

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText("ارتباط با سرور برقرار نشد")).toBeInTheDocument();
    });
  });
});
