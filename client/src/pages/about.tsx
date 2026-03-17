import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import {
  Sparkles, Search, Lightbulb, Cog, Box, Factory,
  ArrowRight, ChevronRight, Zap, ShoppingBag, Mountain,
  Palette, Cpu, Wrench, Settings,
} from "lucide-react";

export default function About() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { isLoggedIn, isAdmin, companyId } = useAuth();

  const handleInquiry = () => {
    if (isAdmin) setLocation("/dashboard");
    else if (isLoggedIn && companyId) setLocation(`/inquiry/${companyId}`);
    else setLocation("/register");
  };

  const mainItems = [
    { icon: Zap, labelKey: "about.smallAppliances" },
    { icon: ShoppingBag, labelKey: "about.dailyGoods" },
    { icon: Mountain, labelKey: "about.outdoor" },
  ];

  const omdStages = [
    { icon: Palette, labelKey: "about.omdDesign", color: "bg-purple-500/10 text-purple-600" },
    { icon: Cpu, labelKey: "about.omdCircuit", color: "bg-blue-500/10 text-blue-600" },
    { icon: Wrench, labelKey: "about.omdMechanical", color: "bg-amber-500/10 text-amber-600" },
    { icon: Settings, labelKey: "about.omdMold", color: "bg-green-500/10 text-green-600" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />

      <section className="pt-10 pb-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4">AUTOMO</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold mb-3" data-testid="text-about-title">{t("about.title")}</h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">{t("about.subtitle")}</p>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-4">
          <Card className="border-primary/20" data-testid="card-new-product">
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-2">{t("about.newProductDev")}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{t("about.newProductDevDesc")}</p>
            </CardContent>
          </Card>
          <Card className="border-primary/20" data-testid="card-sourcing">
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-3">
                <Search className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-2">{t("about.productSourcing")}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{t("about.productSourcingDesc")}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-4 text-center">{t("about.mainItems")}</h2>
          <div className="grid grid-cols-3 gap-3">
            {mainItems.map((item) => (
              <Card key={item.labelKey} data-testid={`card-item-${item.labelKey}`}>
                <CardContent className="p-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium">{t(item.labelKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("about.omdTitle")}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground text-center mb-6 max-w-xl mx-auto">{t("about.omdDesc")}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {omdStages.map((stage, idx) => (
              <Card key={stage.labelKey} className="hover-elevate cursor-pointer" onClick={() => {
                const serviceMap = ["design", "engineering", "engineering", "mold"];
                setLocation(`/services/${serviceMap[idx]}`);
              }} data-testid={`card-omd-${idx}`}>
                <CardContent className="p-4 text-center">
                  <div className={`w-10 h-10 rounded-md ${stage.color.split(" ")[0]} flex items-center justify-center mx-auto mb-2`}>
                    <stage.icon className={`w-5 h-5 ${stage.color.split(" ")[1]}`} />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold">{t(stage.labelKey)}</p>
                  <ChevronRight className="w-3 h-3 text-muted-foreground mx-auto mt-1" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-4">
          <Card data-testid="card-full-process">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Factory className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-base">{t("about.fullProcess")}</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{t("about.fullProcessDesc")}</p>
              <div className="flex items-center gap-1.5 mt-4 flex-wrap">
                <Badge variant="outline" className="text-[10px]">OMD</Badge>
                <Badge variant="outline" className="text-[10px]">OEM</Badge>
                <Badge variant="outline" className="text-[10px]">ODM</Badge>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-sourcing-process">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Search className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-base">{t("about.sourcingProcess")}</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{t("about.sourcingProcessDesc")}</p>
              <div className="flex items-center gap-1.5 mt-4 flex-wrap text-[10px]">
                <Badge variant="secondary">{t("inquiry.targetPrice")}</Badge>
                <Badge variant="secondary">{t("inquiry.estimatedQuantity")}</Badge>
                <Badge variant="secondary">{t("inquiry.launchSchedule")}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <Lightbulb className="w-8 h-8 mx-auto mb-3 opacity-80" />
          <h2 className="text-lg sm:text-xl font-bold mb-2">{t("about.ctaTitle")}</h2>
          <p className="text-xs sm:text-sm opacity-90 mb-5">{t("about.ctaDesc")}</p>
          <Button size="default" variant="secondary" onClick={handleInquiry} data-testid="button-about-inquiry">
            {isLoggedIn ? t("landing.startInquiry") : t("landing.registerCompany")}
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
