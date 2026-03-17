import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  ArrowRight,
  Lightbulb,
  Cog,
  Box,
  Factory,
  Handshake,
  Globe2,
  TrendingUp,
  CheckCircle2,
  LogIn,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
} from "lucide-react";

interface ServiceData {
  id: string;
  icon: LucideIcon;
  titleKey: string;
  descKey: string;
  detailDescKey: string;
  capabilities: string[];
}

const serviceMap: Record<string, ServiceData> = {
  design: {
    id: "design",
    icon: Lightbulb,
    titleKey: "feature.design",
    descKey: "feature.designDesc",
    detailDescKey: "service.design.detail",
    capabilities: [
      "service.design.cap1",
      "service.design.cap2",
      "service.design.cap3",
      "service.design.cap4",
      "service.design.cap5",
    ],
  },
  engineering: {
    id: "engineering",
    icon: Cog,
    titleKey: "feature.engineering",
    descKey: "feature.engineeringDesc",
    detailDescKey: "service.engineering.detail",
    capabilities: [
      "service.engineering.cap1",
      "service.engineering.cap2",
      "service.engineering.cap3",
      "service.engineering.cap4",
      "service.engineering.cap5",
    ],
  },
  mold: {
    id: "mold",
    icon: Box,
    titleKey: "feature.mold",
    descKey: "feature.moldDesc",
    detailDescKey: "service.mold.detail",
    capabilities: [
      "service.mold.cap1",
      "service.mold.cap2",
      "service.mold.cap3",
      "service.mold.cap4",
      "service.mold.cap5",
    ],
  },
  production: {
    id: "production",
    icon: Factory,
    titleKey: "feature.production",
    descKey: "feature.productionDesc",
    detailDescKey: "service.production.detail",
    capabilities: [
      "service.production.cap1",
      "service.production.cap2",
      "service.production.cap3",
      "service.production.cap4",
      "service.production.cap5",
    ],
  },
  collaboration: {
    id: "collaboration",
    icon: Handshake,
    titleKey: "feature.collaboration",
    descKey: "feature.collaborationDesc",
    detailDescKey: "service.collaboration.detail",
    capabilities: [
      "service.collaboration.cap1",
      "service.collaboration.cap2",
      "service.collaboration.cap3",
      "service.collaboration.cap4",
    ],
  },
  distribution: {
    id: "distribution",
    icon: Globe2,
    titleKey: "feature.distribution",
    descKey: "feature.distributionDesc",
    detailDescKey: "service.distribution.detail",
    capabilities: [
      "service.distribution.cap1",
      "service.distribution.cap2",
      "service.distribution.cap3",
      "service.distribution.cap4",
    ],
  },
  investment: {
    id: "investment",
    icon: TrendingUp,
    titleKey: "feature.investment",
    descKey: "feature.investmentDesc",
    detailDescKey: "service.investment.detail",
    capabilities: [
      "service.investment.cap1",
      "service.investment.cap2",
      "service.investment.cap3",
      "service.investment.cap4",
    ],
  },
};

export default function ServiceDetail() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { isLoggedIn, isAdmin, companyId, isLoading: authLoading } = useAuth();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", isAdmin ? "/api/admin/logout" : "/api/auth/logout");
    },
    onSuccess: () => {
      window.location.reload();
    },
  });

  const service = serviceMap[serviceId || ""];

  if (!service) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-service-not-found">{t("service.notFound")}</h1>
          <Button onClick={() => setLocation("/")} data-testid="button-back-home">
            {t("nav.home")}
          </Button>
        </div>
      </div>
    );
  }

  const Icon = service.icon;

  const handleInquiryCta = () => {
    setLocation(`/service-inquiry/${service.id}`);
  };

  const navRightContent = authLoading ? null : isLoggedIn ? (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        className="h-8 px-2.5 text-xs gap-1"
        onClick={() => setLocation(isAdmin ? "/dashboard" : "/my-dashboard")}
        data-testid="button-dashboard-nav"
      >
        <LayoutDashboard className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{isAdmin ? t("nav.adminDashboard") : t("nav.myDashboard")}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs gap-1"
        onClick={() => logoutMutation.mutate()}
        data-testid="button-logout-nav"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{t("nav.logout")}</span>
      </Button>
    </div>
  ) : (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation("/login")} data-testid="button-login-nav">
        <LogIn className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{t("nav.login")}</span>
      </Button>
      <Button size="sm" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation("/register")} data-testid="button-get-started-nav">
        <span className="hidden sm:inline">{t("nav.getStarted")}</span>
        <span className="sm:hidden">{t("nav.login")}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <NavHeader rightContent={navRightContent} />

      <section className="pt-10 pb-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 sm:w-7 sm:h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold" data-testid="text-service-title">
                {t(service.titleKey)}
              </h1>
            </div>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6" data-testid="text-service-desc">
            {t(service.descKey)}
          </p>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 border-t bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-3" data-testid="text-service-detail-heading">
            {t("service.overview")}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-8" data-testid="text-service-detail-desc">
            {t(service.detailDescKey)}
          </p>

          <h2 className="text-lg sm:text-xl font-bold mb-4">{t("service.capabilities")}</h2>
          <div className="grid sm:grid-cols-2 gap-3 mb-8">
            {service.capabilities.map((capKey, idx) => (
              <Card key={idx} data-testid={`card-capability-${idx}`}>
                <CardContent className="p-3 sm:p-4 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-xs sm:text-sm leading-relaxed">{t(capKey)}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <Icon className="w-9 h-9 mx-auto mb-4 opacity-80" />
          <h2 className="text-lg sm:text-xl font-bold mb-3">
            {t("service.ctaTitle")}
          </h2>
          <p className="text-sm opacity-90 mb-6 leading-relaxed">
            {isLoggedIn ? t("service.ctaSubtitleLoggedIn") : t("service.ctaSubtitle")}
          </p>
          <Button size="default" variant="secondary" onClick={handleInquiryCta} data-testid="button-service-inquiry">
            {isLoggedIn ? t("service.ctaLoggedIn") : t("landing.startInquiry")}
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
