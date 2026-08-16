import robots from "../app/robots";

describe("robots", () => {
  it("allows crawling of the root and pre-disallows not-yet-built private routes", () => {
    const result = robots();

    expect(result.rules).toEqual(
      expect.objectContaining({
        userAgent: "*",
        allow: "/",
        disallow: expect.arrayContaining(["/admin", "/account", "/cart"]),
      }),
    );
  });

  it("points to the sitemap", () => {
    const result = robots();
    expect(result.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});
