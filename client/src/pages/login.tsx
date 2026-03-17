import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { Building2, Loader2 } from "lucide-react";

export default function Login() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/login", { identifier, password });
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/check"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/check"] });
      if (data.isAdmin) {
        setLocation("/dashboard");
      } else {
        setLocation("/my-dashboard");
      }
    },
    onError: () => {
      toast({
        title: t("login.failed"),
        description: t("login.invalidCredentials"),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <div className="max-w-sm mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold mb-1.5" data-testid="text-login-title">{t("login.title")}</h1>
          <p className="text-xs text-muted-foreground">{t("login.subtitle")}</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              <div className="space-y-2">
                <Label htmlFor="identifier">{t("login.identifier")}</Label>
                <Input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t("login.identifierPlaceholder")}
                  autoComplete="off"
                  data-testid="input-login-identifier"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t("login.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("login.passwordPlaceholder")}
                  autoComplete="new-password"
                  data-testid="input-login-password"
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={mutation.isPending || !identifier || !password}
                data-testid="button-login"
              >
                {mutation.isPending ? (
                  <><Loader2 className="mr-2 w-4 h-4 animate-spin" />{t("login.loggingIn")}</>
                ) : (
                  t("login.login")
                )}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                {t("login.noAccount")}{" "}
                <button
                  onClick={() => setLocation("/register")}
                  className="text-primary hover:underline font-medium"
                  data-testid="link-register"
                >
                  {t("login.registerHere")}
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
