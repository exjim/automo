import { useQuery } from "@tanstack/react-query";

interface AuthState {
  isLoggedIn: boolean;
  isAdmin: boolean;
  companyId: string | null;
  isLoading: boolean;
}

export function useAuth(): AuthState {
  const { data: companyAuth, isLoading: companyLoading } = useQuery<{
    loggedIn: boolean;
    companyId: string | null;
  }>({
    queryKey: ["/api/auth/check"],
    staleTime: 30000,
    retry: false,
  });

  const { data: adminAuth, isLoading: adminLoading } = useQuery<{
    isAdmin: boolean;
  }>({
    queryKey: ["/api/admin/check"],
    staleTime: 30000,
    retry: false,
  });

  const isAdmin = adminAuth?.isAdmin ?? false;
  const companyLoggedIn = companyAuth?.loggedIn ?? false;
  const companyId = companyAuth?.companyId ?? null;

  return {
    isLoggedIn: isAdmin || companyLoggedIn,
    isAdmin,
    companyId,
    isLoading: companyLoading || adminLoading,
  };
}
