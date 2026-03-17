import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInquirySchema, type InsertInquiry } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import {
  ArrowLeft, ArrowRight, Package, Loader2, CheckCircle2, FileText,
  Sparkles, Search, Cog, Check,
  Lightbulb, Box, Factory, Handshake, Globe2, TrendingUp,
} from "lucide-react";
import type { Company } from "@shared/schema";

export default function InquiryPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedProductType, setSelectedProductType] = useState<string>("");
  const { t } = useI18n();

  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const serviceFromUrl = urlParams.get("service") || "";

  const serviceIcons: Record<string, any> = {
    design: Lightbulb, engineering: Cog, mold: Box, production: Factory,
    collaboration: Handshake, distribution: Globe2, investment: TrendingUp,
  };

  const productTypes = [
    { value: "new", labelKey: "inquiry.newProduct", descKey: "inquiry.newProductDesc", icon: Sparkles },
    { value: "sourcing", labelKey: "inquiry.sourcing", descKey: "inquiry.sourcingDesc", icon: Search },
    { value: "development", labelKey: "inquiry.development", descKey: "inquiry.developmentDesc", icon: Cog },
  ];

  const steps = [
    { id: 1, labelKey: "inquiry.step1" },
    { id: 2, labelKey: "inquiry.step3" },
    { id: 3, labelKey: "inquiry.step4" },
  ];

  const { data: company, isLoading: companyLoading } = useQuery<Company>({
    queryKey: ["/api/companies", companyId],
  });

  const form = useForm<InsertInquiry>({
    resolver: zodResolver(insertInquirySchema),
    defaultValues: {
      companyId: companyId || "", productType: "", businessModel: "direct",
      productName: "", productCategory: "", productDescription: "",
      targetMarket: "", estimatedQuantity: "", budget: "", timeline: "",
      certifications: "", additionalNotes: "",
      serviceType: serviceFromUrl || "",
      serviceRequirements: "",
    },
  });

  const mutation = useMutation({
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

  const canProceed = () => {
    if (currentStep === 1) return selectedProductType !== "";
    return true;
  };

  const handleNext = () => { if (currentStep < 3 && canProceed()) setCurrentStep(currentStep + 1); };
  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
    else setLocation("/");
  };

  const handleSubmit = () => {
    const data: InsertInquiry = {
      ...form.getValues(),
      companyId: companyId || "",
      productType: selectedProductType,
      businessModel: "direct",
      serviceType: serviceFromUrl || null,
      serviceRequirements: form.getValues("serviceRequirements") || null,
    };
    mutation.mutate(data);
  };

  if (companyLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="max-w-3xl mx-auto px-6 py-12">
          <Skeleton className="w-full h-80 rounded-md" />
        </div>
      </div>
    );
  }

  const ServiceIcon = serviceFromUrl ? serviceIcons[serviceFromUrl] : null;

  return (
    <div className="min-h-screen bg-background">
      <NavHeader
        rightContent={
          company && <Badge variant="secondary" data-testid="badge-company-name">{company.companyName}</Badge>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <div className="text-center mb-6">
          <h1 className="text-xl sm:text-2xl font-bold mb-1.5" data-testid="text-inquiry-title">{t("inquiry.title")}</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">{t("inquiry.subtitle")}</p>
          {serviceFromUrl && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium" data-testid="badge-service-type">
              {ServiceIcon && <ServiceIcon className="w-3.5 h-3.5" />}
              {t(`serviceType.${serviceFromUrl}`)}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center mb-8 overflow-x-auto pb-2">
          <div className="flex items-center gap-0.5 min-w-0">
            {steps.map((step, idx) => (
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
                {idx < steps.length - 1 && (
                  <div className={`w-4 sm:w-6 h-0.5 mx-0.5 ${currentStep > step.id ? "bg-primary" : "bg-muted"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <Package className="w-10 h-10 text-primary mx-auto mb-3" />
              <h2 className="text-lg sm:text-xl font-semibold">{t("inquiry.selectProductType")}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">{t("inquiry.productTypeQuestion")}</p>
            </div>
            <div className="grid gap-3">
              {productTypes.map((pt) => (
                <Card
                  key={pt.value}
                  className={`cursor-pointer transition-all hover-elevate ${selectedProductType === pt.value ? "ring-2 ring-primary bg-primary/5" : ""}`}
                  onClick={() => { setSelectedProductType(pt.value); form.setValue("productType", pt.value); }}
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

        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-5 h-5 text-primary" />
                {t("inquiry.productDetails")}
              </CardTitle>
              <CardDescription className="text-xs">{t("inquiry.productDetailsDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <div className="space-y-4">
                  <FormField control={form.control} name="productName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.productName")}</FormLabel>
                      <FormControl><Input placeholder={t("inquiry.productNamePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-product-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="productDescription" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.keyFeatures")}</FormLabel>
                      <FormControl>
                        <Textarea placeholder={t("inquiry.keyFeaturesPlaceholder")} className="min-h-[80px] resize-none" {...field} value={field.value ?? ""} data-testid="textarea-key-features" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form.control} name="estimatedQuantity" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("inquiry.estimatedQuantity")}</FormLabel>
                        <FormControl><Input placeholder={t("inquiry.quantityPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-quantity" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="budget" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t("inquiry.targetPrice")}</FormLabel>
                        <FormControl><Input placeholder={t("inquiry.targetPricePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-target-price" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="timeline" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">{t("inquiry.launchSchedule")}</FormLabel>
                      <FormControl><Input placeholder={t("inquiry.launchSchedulePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-timeline" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="additionalNotes" render={({ field }) => (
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

        {currentStep === 3 && (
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
                  <div><span className="text-muted-foreground">{t("inquiry.company")}</span><p className="font-medium" data-testid="review-company">{company?.companyName}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.contact")}</span><p className="font-medium">{company?.contactPerson}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.emailLabel")}</span><p className="font-medium">{company?.email}</p></div>
                  <div><span className="text-muted-foreground">{t("inquiry.phoneLabel")}</span><p className="font-medium">{company?.phone}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">{t("inquiry.inquiryDetails")}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Badge data-testid="review-product-type">{t(`productType.${selectedProductType}`)}</Badge>
                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  {form.getValues("productName") && <div><span className="text-muted-foreground">{t("inquiry.product")}</span><p className="font-medium">{form.getValues("productName")}</p></div>}
                  {form.getValues("estimatedQuantity") && <div><span className="text-muted-foreground">{t("inquiry.quantity")}</span><p className="font-medium">{form.getValues("estimatedQuantity")}</p></div>}
                  {form.getValues("budget") && <div><span className="text-muted-foreground">{t("inquiry.targetPrice")}</span><p className="font-medium">{form.getValues("budget")}</p></div>}
                  {form.getValues("timeline") && <div><span className="text-muted-foreground">{t("inquiry.launchSchedule")}</span><p className="font-medium">{form.getValues("timeline")}</p></div>}
                </div>
                {form.getValues("productDescription") && (
                  <div className="text-xs sm:text-sm"><span className="text-muted-foreground">{t("inquiry.keyFeatures")}</span><p className="font-medium mt-1">{form.getValues("productDescription")}</p></div>
                )}
                {form.getValues("additionalNotes") && (
                  <div className="text-xs sm:text-sm"><span className="text-muted-foreground">{t("inquiry.notes")}</span><p className="font-medium mt-1">{form.getValues("additionalNotes")}</p></div>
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
          {currentStep < 3 ? (
            <Button onClick={handleNext} disabled={!canProceed()} data-testid="button-next">
              {t("inquiry.next")}<ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={mutation.isPending} data-testid="button-submit-inquiry">
              {mutation.isPending ? (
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
