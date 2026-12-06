import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

import { ProjectCard } from "../components/project-card";
import { loadProjects } from "../lib/content";

// Vinext Link also renders an anchor on the server. Mark calls to the shim
// here without changing how other test files exercise the real Link.
vi.mock("vinext/shims/link", () => ({
  default: ({ href, prefetch, children }: {
    href: string;
    prefetch?: boolean;
    children: ReactNode;
  }) => createElement("a", { href, "data-vinext-prefetch": String(prefetch) }, children),
}));

const project = { ...loadProjects()[0]!, title: "Sample project" };

function renderTitle(href?: string) {
  const props = href === undefined ? { project } : { project, href };
  const markup = renderToStaticMarkup(createElement(ProjectCard, props));
  return markup.match(/<h2 class="project-card__title">([\s\S]*?)<\/h2>/)?.[1];
}

describe("ProjectCard title navigation", () => {
  it.each([
    ["default project route", undefined, `/projects/${project.slug}`],
    ["explicit site route", "/projects/another#results", "/projects/another#results"],
    ["site root", "/", "/"],
  ])("uses Vinext Link without prefetch for the %s", (_name, override, destination) => {
    expect(renderTitle(override)).toBe(
      `<a href="${destination}" data-vinext-prefetch="false">Sample project</a>`,
    );
  });

  it.each([
    "//example.com/demo",
    "//example.invalid/demo",
    "///example.invalid/demo",
    "//EXAMPLE.INVALID:443/demo",
    "/\\example.com/demo",
    "/\n/example.com/demo",
    "https://example.com/demo",
    "#results",
    "relative-demo",
  ])("uses a native anchor for %s", (href) => {
    expect(renderTitle(href)).toBe(`<a href="${href}">Sample project</a>`);
  });
});
