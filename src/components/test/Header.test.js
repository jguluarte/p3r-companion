import { render } from "svelte/server";
import { describe, expect, test } from "vitest";

import Header from "@components/Header.svelte";

function renderHeader(current) {
  const { body } = render(Header, {
    props: { current, date: "4/18", timeOfDay: "Evening", goToNow() {} },
  });

  return body;
}

function tabNamed(name, html) {
  return html.match(new RegExp(`<(?:a|span)\\b[^>]*>${name}</`))[0];
}

describe("the tabs in the header", () => {
  test("an enabled tab links to its view", () => {
    const html = renderHeader("schedule");

    expect(tabNamed("Schedule", html)).toContain('href="#schedule"');
    expect(tabNamed("Personas", html)).toContain('href="#personas"');
  });

  test("the current tab is marked", () => {
    const html = renderHeader("personas");

    expect(tabNamed("Personas", html)).toContain('aria-current="page"');
  });

  test("the other enabled tab is not marked", () => {
    const html = renderHeader("personas");

    expect(tabNamed("Schedule", html)).not.toContain("aria-current");
  });

  test("a disabled tab is not a link", () => {
    const html = renderHeader("schedule");

    expect(tabNamed("Social", html)).toMatch(/^<span/);
    expect(tabNamed("Social", html)).not.toContain("href");
    expect(tabNamed("Fuse", html)).toMatch(/^<span/);
    expect(tabNamed("Fuse", html)).not.toContain("href");
  });
});
