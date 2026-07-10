export interface AuditReport {
  valid: boolean;
  violations: string[];
}

function stripComments(content: string): string {
  // Strip single line (//...) and multi-line (/*...*/) comments
  return content.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
}

export class CapstoneAuditor {
  // 1. Audit React Router configuration files
  public auditRouterConfig(content: string): AuditReport {
    const violations: string[] = [];
    const code = stripComments(content);

    if (!/\bOutlet\b/.test(code)) {
      violations.push("Router Compliance Error: Nested layouts must render child content using `<Outlet />` tags.");
    }

    if (!/\bNavigate\b/.test(code) && !/\bredirect\b/.test(code)) {
      violations.push("Router Compliance Error: Protected layouts must redirect unauthorized requests to `/login`.");
    }

    if (!/searchParams|useSearchParams/i.test(code)) {
      violations.push("Router Compliance Error: Filters must sync table states to URL search parameters.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }

  // 2. Audit TanStack Query optimistic mutations
  public auditQueryCache(content: string): AuditReport {
    const violations: string[] = [];
    const code = stripComments(content);

    const hasOnMutate = /\bonMutate\b/i.test(code);
    const hasOnError = /\bonError\b/i.test(code);
    const hasQueryClient = /useQueryClient|queryClient/i.test(code);

    if (!hasOnMutate) {
      violations.push("Cache Compliance Error: Mutations must implement an `onMutate` handler to update cache values optimistically.");
    }

    if (!hasOnError) {
      violations.push("Cache Compliance Error: Mutations must implement an `onError` handler to restore the original cache snapshot during failures.");
    }

    if (!hasQueryClient) {
      violations.push("Cache Compliance Error: Mutations must instantiate a QueryClient instance to manipulate cache data.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }

  // 3. Audit Zustand global state stores
  public auditGlobalStateStore(content: string): AuditReport {
    const violations: string[] = [];
    const code = stripComments(content);

    const hasCreate = /\bcreate\b/.test(code);
    const hasZustand = /zustand/i.test(code);

    if (!hasCreate || !hasZustand) {
      violations.push("State Compliance Error: Global state stores must configure Zustand hooks.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }

  // 4. Audit MSW test setup code
  public auditTestMocks(content: string): AuditReport {
    const violations: string[] = [];
    const code = stripComments(content);

    const hasSetupServer = /setupServer/i.test(code);
    const hasHandlers = /handlers|rest\.|http\./i.test(code);

    if (!hasSetupServer || !hasHandlers) {
      violations.push("Testing Compliance Error: Test files must intercept API calls using MSW `setupServer` and handlers.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }
}
