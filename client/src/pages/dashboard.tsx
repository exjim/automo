import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText, Building2, Clock, CheckCircle2, Package, LogOut, Loader2,
  Save, BarChart3, XCircle, ChevronRight, Mail, Phone, Globe, MapPin, Hash,
  Briefcase, ArrowLeft, ImageIcon, Plus, Trash2, ToggleLeft, ToggleRight,
} from "lucide-react";
import type { Company, Inquiry, Popup } from "@shared/schema";
import { useEffect, useState, useRef } from "react";

type FilterType = "all" | "companies" | "pending" | "reviewing" | "approved" | "rejected";

const DEFAULT_STATS: Record<string, string> = {
  stat_partners: "500+",
  stat_countries: "50+",
  stat_products: "10K+",
  stat_years: "15+",
};

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editStats, setEditStats] = useState<Record<string, string>>({ ...DEFAULT_STATS });
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [expandedCompanyId, setExpandedCompanyId] = useState<string | null>(null);
  const [popupDescription, setPopupDescription] = useState("");
  const [popupImageData, setPopupImageData] = useState<string | null>(null);
  const [popupImageName, setPopupImageName] = useState("");
  const popupFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/check", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        setIsAdmin(data.isAdmin);
        setAuthChecked(true);
        if (!data.isAdmin) {
          setLocation("/admin/login");
        }
      })
      .catch(() => {
        setAuthChecked(true);
        setLocation("/admin/login");
      });
  }, [setLocation]);

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/logout");
    },
    onSuccess: () => {
      setLocation("/");
    },
  });

  const { data: companies = [], isLoading: companiesLoading } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
    enabled: isAdmin,
  });

  const { data: allInquiries = [], isLoading: inquiriesLoading } = useQuery<Inquiry[]>({
    queryKey: ["/api/inquiries"],
    enabled: isAdmin,
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    enabled: isAdmin,
  });

  useEffect(() => {
    if (settings) {
      setEditStats({
        stat_partners: settings.stat_partners || DEFAULT_STATS.stat_partners,
        stat_countries: settings.stat_countries || DEFAULT_STATS.stat_countries,
        stat_products: settings.stat_products || DEFAULT_STATS.stat_products,
        stat_years: settings.stat_years || DEFAULT_STATS.stat_years,
      });
    }
  }, [settings]);

  const { data: popupsData = [], isLoading: popupsLoading } = useQuery<Popup[]>({
    queryKey: ["/api/popups/all"],
    enabled: isAdmin,
  });

  const createPopupMutation = useMutation({
    mutationFn: async (payload: { imageData: string; description: string }) => {
      const res = await apiRequest("POST", "/api/popups", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/popups/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/popups"] });
      setPopupDescription("");
      setPopupImageData(null);
      setPopupImageName("");
      if (popupFileRef.current) popupFileRef.current.value = "";
      toast({ title: "팝업이 추가되었습니다." });
    },
    onError: (e: Error) => {
      toast({ title: e.message || "팝업 추가 실패", variant: "destructive" });
    },
  });

  const deletePopupMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/popups/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/popups/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/popups"] });
      toast({ title: "팝업이 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "팝업 삭제 실패", variant: "destructive" });
    },
  });

  const togglePopupMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/popups/${id}/toggle`, { isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/popups/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/popups"] });
    },
    onError: () => {
      toast({ title: "상태 변경 실패", variant: "destructive" });
    },
  });

  function handlePopupImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPopupImageName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPopupImageData(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  const saveMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const res = await apiRequest("PUT", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: t("dashboard.statsSaved"), description: t("dashboard.statsSavedDesc") });
    },
    onError: () => {
      toast({ title: t("dashboard.saveFailed"), variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/inquiries/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries"] });
      toast({ title: t("dashboard.statusChanged"), description: t("dashboard.statusChangedDesc") });
    },
    onError: () => {
      toast({ title: t("dashboard.statusChangeFailed"), variant: "destructive" });
    },
  });

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const isLoading = companiesLoading || inquiriesLoading;

  const getCompanyName = (companyId: string) =>
    companies.find((c) => c.id === companyId)?.companyName || "Unknown";

  const getCompany = (companyId: string) =>
    companies.find((c) => c.id === companyId);

  const pendingCount = allInquiries.filter((i) => i.status === "pending").length;
  const reviewingCount = allInquiries.filter((i) => i.status === "reviewing").length;
  const approvedCount = allInquiries.filter((i) => i.status === "approved").length;
  const rejectedCount = allInquiries.filter((i) => i.status === "rejected").length;

  const filteredInquiries = allInquiries
    .filter((i) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "companies") return false;
      return i.status === activeFilter;
    })
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

  const statusVariant = (status: string): "default" | "secondary" | "destructive" => {
    if (status === "approved") return "default";
    if (status === "rejected") return "destructive";
    return "secondary";
  };

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />;
    if (status === "rejected") return <XCircle className="w-3.5 h-3.5 text-red-600" />;
    if (status === "reviewing") return <FileText className="w-3.5 h-3.5 text-blue-600" />;
    return <Clock className="w-3.5 h-3.5 text-amber-600" />;
  };

  const filterTitleMap: Record<FilterType, string> = {
    all: "dashboard.allInquiries",
    companies: "dashboard.filterCompanies",
    pending: "dashboard.filterPending",
    reviewing: "dashboard.filterReviewing",
    approved: "dashboard.filterApproved",
    rejected: "dashboard.filterRejected",
  };

  const statCards: { key: FilterType; count: number; icon: any; colorClass: string; bgClass: string }[] = [
    { key: "companies", count: companies.length, icon: Building2, colorClass: "text-primary", bgClass: "bg-primary/10" },
    { key: "pending", count: pendingCount, icon: Clock, colorClass: "text-amber-600", bgClass: "bg-amber-500/10" },
    { key: "reviewing", count: reviewingCount, icon: FileText, colorClass: "text-blue-600", bgClass: "bg-blue-500/10" },
    { key: "approved", count: approvedCount, icon: CheckCircle2, colorClass: "text-green-600", bgClass: "bg-green-500/10" },
    { key: "rejected", count: rejectedCount, icon: XCircle, colorClass: "text-red-600", bgClass: "bg-red-500/10" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavHeader
        rightContent={
          <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs gap-1" onClick={() => logoutMutation.mutate()} data-testid="button-admin-logout">
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("admin.logout")}</span>
          </Button>
        }
      />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="mb-4">
          <h1 className="text-lg sm:text-xl font-bold mb-0.5" data-testid="text-dashboard-title">{t("dashboard.title")}</h1>
          <p className="text-[11px] sm:text-xs text-muted-foreground">{t("dashboard.subtitle")}</p>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {statCards.map((sc) => {
            const isActive = activeFilter === sc.key;
            const IconComp = sc.icon;
            return (
              <Card
                key={sc.key}
                className={`shrink-0 cursor-pointer transition-all ${isActive ? "ring-2 ring-primary" : "hover-elevate"}`}
                onClick={() => setActiveFilter(isActive ? "all" : sc.key)}
                data-testid={`stat-card-${sc.key}`}
              >
                <CardContent className="p-2.5 sm:p-3 flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-md ${sc.bgClass} flex items-center justify-center shrink-0`}>
                    <IconComp className={`w-3.5 h-3.5 ${sc.colorClass}`} />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold leading-tight" data-testid={`stat-${sc.key}`}>{isLoading ? "-" : sc.count}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{t(`dashboard.${sc.key === "companies" ? "companies" : sc.key}`)}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {activeFilter !== "all" && (
          <div className="flex items-center gap-2 mb-3">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={() => setActiveFilter("all")} data-testid="button-clear-filter">
              <ArrowLeft className="w-3 h-3" />
              {t("dashboard.showAll")}
            </Button>
            <h2 className="text-sm font-semibold">{t(filterTitleMap[activeFilter])}</h2>
            <Badge variant="secondary" className="text-[10px] h-5">{activeFilter === "companies" ? companies.length : filteredInquiries.length}{t("dashboard.total")}</Badge>
          </div>
        )}

        {activeFilter === "companies" && (
          <Card className="mb-4">
            <CardContent className="p-0">
              {companies.length === 0 ? (
                <div className="text-center py-10">
                  <Building2 className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">{t("dashboard.noCompanies")}</p>
                </div>
              ) : (
                <div className="divide-y">
                  {companies.map((company) => {
                    const companyInquiries = allInquiries.filter((i) => i.companyId === company.id);
                    const isExpanded = expandedCompanyId === company.id;
                    return (
                      <div key={company.id} data-testid={`company-row-${company.id}`}>
                        <div
                          className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setExpandedCompanyId(isExpanded ? null : company.id)}
                        >
                          <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{company.companyName}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{company.contactPerson} - {company.email}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Badge variant="secondary" className="text-[10px] h-5">{companyInquiries.length}{t("dashboard.total")}</Badge>
                            <ChevronRight className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                          </div>
                        </div>
                        {isExpanded && (
                          <div className="px-3 pb-3 bg-muted/20">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-md bg-background border text-[11px]">
                              <div className="flex items-start gap-1.5">
                                <Mail className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                <div><p className="text-muted-foreground">{t("dashboard.email")}</p><p className="font-medium break-all">{company.email}</p></div>
                              </div>
                              <div className="flex items-start gap-1.5">
                                <Phone className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                <div><p className="text-muted-foreground">{t("dashboard.phone")}</p><p className="font-medium">{company.phone}</p></div>
                              </div>
                              {company.address && (
                                <div className="flex items-start gap-1.5 col-span-2">
                                  <MapPin className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                  <div><p className="text-muted-foreground">{t("dashboard.address")}</p><p className="font-medium">{company.address}</p></div>
                                </div>
                              )}
                              {company.businessType && (
                                <div className="flex items-start gap-1.5">
                                  <Briefcase className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                  <div><p className="text-muted-foreground">{t("dashboard.businessType")}</p><p className="font-medium capitalize">{company.businessType}</p></div>
                                </div>
                              )}
                              {company.registrationNumber && (
                                <div className="flex items-start gap-1.5">
                                  <Hash className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                  <div><p className="text-muted-foreground">{t("dashboard.regNumber")}</p><p className="font-medium">{company.registrationNumber}</p></div>
                                </div>
                              )}
                              {company.website && (
                                <div className="flex items-start gap-1.5 col-span-2">
                                  <Globe className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                                  <div><p className="text-muted-foreground">{t("dashboard.website")}</p><p className="font-medium break-all">{company.website}</p></div>
                                </div>
                              )}
                            </div>
                            {companyInquiries.length > 0 && (
                              <div className="mt-2 space-y-1.5">
                                <p className="text-[11px] text-muted-foreground font-medium px-1">{t("dashboard.inquiryCount")}: {companyInquiries.length}{t("dashboard.total")}</p>
                                {companyInquiries.map((inq) => (
                                  <div
                                    key={inq.id}
                                    className="flex items-center gap-2 p-2 rounded-md bg-background border cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => setLocation(`/admin/inquiry/${inq.id}`)}
                                    data-testid={`company-inquiry-${inq.id}`}
                                  >
                                    {statusIcon(inq.status)}
                                    <span className="text-[11px] font-medium truncate flex-1">{inq.productName || t("myDashboard.untitled")}</span>
                                    <Badge variant={statusVariant(inq.status)} className="text-[10px] h-4 px-1.5">{t(`status.${inq.status}`)}</Badge>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeFilter !== "companies" && (
          <Card className="mb-4">
            <CardHeader className="p-3 sm:p-4 flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-1.5 text-sm">
                <FileText className="w-4 h-4 text-primary" />
                {activeFilter === "all" ? t("dashboard.allInquiries") : t(filterTitleMap[activeFilter])}
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] h-5" data-testid="badge-total-inquiries">
                {activeFilter === "all" ? allInquiries.length : filteredInquiries.length} {t("dashboard.total")}
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="space-y-3 p-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-3 border rounded-md">
                      <Skeleton className="w-8 h-8 rounded-md" />
                      <div className="flex-1 space-y-1.5"><Skeleton className="w-1/3 h-3.5" /><Skeleton className="w-1/2 h-3" /></div>
                      <Skeleton className="w-16 h-5 rounded-full" />
                    </div>
                  ))}
                </div>
              ) : (activeFilter === "all" ? allInquiries : filteredInquiries).length === 0 ? (
                <div className="text-center py-10" data-testid="empty-inquiries">
                  <Package className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm font-medium">{t("dashboard.noInquiries")}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t("dashboard.noInquiriesDesc")}</p>
                </div>
              ) : (
                <div className="divide-y">
                  {(activeFilter === "all"
                    ? allInquiries.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
                    : filteredInquiries
                  ).map((inquiry) => (
                    <div key={inquiry.id} className="p-3" data-testid={`inquiry-row-${inquiry.id}`}>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setLocation(`/admin/inquiry/${inquiry.id}`)}>
                          <div className="flex items-center gap-1.5">
                            {statusIcon(inquiry.status)}
                            <span className="text-xs sm:text-sm font-medium truncate">{getCompanyName(inquiry.companyId)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 ml-5">
                            {inquiry.productName && <span className="text-[11px] text-muted-foreground truncate">{inquiry.productName}</span>}
                            {inquiry.serviceType && (
                              <Badge variant="outline" className="text-[9px] py-0 h-4 px-1">{t(`serviceType.${inquiry.serviceType}`)}</Badge>
                            )}
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString() : ""}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Badge variant={statusVariant(inquiry.status)} className="text-[10px] h-5 px-1.5">{t(`status.${inquiry.status}`)}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => setLocation(`/admin/inquiry/${inquiry.id}`)}
                            data-testid={`button-view-${inquiry.id}`}
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center flex-wrap gap-1 mt-2 ml-5">
                        {inquiry.status !== "reviewing" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-[10px] gap-0.5 border-blue-500/40 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                            onClick={() => statusMutation.mutate({ id: inquiry.id, status: "reviewing" })}
                            disabled={statusMutation.isPending}
                            data-testid={`button-review-${inquiry.id}`}
                          >
                            <FileText className="w-2.5 h-2.5" />
                            {t("dashboard.reviewing")}
                          </Button>
                        )}
                        {inquiry.status !== "approved" && (
                          <Button
                            size="sm"
                            className="h-6 px-2 text-[10px] gap-0.5 bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => statusMutation.mutate({ id: inquiry.id, status: "approved" })}
                            disabled={statusMutation.isPending}
                            data-testid={`button-approve-${inquiry.id}`}
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            {t("dashboard.approved")}
                          </Button>
                        )}
                        {inquiry.status !== "rejected" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-[10px] gap-0.5 border-red-500/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                            onClick={() => statusMutation.mutate({ id: inquiry.id, status: "rejected" })}
                            disabled={statusMutation.isPending}
                            data-testid={`button-reject-${inquiry.id}`}
                          >
                            <XCircle className="w-2.5 h-2.5" />
                            {t("dashboard.rejectedCount")}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mb-4">
          <CardHeader className="p-3 sm:p-4 flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-1.5 text-sm">
              <BarChart3 className="w-4 h-4 text-primary" />
              {t("dashboard.siteStats")}
            </CardTitle>
            <Button
              size="sm"
              className="h-7 px-2.5 text-[11px] gap-1"
              onClick={() => saveMutation.mutate(editStats)}
              disabled={saveMutation.isPending || settingsLoading}
              data-testid="button-save-stats"
            >
              {saveMutation.isPending ? (
                <><Loader2 className="w-3 h-3 animate-spin" />{t("dashboard.saving")}</>
              ) : (
                <><Save className="w-3 h-3" />{t("dashboard.saveStats")}</>
              )}
            </Button>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0">
            <p className="text-[11px] text-muted-foreground mb-3">{t("dashboard.siteStatsDesc")}</p>
            {settingsLoading ? (
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="stat_partners" className="text-[11px]">{t("landing.partnersWorldwide")}</Label>
                  <Input id="stat_partners" value={editStats.stat_partners} onChange={(e) => setEditStats({ ...editStats, stat_partners: e.target.value })} className="h-8 text-xs" data-testid="input-stat-partners" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stat_countries" className="text-[11px]">{t("landing.countriesReached")}</Label>
                  <Input id="stat_countries" value={editStats.stat_countries} onChange={(e) => setEditStats({ ...editStats, stat_countries: e.target.value })} className="h-8 text-xs" data-testid="input-stat-countries" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stat_products" className="text-[11px]">{t("landing.productsDelivered")}</Label>
                  <Input id="stat_products" value={editStats.stat_products} onChange={(e) => setEditStats({ ...editStats, stat_products: e.target.value })} className="h-8 text-xs" data-testid="input-stat-products" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stat_years" className="text-[11px]">{t("landing.yearsExperience")}</Label>
                  <Input id="stat_years" value={editStats.stat_years} onChange={(e) => setEditStats({ ...editStats, stat_years: e.target.value })} className="h-8 text-xs" data-testid="input-stat-years" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="mb-4">
          <CardHeader className="p-3 sm:p-4">
            <CardTitle className="flex items-center gap-1.5 text-sm">
              <ImageIcon className="w-4 h-4 text-primary" />
              팝업 관리 <span className="text-muted-foreground font-normal text-[11px]">({popupsData.length}/4)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0 space-y-4">
            <p className="text-[11px] text-muted-foreground">랜딩 페이지 좌측 상단에 최대 4개의 팝업을 표시합니다.</p>

            {popupsLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="space-y-2">
                {popupsData.map((popup) => (
                  <div key={popup.id} className="flex items-center gap-2 p-2 border rounded-lg bg-muted/30">
                    <img src={popup.imageData} alt="" className="w-12 h-12 object-cover rounded shrink-0" />
                    <p className="text-[11px] text-muted-foreground flex-1 line-clamp-2">{popup.description}</p>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => togglePopupMutation.mutate({ id: popup.id, isActive: !popup.isActive })}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                        title={popup.isActive ? "비활성화" : "활성화"}
                      >
                        {popup.isActive
                          ? <ToggleRight className="w-5 h-5 text-primary" />
                          : <ToggleLeft className="w-5 h-5" />}
                      </button>
                      <button
                        onClick={() => deletePopupMutation.mutate(popup.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {popupsData.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">등록된 팝업이 없습니다.</p>
                )}
              </div>
            )}

            {popupsData.length < 4 && (
              <div className="border rounded-lg p-3 space-y-2 bg-muted/10">
                <p className="text-[11px] font-medium">새 팝업 추가</p>
                <div>
                  <input
                    ref={popupFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="popup-image-input"
                    onChange={handlePopupImageChange}
                  />
                  <label htmlFor="popup-image-input" className="cursor-pointer">
                    <div className="flex items-center gap-2 border border-dashed rounded px-3 py-2 hover:bg-muted/40 transition-colors">
                      <ImageIcon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-[11px] text-muted-foreground">
                        {popupImageName || "이미지 선택 (클릭)"}
                      </span>
                    </div>
                  </label>
                  {popupImageData && (
                    <img src={popupImageData} alt="" className="mt-2 h-20 w-full object-cover rounded" />
                  )}
                </div>
                <Textarea
                  placeholder="팝업 설명을 입력하세요"
                  value={popupDescription}
                  onChange={(e) => setPopupDescription(e.target.value)}
                  className="text-xs h-16 resize-none"
                />
                <Button
                  size="sm"
                  className="h-7 px-2.5 text-[11px] gap-1 w-full"
                  disabled={!popupImageData || !popupDescription.trim() || createPopupMutation.isPending}
                  onClick={() => {
                    if (!popupImageData || !popupDescription.trim()) return;
                    createPopupMutation.mutate({ imageData: popupImageData, description: popupDescription.trim() });
                  }}
                >
                  {createPopupMutation.isPending
                    ? <><Loader2 className="w-3 h-3 animate-spin" />추가 중...</>
                    : <><Plus className="w-3 h-3" />팝업 추가</>}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
