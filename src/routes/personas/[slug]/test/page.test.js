import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import PersonaPage from "../+page.svelte";

const page = vi.hoisted(() => ({ params: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);

function renderPage(slug) {
  page.params.slug = slug;

  render(PersonaPage);
}

describe("a Persona's page", () => {
  test("shows the Persona its address names", () => {
    renderPage("jack-frost");

    const heading = screen.getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("Jack Frost");
  });

  test("says when no Persona has its address, with a link to the list", () => {
    renderPage("joker");

    const link = screen.getByRole("link", { name: "All Personas" });

    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    expect(link.getAttribute("href")).toBe("#/personas");
  });
});
