import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCompanySchema, insertInquirySchema, type InsertCompany, type InsertInquiry } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import {
  ArrowLeft, ArrowRight, Loader2, CheckCircle2, FileText,
  Lightbulb, Cog, Box, Factory, Handshake, Globe2, TrendingUp,
  Building2, Package, Check, Sparkles, Search,
} from "lucide-react";
import type { Company } from "@shared/schema";
import { z } from "zod";

const serviceIcons: Record<string, any> = {
  design: Lightbulb, engineering: Cog, mold: Box, production: Factory,
  collaboration: Handshake, distribution: Globe2, investment: TrendingUp,
};

const validServices = ["design", "engineering", "mold", "production", "collaboration", "distribution", "investment"];

const companySchema = insertCompanySchema.extend({
  companyName: z.string().min(1),
  contactPerson: z.string().min(1),
  email: z.string().min(1).email(),
  phone: z.string().min(1),
  password: z.string().refine((val) => val !== undefined && val !== null && val.length >= 4, "Password must be at least 4 characters"),
});

export default function ServiceInquiry() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { isLoggedIn, isAdmin, companyId, isLoading: authLoading } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedProductType, setSelectedProductType] = useState<string>("");
  const [registeredCompanyId, setRegisteredCompanyId] = useState<string | null>(null);

  const effectiveCompanyId = companyId || registeredCompanyId;
  const needsRegistration = !isLoggedIn && !registeredCompanyId;

  const ServiceIcon = serviceId ? serviceIcons[serviceId] : null;

  const { data: company } = useQuery<Company>({
    queryKey: ["/api/companies", effectiveCompanyId],
    enabled: !!effectiveCompanyId,
  });

  const productTypes = [
    { value: "new", labelKey: "inquiry.newProduct", descKey: "inquiry.newProductDesc", icon: Sparkles },
    { value: "sourcing", labelKey: "inquiry.sourcing", descKey: "inquiry.sourcingDesc", icon: Search },
    { value: "development", labelKey: "inquiry.development", descKey: "inquiry.developmentDesc", icon: Cog },
  ];

  const companyForm = useForm<InsertCompany>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: "", contactPerson: "", email: "", phone: "",
      address: "", businessType: "", registrationNumber: "", website: "", password: "",
    },
  });

  const inquiryForm = useForm<InsertInquiry>({
    resolver: zodResolver(insertInquirySchema),
    defaultValues: {
      companyId: "", productType: "", businessModel: "direct",
      productName: "", productCategory: "", productDescription: "",
      targetMarket: "", estimatedQuantity: "", budget: "", timeline: "",
      certifications: "", additionalNotes: "",
      serviceType: serviceId || "",
      serviceRequirements: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertCompany) => {
      const res = await apiRequest("POST", "/api/companies", data);
      return res.json();
    },
    onSuccess: (newCompany) => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/check"] });
      setRegisteredCompanyId(newCompany.id);
      toast({ title: t("register.success"), description: t("register.successDesc") });
      setCurrentStep(2);
    },
    onError: (error: Error) => {
      toast({ title: t("register.failed"), description: error.message, variant: "destructive" });
    },
  });

  const inquiryMutation = useMutation({
    mutationFn: async (data: InsertInquiry) => {
      const res = await apiRequest("POST", "/api/inquiries", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my/inquiries"] });
      toast({ title: t("inquiry.submitted"), description: t("inquiry.submittedDesc") });
      setLocation("/my-dashboard");
    },
    onError: (error: Error) => {
      toast({ title: t("inquiry.submitFailed"), description: error.message, variant: "destructive" });
    },
  });

  const totalSteps = needsRegistration ? 4 : 3;

  const stepLabels = needsRegistration
    ? [
        { id: 1, labelKey: "register.companyInfo" },
        { id: 2, labelKey: "inquiry.step1" },
        { id: 3, labelKey: "inquiry.step3" },
        { id: 4, labelKey: "inquiry.step4" },
      ]
    : [
        { id: 1, labelKey: "inquiry.step1" },
        { id: 2, labelKey: "inquiry.step3" },
        { id: 3, labelKey: "inquiry.step4" },
      ];

  const getInquiryStep = () => {
    if (needsRegistration) return currentStep - 1;
    return currentStep;
  };

  const canProceed = () => {
    const iStep = getInquiryStep();
    if (needsRegistration && currentStep === 1) return true;
    if (iStep === 1) return selectedProductType !== "";
    return true;
  };

  const handleNext = () => {
    if (needsRegistration && currentStep === 1) {
      companyForm.handleSubmit((data) => registerMutation.mutate(data))();
      return;
    }
    if (currentStep < totalSteps && canProceed()) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > (needsRegistration && registeredCompanyId ? 2 : 1)) {
      setCurrentStep(currentStep - 1);
    } else {
      setLocation(`/services/${serviceId}`);
    }
  };

  const handleSubmit = () => {
    const data: InsertInquiry = {
      ...inquiryForm.getValues(),
      companyId: effectiveCompanyId || "",
      productType: selectedProductType,
      businessModel: "direct",
      serviceType: serviceId || null,
      serviceRequirements: inquiryForm.getValues("serviceRequirements") || null,
    };
    inquiryMutation.mutate(data);
  };

  if (!serviceId || !validServices.includes(serviceId)) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">{t("service.notFound")}</h1>
          <Button onClick={() => setLocation("/")} data-testid="button-back-home">{t("nav.home")}</Button>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="max-w-3xl mx-auto px-6 py-12">
          <Skeleton className="w-full h-80 rounded-md" />
        </div>
      </div>
    );
  }

  const inquiryStep = getInquiryStep();
  const isReviewStep = currentStep === totalSteps;

  return (
    <div className="min-h-screen bg-background">
      <NavHeader
        rightContent={
          company ? (
            <Badge variant="secondary" data-testid="badge-company-name">{company.companyName}</Badge>
          ) : null
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3" data-testid="badge-service-type">
            {ServiceIcon && <ServiceIcon className="w-3.5 h-3.5" />}
            {t(`serviceType.${serviceId}`)}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold mb-1.5" data-testid="text-inquiry-title">
            {t(`serviceType.${serviceId}`)} {t("inquiry.title")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">{t("inquiry.subtitle")}</p>
        </div>

        <div className="flex items-center justify-center mb-8 overflow-x-auto pb-2">
          <div className="flex items-center gap-0.5 min-w-0">
            {stepLabels.map((step, idx) => (
              <div key={step.id} className="flex items-center shrink-0">
                <div
                  className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                    currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : currentStep > step.id
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                  data-testid={`step-${step.id}`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <span className="w-4 h-4 flex items-center justify-center text-[10px] rounded-full">{step.id}</span>
                  )}
                  <span className="hidden lg:inline whitespace-nowrap">{t(step.labelKey)}</span>
                </div>
                {idx < stepLabels.length - 1 && (
                  <div className={`w-4 sm:w-6 h-0.5 mx-0.5 ${currentStep > step.id ? "bg-primary" : "bg-muted"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {needsRegistration && currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="w-5 h-5 text-primary" />
                {t("register.companyInfo")}
              </CardTitle>
              <CardDescription className="text-xs">{t("register.fillDetails")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...companyForm}>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField control={companyForm.control} name="companyName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.companyName")}</FormLabel>
                        <FormControl><Input placeholder={t("register.companyNamePlaceholder")} {...field} data-testid="input-company-name" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={companyForm.control} name="contactPerson" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.contactPerson")}</FormLabel>
                        <FormControl><Input placeholder={t("register.contactPersonPlaceholder")} {...field} data-testid="input-contact-person" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField control={companyForm.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.email")}</FormLabel>
                        <FormControl><Input type="email" placeholder={t("register.emailPlaceholder")} {...field} data-testid="input-email" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={companyForm.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.phone")}</FormLabel>
                        <FormControl><Input placeholder={t("register.phonePlaceholder")} {...field} data-testid="input-phone" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={companyForm.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("register.password")}</FormLabel>
                      <FormControl><Input type="password" placeholder={t("register.passwordPlaceholder")} {...field} value={field.value ?? ""} autoComplete="new-password" data-testid="input-password" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={companyForm.control} name="address" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("register.address")}</FormLabel>
                      <FormControl><Input placeholder={t("register.addressPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-address" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField control={companyForm.control} name="businessType" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.businessType")}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                          <FormControl><SelectTrigger data-testid="select-business-type"><SelectValue placeholder={t("register.selectType")} /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="manufacturer">{t("register.manufacturer")}</SelectItem>
                            <SelectItem value="distributor">{t("register.distributor")}</SelectItem>
                            <SelectItem value="retailer">{t("register.retailer")}</SelectItem>
                            <SelectItem value="trading">{t("register.trading")}</SelectItem>
                            <SelectItem value="startup">{t("register.startup")}</SelectItem>
                            <SelectItem value="other">{t("register.other")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={companyForm.control} name="registrationNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("register.regNumber")}</FormLabel>
                        <FormControl><Input placeholder={t("register.regNumberPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-reg-number" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <p className="text-center text-xs text-muted-foreground">
                    {t("register.alreadyHaveAccount")}{" "}
                    <button type="button" onClick={() => setLocation("/login")} className="text-primary hover:underline font-medium" data-testid="link-login">
                      {t("register.loginHere")}
                    </button>
                  </p>
                </div>
              </Form>
            </CardContent>
          </Card>
        )}

        {inquiryStep === 1 && !needsRegistration && (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <Package className="w-10 h-10 text-primary mx-auto mb-3" />
              <h2 className="text-lg sm:text-xl font-semibold">{t("inquiry.selectProductType")}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">{t("inquiry.productTypeQuestion")}</p>
            </div>
            <div className="grid gap-3">
              {productTypes.map((pt) => (
                <Card
                  key={pt.value}
                  className={`cursor-pointer transition-all hover-elevate ${selectedProductType === pt.value ? "ring-2 ring-primary bg-primary/5" : ""}`}
                  onClick={() => { setSelectedProductType(pt.value); inquiryForm.setValue("productType", pt.value); }}
                  data-testid={`card-product-type-${pt.value}`}
                >
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${selectedProductType === pt.value ? "bg-primary text-primary-foreground" : "bg-primary/10"}`}>
                      <pt.icon className={`w-5 h-5 ${selectedProductType === pt.value ? "" : "text-primary"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm">{t(pt.labelKey)}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{t(pt.descKey)}</p>
                    </div>
                    {selectedProductType === pt.value && <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {inquiryStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {ServiceIcon && <ServiceIcon className="w-5 h-5 text-primary" />}
                {t("inquiry.productDetails")}
              </CardTitle>
              <CardDescription className="text-xs">{t("inquiry.productDetailsDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...inquiryForm}>
                <div className="space-y-4">
                  <FormField control={inquiryForm.control} name="productName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.productName")}</FormLabel>
                      <FormControl><Input placeholder={t("inquiry.productNamePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-product-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={inquiryForm.control} name="productDescription" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.keyFeatures")}</FormLabel>
                      <FormControl>
                        <Textarea placeholder={t("inquiry.keyFeaturesPlaceholder")} className="min-h-[80px] resize-none" {...field} value={field.value ?? ""} data-testid="textarea-key-features" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={inquiryForm.control} name="estimatedQuantity" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("inquiry.estimatedQuantity")}</FormLabel>
                        <FormControl><Input placeholder={t("inquiry.quantityPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-quantity" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={inquiryForm.control} name="budget" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("inquiry.targetPrice")}</FormLabel>
                        <FormControl><Input placeholder={t("inquiry.targetPricePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-target-price" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={inquiryForm.control} name="timeline" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.launchSchedule")}</FormLabel>
                      <FormControl><Input placeholder={t("inquiry.launchSchedulePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-timeline" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={inquiryForm.control} name="additionalNotes" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.additionalNotes")}</FormLabel>
                      <FormControl>
                        <Textarea placeholder={t("inquiry.additionalNotesPlaceholder")} className="min-h-[60px] resize-none" {...field} value={field.value ?? ""} data-testid="textarea-additional-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </Form>
            </CardContent>
          </Card>
        )}

        {isReviewStep && (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
              <h2 className="text-lg sm:text-xl font-semibold">{t("inquiry.reviewTitle")}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">{t("inquiry.reviewSubtitle")}</p>
            </div>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">{t("inquiry.companyInfo")}</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div><span className="text-muted-foreground">{t("inquiry.company")}</span><p className="font-medium" data-testid="review-company">{company?.companyName || companyForm.getValues("companyName")}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.contact")}</span><p className="font-medium">{company?.contactPerson || companyForm.getValues("contactPerson")}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.emailLabel")}</span><p className="font-medium">{company?.email || companyForm.getValues("email")}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.phoneLabel")}</span><p className="font-medium">{company?.phone || companyForm.getValues("phone")}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">{t("inquiry.inquiryDetails")}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge data-testid="review-product-type">{t(`productType.${selectedProductType}`)}</Badge>
                  <Badge variant="outline" data-testid="review-service-type">{t(`serviceType.${serviceId}`)}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  {inquiryForm.getValues("productName") && <div><span className="text-muted-foreground">{t("inquiry.product")}</span><p className="font-medium">{inquiryForm.getValues("productName")}</p></div>}
                  {inquiryForm.getValues("estimatedQuantity") && <div><span className="text-muted-foreground">{t("inquiry.quantity")}</span><p className="font-medium">{inquiryForm.getValues("estimatedQuantity")}</p></div>}
                  {inquiryForm.getValues("budget") && <div><span className="text-muted-foreground">{t("inquiry.targetPrice")}</span><p className="font-medium">{inquiryForm.getValues("budget")}</p></div>}
                  {inquiryForm.getValues("timeline") && <div><span className="text-muted-foreground">{t("inquiry.launchSchedule")}</span><p className="font-medium">{inquiryForm.getValues("timeline")}</p></div>}
                </div>
                {inquiryForm.getValues("productDescription") && (
                  <div className="text-xs sm:text-sm"><span className="text-muted-foreground">{t("inquiry.keyFeatures")}</span><p className="font-medium mt-1">{inquiryForm.getValues("productDescription")}</p></div>
                )}
                {inquiryForm.getValues("additionalNotes") && (
                  <div className="text-xs sm:text-sm"><span className="text-muted-foreground">{t("inquiry.notes")}</span><p className="font-medium mt-1">{inquiryForm.getValues("additionalNotes")}</p></div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex items-center justify-between mt-8 gap-4">
          <Button variant="outline" onClick={handleBack} data-testid="button-back">
            <ArrowLeft className="mr-1 w-4 h-4" />
            {currentStep === 1 ? t("nav.home") : t("inquiry.back")}
          </Button>
          {!isReviewStep ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed() || registerMutation.isPending}
              data-testid="button-next"
            >
              {registerMutation.isPending ? (
                <><Loader2 className="mr-2 w-4 h-4 animate-spin" />{t("register.submitting")}</>
              ) : (
                <>{t("inquiry.next")}<ArrowRight className="ml-1 w-4 h-4" /></>
              )}
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={inquiryMutation.isPending} data-testid="button-submit-inquiry">
              {inquiryMutation.isPending ? (
                <><Loader2 className="mr-2 w-4 h-4 animate-spin" />{t("inquiry.submitting")}</>
              ) : (
                <>{t("inquiry.submit")}<ArrowRight className="ml-1 w-4 h-4" /></>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
