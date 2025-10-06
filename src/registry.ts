/**
 * Dependency registry mapping dependency IDs to GitHub repositories
 */

export interface DependencyRegistration {
  dependencyId: string;
  owner: string;
  repo: string;
  displayName: string;
}

/**
 * Hardcoded dependency registry
 * Maps dependency IDs to their GitHub repository information
 */
export const DEPENDENCY_REGISTRY: Record<string, DependencyRegistration> = {
  "react": {
    dependencyId: "react",
    owner: "facebook",
    repo: "react",
    displayName: "React"
  },
  "typescript": {
    dependencyId: "typescript",
    owner: "microsoft",
    repo: "TypeScript",
    displayName: "TypeScript"
  },
  "mcp-sdk": {
    dependencyId: "mcp-sdk",
    owner: "modelcontextprotocol",
    repo: "sdk",
    displayName: "MCP SDK"
  },
  // a24z packages (verified GitHub repos)
  "a24z-memory": {
    dependencyId: "a24z-memory",
    owner: "a24z-ai",
    repo: "a24z-memory",
    displayName: "a24z Memory"
  },
  "@a24z/core-library": {
    dependencyId: "@a24z/core-library",
    owner: "a24z-ai",
    repo: "core-library",
    displayName: "a24z Core Library"
  },
  "@a24z/markdown-utils": {
    dependencyId: "@a24z/markdown-utils",
    owner: "a24z-ai",
    repo: "themed-markdown",
    displayName: "a24z Markdown Utils"
  },
  "@a24z/alexandria-cli": {
    dependencyId: "@a24z/alexandria-cli",
    owner: "a24z-ai",
    repo: "alexandria-cli",
    displayName: "Alexandria CLI"
  },
  "@a24z/pixeltable-sdk": {
    dependencyId: "@a24z/pixeltable-sdk",
    owner: "a24z-ai",
    repo: "pixeltable",
    displayName: "Pixeltable SDK"
  },
  "@a24z/markdown-search": {
    dependencyId: "@a24z/markdown-search",
    owner: "a24z-ai",
    repo: "markdown-search",
    displayName: "Markdown Search"
  },
  "@a24z/alexandria-outpost": {
    dependencyId: "@a24z/alexandria-outpost",
    owner: "a24z-ai",
    repo: "Alexandria",
    displayName: "Alexandria Outpost"
  },
  "@a24z/principal-md": {
    dependencyId: "@a24z/principal-md",
    owner: "a24z-ai",
    repo: "principal.md",
    displayName: "Principal MD"
  },
  "@a24z/industry-theme": {
    dependencyId: "@a24z/industry-theme",
    owner: "a24z-ai",
    repo: "industry-theme",
    displayName: "Industry Theme"
  }
};

/**
 * Resolve a dependency ID to GitHub repository information
 */
export function resolveDependency(dependencyId: string): DependencyRegistration | null {
  const normalized = dependencyId.toLowerCase().trim();
  return DEPENDENCY_REGISTRY[normalized] || null;
}

/**
 * Check if a dependency is registered
 */
export function isDependencyRegistered(dependencyId: string): boolean {
  return resolveDependency(dependencyId) !== null;
}
