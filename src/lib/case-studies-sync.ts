import { useState, useEffect, useCallback } from "react";
import { projects as staticProjects, type Project } from "./projects";
import { fetchSupabaseCaseStudies } from "./case-studies-supabase";

export type { Project };

/**
 * Cleans and normalizes any Canva link, share URL, or iframe snippet
 * into the embeddable Canva player URL with '?embed'.
 */
export function normalizeCanvaUrl(input: string): string {
  if (!input) return "";
  let url = input.trim();

  // Decode common HTML entities (e.g. from embed snippets)
  url = url
    .replace(/&#x2F;/g, "/")
    .replace(/&#x3A;/g, ":")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');

  // If an iframe snippet was stored, extract the src attribute
  const iframeMatch = url.match(/src=["']([^"']+)["']/i);
  if (iframeMatch) {
    url = iframeMatch[1] ?? url;
  }

  // Handle protocol-relative URL
  if (url.startsWith("//")) {
    url = `https:${url}`;
  }

  // Ensure it's a Canva design link
  if (url.includes("canva.com/design/")) {
    // Strip trailing query params first
    const base = url.split("?")[0];
    return `${base}?embed`;
  }

  return url;
}

/**
 * Looks a case study up by slug: entries managed in the admin app win over
 * the built-in ones.
 */
export async function findProjectBySlug(slug: string): Promise<Project | undefined> {
  const managed = await fetchSupabaseCaseStudies();
  return (
    managed.find((p) => p.slug === slug) ?? staticProjects.find((p) => p.slug === slug)
  );
}

/**
 * Combines the built-in case studies with the ones managed in the admin app.
 * This site only reads them; adding and editing happens in the admin app.
 */
export function useAllCaseStudies() {
  const [managedProjects, setManagedProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      setManagedProjects(await fetchSupabaseCaseStudies());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Managed entries replace built-in ones with the same slug
  const allProjectsMap = new Map<string, Project>();
  staticProjects.forEach((p) => allProjectsMap.set(p.slug, p));
  managedProjects.forEach((p) => allProjectsMap.set(p.slug, p));

  return {
    allProjects: Array.from(allProjectsMap.values()),
    isLoading,
    refresh: loadProjects,
  };
}
