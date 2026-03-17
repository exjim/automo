import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import {
  Handshake, Globe2, TrendingUp, Palette,
  ArrowRight, UserPlus, Link2, Rocket,
  Store, Megaphone, Banknote,
} from "lucide-react";

export default function Collaboration() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { isLoggedIn, isAdmin, companyId } = useAuth();

  const handleInquiry = () => {
    if (isAdmin) setLocation("/dashboard");
    else if (isLoggedIn && companyId) setLocation(`/inquiry/${companyId}?service=collaboration`);
    else setLocation("/service-inquiry/collaboration");
  };

  const partnerTypes = [
    { icon: Store, labelKey: "collab.distributor", descKey: "collab.distributorDesc", color: "bg-blue-500/10 text-blue-600" },
    { icon: Megaphone, labelKey: "collab.branding", descKey: "collab.brandingDesc", color: "bg-purple-500/10 text-purple-600" },
    { icon: Banknote, labelKey: "collab.investor", descKey: "collab.investorDesc", color: "bg-green-500/10 text-green-600" },
  ];

  const steps = [
    { icon: UserPlus, titleKey: "collab.step1Title", descKey: "collab.step1Desc", num: "01" },
    { icon: Link2, titleKey: "collab.step2Title", descKey: "collab.step2Desc", num: "02" },
    { icon: Rocket, titleKey: "collab.step3Title", descKey: "collab.step3Desc", num: "03" },
  ];

  const synergies = [
    { key: "collab.synergy1", icons: [Store, Megaphone] },
    { key: "collab.synergy2", icons: [Banknote, Handshake] },
    { key: "collab.synergy3", icons: [Megaphone, Banknote, Store] },
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />

      <section className="pt-10 pb-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            <Handshake className="w-3.5 h-3.5" />
            {t("nav.collaboration")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-3" data-testid="text-collab-title">{t("collab.title")}</h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">{t("collab.subtitle")}</p>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("collab.concept")}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground text-center mb-6 max-w-xl mx-auto">{t("collab.conceptDesc")}</p>
          <div className="grid md:grid-cols-3 gap-4">
            {partnerTypes.map((pt) => (
              <Card key={pt.labelKey} className="hover-elevate" data-testid={`card-partner-${pt.labelKey}`}>
                <CardContent className="p-5">
                  <div className={`w-10 h-10 rounded-md ${pt.color.split(" ")[0]} flex items-center justify-center mb-3`}>
                    <pt.icon className={`w-5 h-5 ${pt.color.split(" ")[1]}`} />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1.5">{t(pt.labelKey)}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{t(pt.descKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-6 text-center">{t("collab.howItWorks")}</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {steps.map((step, idx) => (
              <div key={step.titleKey} className="relative" data-testid={`step-collab-${idx}`}>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary">{step.num}</span>
                      </div>
                      <step.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-sm sm:text-base mb-1.5">{t(step.titleKey)}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t(step.descKey)}</p>
                  </CardContent>
                </Card>
                {idx < steps.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                    <ArrowRight className="w-4 h-4 text-primary" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("collab.synergy")}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground text-center mb-6 max-w-xl mx-auto">{t("collab.synergyDesc")}</p>
          <div className="space-y-3">
            {synergies.map((syn, idx) => (
              <Card key={idx} data-testid={`card-synergy-${idx}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="flex items-center gap-1 shrink-0">
                    {syn.icons.map((Icon, i) => (
                      <div key={i} className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm font-medium">{t(syn.key)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <Handshake className="w-8 h-8 mx-auto mb-3 opacity-80" />
          <h2 className="text-lg sm:text-xl font-bold mb-2">{t("collab.ctaTitle")}</h2>
          <p className="text-xs sm:text-sm opacity-90 mb-5">{t("collab.ctaDesc")}</p>
          <Button size="default" variant="secondary" onClick={handleInquiry} data-testid="button-collab-inquiry">
            {t("collab.submitInquiry")}
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
