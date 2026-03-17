import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCompanySchema, type InsertCompany } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { Building2, Loader2, CheckCircle2 } from "lucide-react";

const extendedSchema = insertCompanySchema.extend({
  companyName: insertCompanySchema.shape.companyName.min(1, "Company name is required"),
  contactPerson: insertCompanySchema.shape.contactPerson.min(1, "Contact person is required"),
  email: insertCompanySchema.shape.email.min(1, "Email is required").email("Invalid email"),
  phone: insertCompanySchema.shape.phone.min(1, "Phone number is required"),
  password: insertCompanySchema.shape.password.refine((val) => val && val.length >= 4, "Password must be at least 4 characters"),
});

export default function Register() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  const form = useForm<InsertCompany>({
    resolver: zodResolver(extendedSchema),
    defaultValues: {
      companyName: "", contactPerson: "", email: "", phone: "",
      address: "", businessType: "", registrationNumber: "", website: "", password: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertCompany) => {
      const res = await apiRequest("POST", "/api/companies", data);
      return res.json();
    },
    onSuccess: (company) => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
      toast({ title: t("register.success"), description: t("register.successDesc") });
      setLocation(`/inquiry/${company.id}`);
    },
    onError: (error: Error) => {
      toast({ title: t("register.failed"), description: error.message, variant: "destructive" });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold mb-1.5" data-testid="text-register-title">{t("register.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("register.subtitle")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("register.companyInfo")}</CardTitle>
            <CardDescription>{t("register.fillDetails")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <FormField control={form.control} name="companyName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.companyName")}</FormLabel>
                      <FormControl><Input placeholder={t("register.companyNamePlaceholder")} {...field} data-testid="input-company-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="contactPerson" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.contactPerson")}</FormLabel>
                      <FormControl><Input placeholder={t("register.contactPersonPlaceholder")} {...field} data-testid="input-contact-person" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.email")}</FormLabel>
                      <FormControl><Input type="email" placeholder={t("register.emailPlaceholder")} {...field} data-testid="input-email" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.phone")}</FormLabel>
                      <FormControl><Input placeholder={t("register.phonePlaceholder")} {...field} data-testid="input-phone" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("register.password")}</FormLabel>
                    <FormControl><Input type="password" placeholder={t("register.passwordPlaceholder")} {...field} value={field.value ?? ""} autoComplete="new-password" data-testid="input-password" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("register.address")}</FormLabel>
                    <FormControl><Input placeholder={t("register.addressPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-address" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid md:grid-cols-2 gap-5">
                  <FormField control={form.control} name="businessType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.businessType")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                        <FormControl>
                          <SelectTrigger data-testid="select-business-type"><SelectValue placeholder={t("register.selectType")} /></SelectTrigger>
                        </FormControl>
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
                  <FormField control={form.control} name="registrationNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.regNumber")}</FormLabel>
                      <FormControl><Input placeholder={t("register.regNumberPlaceholder")} {...field} value={field.value ?? ""} data-testid="input-reg-number" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("register.website")}</FormLabel>
                    <FormControl><Input placeholder={t("register.websitePlaceholder")} {...field} value={field.value ?? ""} data-testid="input-website" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="pt-4">
                  <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending} data-testid="button-submit-registration">
                    {mutation.isPending ? (
                      <><Loader2 className="mr-2 w-4 h-4 animate-spin" />{t("register.submitting")}</>
                    ) : (
                      <><CheckCircle2 className="mr-2 w-4 h-4" />{t("register.submit")}</>
                    )}
                  </Button>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    {t("register.alreadyHaveAccount")}{" "}
                    <button
                      type="button"
                      onClick={() => setLocation("/login")}
                      className="text-primary hover:underline font-medium"
                      data-testid="link-login"
                    >
                      {t("register.loginHere")}
                    </button>
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
