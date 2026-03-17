import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PopupDisplay } from "@/components/popup-display";
import imgCleanStation from "@assets/product_clean_station.png";
import imgHandyVacuum from "@assets/product_handy_vacuum.png";
import imgMopRobot from "@assets/product_mop_robot.png";
import imgHumidifier from "@assets/product_humidifier.png";
import imgMiniWasher from "@assets/product_mini_washer.png";
import imgShoeDryer from "@assets/product_shoe_dryer.png";
import imgSandwichMaker from "@assets/product_sandwich_maker.png";
import imgMultiOven from "@assets/product_multi_oven.png";
import imgCarFridge from "@assets/product_car_fridge.png";
import imgJetAirgun from "@assets/product_jet_airgun.png";
import imgEnergyStorage from "@assets/product_energy_storage.png";
import imgOutdoorPowerbank from "@assets/product_outdoor_powerbank.png";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowRight,
  Lightbulb,
  Cog,
  Box,
  Factory,
  Handshake,
  Globe2,
  TrendingUp,
  Shield,
  ChevronRight,
  LogIn,
  LayoutDashboard,
  LogOut,
  Building2,
  Sparkles,
  Search,
  Zap,
  ShoppingBag,
  Mountain,
  Palette,
  Cpu,
  Wrench,
  Settings,
  Store,
  Megaphone,
  Banknote,
  UserPlus,
  Link2,
  Rocket,
  MapPin,
  Calendar,
  Briefcase,
  User,
  Heart,
  Star,
  Award,
  Trophy,
  FileCheck,
  Users,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { isLoggedIn, isAdmin, companyId, isLoading: authLoading } = useAuth();

  const coreServices = [
    { id: "design", icon: Lightbulb, titleKey: "feature.design", descKey: "feature.designDesc" },
    { id: "engineering", icon: Cog, titleKey: "feature.engineering", descKey: "feature.engineeringDesc" },
    { id: "mold", icon: Box, titleKey: "feature.mold", descKey: "feature.moldDesc" },
    { id: "production", icon: Factory, titleKey: "feature.production", descKey: "feature.productionDesc" },
  ];

  const businessServices = [
    { id: "distribution", icon: Globe2, titleKey: "feature.distribution", descKey: "feature.distributionDesc" },
    { id: "investment", icon: TrendingUp, titleKey: "feature.investment", descKey: "feature.investmentDesc" },
  ];

  const keywords = [
    { icon: Heart, labelKey: "company.kw1", descKey: "company.kw1Desc" },
    { icon: Sparkles, labelKey: "company.kw2", descKey: "company.kw2Desc" },
    { icon: Shield, labelKey: "company.kw3", descKey: "company.kw3Desc" },
    { icon: Globe2, labelKey: "company.kw4", descKey: "company.kw4Desc" },
  ];

  const historyTimeline = [
    { yearKey: "history.2014", descKey: "history.2014Desc", highlight: false },
    { yearKey: "history.2016", descKey: "history.2016Desc", highlight: true },
    { yearKey: "history.2020", descKey: "history.2020Desc", highlight: false },
    { yearKey: "history.2022", descKey: "history.2022Desc", highlight: true },
    { yearKey: "history.2024", descKey: "history.2024Desc", highlight: false },
  ];

  const productCategories = [
    { labelKey: "products.cleaner", itemsKey: "products.cleanerItems", icon: Zap, color: "bg-blue-500/10 text-blue-600" },
    { labelKey: "products.life", itemsKey: "products.lifeItems", icon: ShoppingBag, color: "bg-green-500/10 text-green-600" },
    { labelKey: "products.kitchen", itemsKey: "products.kitchenItems", icon: Factory, color: "bg-amber-500/10 text-amber-600" },
    { labelKey: "products.outdoorCat", itemsKey: "products.outdoorItems", icon: Mountain, color: "bg-purple-500/10 text-purple-600" },
  ];

  const performanceStats = [
    { valueKey: "products.stat1Value", labelKey: "products.stat1Label", icon: Trophy },
    { valueKey: "products.stat2Value", labelKey: "products.stat2Label", icon: Award },
    { valueKey: "products.stat3Value", labelKey: "products.stat3Label", icon: Star },
    { valueKey: "products.stat4Value", labelKey: "products.stat4Label", icon: FileCheck },
  ];

  const omdStages = [
    { icon: Palette, labelKey: "about.omdDesign", color: "bg-purple-500/10 text-purple-600", service: "design" },
    { icon: Cpu, labelKey: "about.omdCircuit", color: "bg-blue-500/10 text-blue-600", service: "engineering" },
    { icon: Wrench, labelKey: "about.omdMechanical", color: "bg-amber-500/10 text-amber-600", service: "engineering" },
    { icon: Settings, labelKey: "about.omdMold", color: "bg-green-500/10 text-green-600", service: "mold" },
  ];

  const partnerTypes = [
    { icon: Store, labelKey: "collab.distributor", descKey: "collab.distributorDesc", color: "bg-blue-500/10 text-blue-600" },
    { icon: Megaphone, labelKey: "collab.branding", descKey: "collab.brandingDesc", color: "bg-purple-500/10 text-purple-600" },
    { icon: Banknote, labelKey: "collab.investor", descKey: "collab.investorDesc", color: "bg-green-500/10 text-green-600" },
  ];

  const collabSteps = [
    { icon: UserPlus, titleKey: "collab.step1Title", descKey: "collab.step1Desc", num: "01" },
    { icon: Link2, titleKey: "collab.step2Title", descKey: "collab.step2Desc", num: "02" },
    { icon: Rocket, titleKey: "collab.step3Title", descKey: "collab.step3Desc", num: "03" },
  ];

  const synergies = [
    { key: "collab.synergy1", icons: [Store, Megaphone] },
    { key: "collab.synergy2", icons: [Banknote, Handshake] },
    { key: "collab.synergy3", icons: [Megaphone, Banknote, Store] },
  ];

  const { data: siteSettings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", isAdmin ? "/api/admin/logout" : "/api/auth/logout");
    },
    onSuccess: () => {
      window.location.reload();
    },
  });

  const stats = [
    { value: siteSettings?.stat_partners || "500+", labelKey: "landing.partnersWorldwide" },
    { value: siteSettings?.stat_countries || "50+", labelKey: "landing.countriesReached" },
    { value: siteSettings?.stat_products || "10K+", labelKey: "landing.productsDelivered" },
    { value: siteSettings?.stat_years || "15+", labelKey: "landing.yearsExperience" },
  ];

  const handleInquiryCta = () => {
    if (isAdmin) setLocation("/dashboard");
    else if (isLoggedIn && companyId) setLocation(`/inquiry/${companyId}`);
    else setLocation("/register");
  };

  const handleCollabInquiry = () => {
    if (isAdmin) setLocation("/dashboard");
    else if (isLoggedIn && companyId) setLocation(`/inquiry/${companyId}?service=collaboration`);
    else setLocation("/service-inquiry/collaboration");
  };

  const navRightContent = authLoading ? null : isLoggedIn ? (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation(isAdmin ? "/dashboard" : "/my-dashboard")} data-testid="button-dashboard-nav">
        <LayoutDashboard className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{isAdmin ? t("nav.adminDashboard") : t("nav.myDashboard")}</span>
      </Button>
      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs gap-1" onClick={() => logoutMutation.mutate()} data-testid="button-logout-nav">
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
      <PopupDisplay />
      <NavHeader showBack={false} rightContent={navRightContent} />

      {/* ========== PAGE 1: Company Introduction ========== */}
      <section className="pt-12 pb-8 px-4 sm:px-6" id="about">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs sm:text-sm tracking-[0.2em] text-primary font-medium mb-3" data-testid="text-tagline">{t("company.tagline")}</p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4" data-testid="text-about-title">AUTOMO</h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">{t("company.introDesc")}</p>
        </div>
      </section>

      <section className="py-6 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <Card className="border-primary/20">
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm" data-testid="company-info-grid">
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div><p className="text-xs text-muted-foreground">{t("company.name")}</p><p className="font-medium text-xs sm:text-sm">{t("company.businessValue")}</p></div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div><p className="text-xs text-muted-foreground">{t("company.ceo")}</p><p className="font-medium text-xs sm:text-sm">{t("company.ceoName")}</p></div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div><p className="text-xs text-muted-foreground">{t("company.location")}</p><p className="font-medium text-xs sm:text-sm">{t("company.locationValue")}</p></div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div><p className="text-xs text-muted-foreground">{t("company.since")}</p><p className="font-medium text-xs sm:text-sm">{t("company.sinceValue")}</p></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {keywords.map((kw) => (
              <Card key={kw.labelKey} data-testid={`card-kw-${kw.labelKey}`}>
                <CardContent className="p-4 text-center">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <kw.icon className="w-4 h-4 text-primary" />
                  </div>
                  <p className="font-semibold text-sm mb-1">{t(kw.labelKey)}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed">{t(kw.descKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold mb-4 text-center">{t("company.orgTitle")}</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <Card data-testid="card-org-korea">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center"><Building2 className="w-4 h-4 text-primary" /></div>
                  <h3 className="font-semibold text-sm">{t("company.orgKorea")}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{t("company.orgKoreaDesc")}</p>
              </CardContent>
            </Card>
            <Card data-testid="card-org-china">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center"><Globe2 className="w-4 h-4 text-primary" /></div>
                  <h3 className="font-semibold text-sm">{t("company.orgChina")}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{t("company.orgChinaDesc")}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ========== PAGE 2: History ========== */}
      <section className="py-10 px-4 sm:px-6 bg-primary text-primary-foreground" id="history">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2" data-testid="text-history-title">{t("history.title")}</h2>
            <p className="text-xs sm:text-sm opacity-90">{t("history.subtitle")}</p>
          </div>
          <div className="relative">
            <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-px bg-white/20 sm:-translate-x-px" />
            <div className="space-y-6">
              {historyTimeline.map((item, idx) => (
                <div key={item.yearKey} className={`relative flex items-start gap-4 ${idx % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"}`} data-testid={`timeline-${idx}`}>
                  <div className="hidden sm:block sm:w-[calc(50%-1.5rem)] sm:flex-shrink-0" />
                  <div className="relative z-10 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <div className="w-3 h-3 rounded-full bg-white" />
                  </div>
                  <div className={`flex-1 sm:w-[calc(50%-1.5rem)] sm:flex-shrink-0 ${idx % 2 === 0 ? "sm:text-left" : "sm:text-right"}`}>
                    <div className="bg-white/10 rounded-lg p-3 sm:p-4">
                      <p className="font-bold text-sm sm:text-base mb-1.5">{t(item.yearKey)}</p>
                      <div className="text-[10px] sm:text-xs opacity-90 leading-relaxed whitespace-pre-line">{t(item.descKey)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========== PAGE 3: Products & Performance ========== */}
      <section className="py-10 px-4 sm:px-6" id="products">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2" data-testid="text-products-title">{t("products.title")}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">{t("products.subtitle")}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {productCategories.map((cat) => (
              <Card key={cat.labelKey} data-testid={`card-product-${cat.labelKey}`}>
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-md ${cat.color.split(" ")[0]} flex items-center justify-center mb-2`}>
                    <cat.icon className={`w-4 h-4 ${cat.color.split(" ")[1]}`} />
                  </div>
                  <h3 className="font-semibold text-sm mb-1.5">{t(cat.labelKey)}</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{t(cat.itemsKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {performanceStats.map((stat) => (
              <Card key={stat.labelKey} className="border-primary/20" data-testid={`card-stat-${stat.labelKey}`}>
                <CardContent className="p-4 text-center">
                  <stat.icon className="w-5 h-5 text-primary mx-auto mb-1.5" />
                  <p className="text-xl sm:text-2xl font-bold text-primary">{t(stat.valueKey)}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">{t(stat.labelKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-primary/20" data-testid="card-clients">
            <CardContent className="p-5">
              <div className="flex items-center gap-2.5 mb-2">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-sm sm:text-base">{t("products.clients")}</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{t("products.clientsDesc")}</p>
              <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                <Badge variant="secondary" className="text-[10px]">Samsung</Badge>
                <Badge variant="secondary" className="text-[10px]">Hi-Mart</Badge>
                <Badge variant="secondary" className="text-[10px]">SK</Badge>
                <Badge variant="secondary" className="text-[10px]">iRiver</Badge>
                <Badge variant="secondary" className="text-[10px]">Corelle</Badge>
                <Badge variant="outline" className="text-[10px]">50+</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ========== PRODUCT GALLERY ========== */}
      <section className="py-12 px-4 sm:px-6 bg-muted/20 border-y" id="product-gallery">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2">제품 소개</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">AUTOMO의 다양한 가전제품을 소개합니다</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { img: imgCleanStation, name: "클린 스테이션", category: "CLEANER" },
              { img: imgHandyVacuum, name: "핸디 청소기", category: "CLEANER" },
              { img: imgMopRobot, name: "물걸레 로봇 청소기", category: "CLEANER" },
              { img: imgHumidifier, name: "가습기", category: "LIFE" },
              { img: imgMiniWasher, name: "소형 세탁기", category: "LIFE" },
              { img: imgShoeDryer, name: "신발 건조기", category: "LIFE" },
              { img: imgSandwichMaker, name: "샌드위치 메이커", category: "KITCHEN" },
              { img: imgMultiOven, name: "멀티 오븐", category: "KITCHEN" },
              { img: imgCarFridge, name: "차량용 냉장고 50L", category: "OUTDOOR" },
              { img: imgJetAirgun, name: "제트 에어건", category: "OUTDOOR" },
              { img: imgEnergyStorage, name: "에너지 스토리지 파워", category: "OUTDOOR" },
              { img: imgOutdoorPowerbank, name: "아웃도어 파워뱅크", category: "OUTDOOR" },
            ].map((product) => (
              <div
                key={product.name}
                className="group relative rounded-xl overflow-hidden bg-white shadow-sm border border-border/50 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] overflow-hidden bg-gray-50">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 pt-6">
                  <span className="inline-block text-[9px] font-semibold tracking-wider text-white/70 mb-0.5">{product.category}</span>
                  <p className="text-white text-xs sm:text-sm font-semibold leading-tight">{product.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SECTION 4: From Idea to Product (Platform Intro) ========== */}
      <section className="pt-12 pb-10 px-4 sm:px-6 bg-primary text-primary-foreground" id="idea-to-product">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-medium mb-6">
            <Shield className="w-3.5 h-3.5" />
            {t("landing.badge")}
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-4 leading-tight">
            {t("landing.title1")}
            <br />
            <span className="opacity-90">{t("landing.title2")}</span>
          </h2>
          <p className="text-sm sm:text-base opacity-90 max-w-2xl mx-auto mb-8 leading-relaxed">
            {t("landing.subtitle")}
          </p>
          <Button size="default" variant="secondary" onClick={handleInquiryCta} data-testid="button-start-inquiry">
            {isLoggedIn ? t("nav.myDashboard") : t("landing.startInquiry")}
            <ChevronRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 border-b bg-muted/30">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
          {stats.map((stat) => (
            <div key={stat.labelKey} className="text-center" data-testid={`stat-${stat.labelKey}`}>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-primary mb-0.5">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{t(stat.labelKey)}</div>
            </div>
          ))}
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
          <h2 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("about.omdTitle")}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground text-center mb-6 max-w-xl mx-auto">{t("about.omdDesc")}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {omdStages.map((stage, idx) => (
              <Card key={stage.labelKey} className="hover-elevate cursor-pointer" onClick={() => setLocation(`/services/${stage.service}`)} data-testid={`card-omd-${idx}`}>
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

      <section className="py-8 px-4 sm:px-6">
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

      {/* ========== SECTION 5: Collaboration Platform ========== */}
      <section className="pt-10 pb-8 px-4 sm:px-6 border-t" id="collaboration">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            <Handshake className="w-3.5 h-3.5" />
            {t("nav.collaboration")}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold mb-3" data-testid="text-collab-title">{t("collab.title")}</h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">{t("collab.subtitle")}</p>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 bg-muted/30 border-y">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("collab.concept")}</h3>
          <p className="text-xs sm:text-sm text-muted-foreground text-center mb-6 max-w-xl mx-auto">{t("collab.conceptDesc")}</p>
          <div className="grid md:grid-cols-3 gap-4">
            {partnerTypes.map((pt) => (
              <Card key={pt.labelKey} className="hover-elevate" data-testid={`card-partner-${pt.labelKey}`}>
                <CardContent className="p-5">
                  <div className={`w-10 h-10 rounded-md ${pt.color.split(" ")[0]} flex items-center justify-center mb-3`}>
                    <pt.icon className={`w-5 h-5 ${pt.color.split(" ")[1]}`} />
                  </div>
                  <h4 className="font-semibold text-sm sm:text-base mb-1.5">{t(pt.labelKey)}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{t(pt.descKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-lg sm:text-xl font-bold mb-6 text-center">{t("collab.howItWorks")}</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {collabSteps.map((step, idx) => (
              <div key={step.titleKey} className="relative" data-testid={`step-collab-${idx}`}>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary">{step.num}</span>
                      </div>
                      <step.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h4 className="font-semibold text-sm sm:text-base mb-1.5">{t(step.titleKey)}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t(step.descKey)}</p>
                  </CardContent>
                </Card>
                {idx < collabSteps.length - 1 && (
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
          <h3 className="text-lg sm:text-xl font-bold mb-2 text-center">{t("collab.synergy")}</h3>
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
          <h3 className="text-lg sm:text-xl font-bold mb-2">{t("collab.ctaTitle")}</h3>
          <p className="text-xs sm:text-sm opacity-90 mb-5">{t("collab.ctaDesc")}</p>
          <Button size="default" variant="secondary" onClick={handleCollabInquiry} data-testid="button-collab-inquiry">
            {t("collab.submitInquiry")}
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* ========== SECTION 6: Service Guide ========== */}
      <section className="py-12 px-4 sm:px-6" id="services">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-xl sm:text-2xl font-bold mb-3">{t("landing.whatWeOffer")}</h2>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">{t("landing.offerSubtitle")}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {coreServices.map((f) => (
              <Card key={f.id} className="group hover-elevate cursor-pointer" onClick={() => setLocation(`/services/${f.id}`)} data-testid={`card-feature-${f.id}`}>
                <CardContent className="p-4">
                  <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center mb-3">
                    <f.icon className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1">{t(f.titleKey)}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{t(f.descKey)}</p>
                  <span className="inline-flex items-center gap-0.5 text-primary text-xs font-medium mt-2 group-hover:underline">
                    {t("service.learnMore")}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {businessServices.map((f) => (
              <Card key={f.id} className="group hover-elevate cursor-pointer" onClick={() => setLocation(`/services/${f.id}`)} data-testid={`card-feature-${f.id}`}>
                <CardContent className="p-4">
                  <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center mb-3">
                    <f.icon className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1">{t(f.titleKey)}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{t(f.descKey)}</p>
                  <span className="inline-flex items-center gap-0.5 text-primary text-xs font-medium mt-2 group-hover:underline">
                    {t("service.learnMore")}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <Lightbulb className="w-10 h-10 mx-auto mb-4 opacity-80" />
          <h2 className="text-xl sm:text-2xl font-bold mb-3">{t("landing.readyToPartner")}</h2>
          <p className="text-sm sm:text-base opacity-90 mb-6 leading-relaxed">{t("landing.readySubtitle")}</p>
          <Button size="default" variant="secondary" onClick={handleInquiryCta} data-testid="button-register-cta">
            {isLoggedIn ? t("landing.startInquiry") : t("landing.registerCompany")}
            <ArrowRight className="ml-1 w-4 h-4" />
          </Button>
        </div>
      </section>

      <footer className="py-6 px-4 sm:px-6 border-t">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">A</span>
            </div>
            <span className="font-semibold text-sm">AUTOMO</span>
          </div>
          <p className="text-xs text-muted-foreground">{t("landing.inquirySystem")}</p>
        </div>
      </footer>
    </div>
  );
}
