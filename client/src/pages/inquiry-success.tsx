import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { CheckCircle2, Home, Plus, LayoutDashboard } from "lucide-react";

export default function InquirySuccess() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12">
        <Card>
          <CardContent className="pt-8 pb-8 text-center">
            <div className="w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-green-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mb-2" data-testid="text-success-title">
              {t("inquiry.submitSuccess")}
            </h1>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              {t("inquiry.submitSuccessDesc")}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setLocation("/")} data-testid="button-go-home-success">
                <Home className="mr-1 w-3.5 h-3.5" />
                {t("inquiry.goHome")}
              </Button>
              <Button size="sm" onClick={() => setLocation("/my-dashboard")} data-testid="button-go-my-dashboard">
                <LayoutDashboard className="mr-1 w-3.5 h-3.5" />
                {t("inquiry.goMyDashboard")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
