import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import {
  Plus, FileText, Building2, Clock, CheckCircle2, Package, LogOut, Loader2, XCircle,
} from "lucide-react";
import type { Company, Inquiry } from "@shared/schema";
import { useEffect, useState } from "react";

export default function MyDashboard() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [authChecked, setAuthChecked] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/check", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        setLoggedIn(data.loggedIn);
        setCompanyId(data.companyId);
        setAuthChecked(true);
        if (!data.loggedIn) {
          setLocation("/login");
        }
      })
      .catch(() => {
        setAuthChecked(true);
        setLocation("/login");
      });
  }, [setLocation]);

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      setLocation("/");
    },
  });

  const { data: company, isLoading: companyLoading } = useQuery<Company>({
    queryKey: ["/api/my/company"],
    enabled: loggedIn,
  });

  const { data: myInquiries = [], isLoading: inquiriesLoading } = useQuery<Inquiry[]>({
    queryKey: ["/api/my/inquiries"],
    enabled: loggedIn,
  });

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!loggedIn) {
    return null;
  }

  const isLoading = companyLoading || inquiriesLoading;
  const pendingCount = myInquiries.filter((i) => i.status === "pending").length;
  const reviewingCount = myInquiries.filter((i) => i.status === "reviewing").length;
  const approvedCount = myInquiries.filter((i) => i.status === "approved").length;
  const rejectedCount = myInquiries.filter((i) => i.status === "rejected").length;

  const statusVariant = (status: string): "default" | "secondary" | "destructive" => {
    if (status === "approved") return "default";
    if (status === "rejected") return "destructive";
    return "secondary";
  };

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    if (status === "rejected") return <XCircle className="w-4 h-4 text-red-500" />;
    if (status === "reviewing") return <FileText className="w-4 h-4 text-blue-600" />;
    return <Clock className="w-4 h-4 text-amber-600" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <NavHeader
        rightContent={
          <div className="flex items-center gap-1.5">
            <Button size="sm" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation(`/inquiry/${companyId}`)} data-testid="button-new-request">
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("myDashboard.newRequest")}</span>
            </Button>
            <Button variant="outline" size="sm" className="h-8 px-2 text-xs gap-1" onClick={() => logoutMutation.mutate()} data-testid="button-company-logout">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("admin.logout")}</span>
            </Button>
          </div>
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold mb-1" data-testid="text-my-dashboard-title">
            {company?.companyName || t("myDashboard.title")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">{t("myDashboard.subtitle")}</p>
        </div>

        {company && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="w-5 h-5 text-primary" />
                {t("myDashboard.companyInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t("inquiry.contact")}</span>
                  <p className="font-medium" data-testid="text-company-contact">{company.contactPerson}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t("inquiry.emailLabel")}</span>
                  <p className="font-medium">{company.email}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t("inquiry.phoneLabel")}</span>
                  <p className="font-medium">{company.phone}</p>
                </div>
                {company.businessType && (
                  <div>
                    <span className="text-muted-foreground">{t("register.businessType")}</span>
                    <p className="font-medium capitalize">{company.businessType}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Card>
            <CardContent className="p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold" data-testid="stat-total-inquiries">{isLoading ? "-" : myInquiries.length}</p>
                <p className="text-xs text-muted-foreground">{t("myDashboard.totalInquiries")}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-amber-500/10 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold" data-testid="stat-my-pending">{isLoading ? "-" : pendingCount}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.pending")}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-blue-500/10 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold" data-testid="stat-my-reviewing">{isLoading ? "-" : reviewingCount}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.reviewing")}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-green-500/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold" data-testid="stat-my-approved">{isLoading ? "-" : approvedCount}</p>
                <p className="text-xs text-muted-foreground">{t("dashboard.approved")}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              {t("myDashboard.myInquiries")}
            </CardTitle>
            <Button size="sm" onClick={() => setLocation(`/inquiry/${companyId}`)} data-testid="button-new-request-card">
              <Plus className="mr-1 w-4 h-4" />
              {t("myDashboard.newRequest")}
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-4 border rounded-md">
                    <Skeleton className="w-10 h-10 rounded-md" />
                    <div className="flex-1 space-y-2"><Skeleton className="w-1/3 h-4" /><Skeleton className="w-1/2 h-3" /></div>
                    <Skeleton className="w-20 h-6 rounded-full" />
                  </div>
                ))}
              </div>
            ) : myInquiries.length === 0 ? (
              <div className="text-center py-16" data-testid="empty-my-inquiries">
                <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-1">{t("myDashboard.noInquiries")}</h3>
                <p className="text-sm text-muted-foreground mb-6">{t("myDashboard.noInquiriesDesc")}</p>
                <Button onClick={() => setLocation(`/inquiry/${companyId}`)} data-testid="button-first-request">
                  <Plus className="mr-1 w-4 h-4" />{t("myDashboard.newRequest")}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {myInquiries
                  .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
                  .map((inquiry) => (
                    <div key={inquiry.id} className="flex items-center gap-4 p-4 border rounded-md hover-elevate cursor-pointer" onClick={() => setLocation(`/my-dashboard/inquiry/${inquiry.id}`)} data-testid={`my-inquiry-row-${inquiry.id}`}>
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        {statusIcon(inquiry.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium truncate">{inquiry.productName || t("myDashboard.untitled")}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-muted-foreground">{t(`productType.${inquiry.productType}`)}</span>
                          <span className="text-xs text-muted-foreground">{t(`businessModel.${inquiry.businessModel}`)}</span>
                          {inquiry.serviceType && (
                            <Badge variant="outline" className="text-xs py-0 h-5">{t(`serviceType.${inquiry.serviceType}`)}</Badge>
                          )}
                          {inquiry.productCategory && (
                            <span className="text-xs text-muted-foreground capitalize">{inquiry.productCategory}</span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString() : ""}
                          </span>
                        </div>
                      </div>
                      <Badge variant={statusVariant(inquiry.status)} data-testid={`badge-status-${inquiry.id}`}>
                        {t(`status.${inquiry.status}`)}
                      </Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
