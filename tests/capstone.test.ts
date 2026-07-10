import { CapstoneAuditor } from '../src/capstoneAuditor';

describe('React Dashboard Capstone Part 1 Auditor Tests', () => {
  let auditor: CapstoneAuditor;

  beforeEach(() => {
    auditor = new CapstoneAuditor();
  });

  describe('React Router configuration audits', () => {
    test('should pass validation on nested layout outlet and redirects', () => {
      const content = `
        import { Outlet, Navigate } from 'react-router-dom';
        import { useSearchParams } from 'react-router-dom';

        export function ProtectedLayout() {
          const [searchParams] = useSearchParams();
          return (
            <div>
              <Navigate to="/login" />
              <Outlet />
            </div>
          );
        }
      `;
      const report = auditor.auditRouterConfig(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag routers missing child Outlet tags', () => {
      const content = `
        import { Navigate } from 'react-router-dom';
        import { useSearchParams } from 'react-router-dom';

        export function ProtectedLayout() {
          const [searchParams] = useSearchParams();
          return (
            <div>
              <Navigate to="/login" />
            </div>
          ); // Missing Outlet
        `;
      const report = auditor.auditRouterConfig(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Nested layouts must render child content");
    });

    test('should flag filters missing URL parameter syncing', () => {
      const content = `
        import { Outlet, Navigate } from 'react-router-dom';

        export function ProtectedLayout() {
          return (
            <div>
              <Navigate to="/login" />
              <Outlet />
            </div>
          );
        }
      `; // Missing searchParams / useSearchParams
      const report = auditor.auditRouterConfig(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("Filters must sync table states");
    });
  });

  describe('TanStack Query mutations audits', () => {
    test('should pass validation on optimistic rollback hooks', () => {
      const content = `
        const queryClient = useQueryClient();
        return useMutation({
          onMutate: async (vars) => {
            return { previousData };
          },
          onError: (err, vars, context) => {
            queryClient.setQueryData(['users'], context.previousData);
          }
        });
      `;
      const report = auditor.auditQueryCache(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag mutations missing onError rollback callbacks', () => {
      const content = `
        const queryClient = useQueryClient();
        return useMutation({
          onMutate: async (vars) => {
            return { previousData };
          }
        }); // Missing onError
      `;
      const report = auditor.auditQueryCache(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("implement an `onError` handler");
    });
  });

  describe('Zustand global stores audits', () => {
    test('should pass on valid Zustand stores', () => {
      const content = `
        import { create } from 'zustand';
        export const useAuthStore = create((set) => ({
          user: null
        }));
      `;
      const report = auditor.auditGlobalStateStore(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag configurations omitting Zustand hooks', () => {
      const content = `
        import React from 'react';
        export const AuthContext = React.createContext(null);
      `; // Context, not Zustand
      const report = auditor.auditGlobalStateStore(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must configure Zustand hooks");
    });
  });

  describe('MSW network mock checks', () => {
    test('should pass on tests implementing MSW setupServer and handlers', () => {
      const content = `
        import { setupServer } from 'msw/node';
        import { http, HttpResponse } from 'msw';

        const handlers = [
          http.get('/api/users', () => HttpResponse.json([]))
        ];
        const server = setupServer(...handlers);
      `;
      const report = auditor.auditTestMocks(content);

      expect(report.valid).toBe(true);
      expect(report.violations).toHaveLength(0);
    });

    test('should flag test suites missing network interceptors', () => {
      const content = `
        import { render } from '@testing-library/react';
        test('renders component', () => {
          render(<App />);
        });
      `; // Missing msw setupServer
      const report = auditor.auditTestMocks(content);

      expect(report.valid).toBe(false);
      expect(report.violations[0]).toContain("must intercept API calls using MSW");
    });
  });
});
