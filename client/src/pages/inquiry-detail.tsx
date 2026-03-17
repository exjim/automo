import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { NavHeader } from "@/components/nav-header";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  FileText, Clock, CheckCircle2, XCircle, Package, Send, Loader2,
  MessageSquare, ArrowLeft, Building2, LogOut, Plus,
} from "lucide-react";
import type { Inquiry, Message, Company } from "@shared/schema";
import { useEffect, useState, useRef } from "react";

interface InquiryDetailProps {
  mode: "company" | "admin";
}

export default function InquiryDetail({ mode }: InquiryDetailProps) {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();
  const [authChecked, setAuthChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode === "admin") {
      fetch("/api/admin/check", { credentials: "include" })
        .then((r) => r.json())
        .then((d) => {
          setAuthorized(d.isAdmin);
          setAuthChecked(true);
          if (!d.isAdmin) setLocation("/admin/login");
        })
        .catch(() => { setAuthChecked(true); setLocation("/admin/login"); });
    } else {
      fetch("/api/auth/check", { credentials: "include" })
        .then((r) => r.json())
        .then((d) => {
          setAuthorized(d.loggedIn);
          setAuthChecked(true);
          if (!d.loggedIn) setLocation("/login");
        })
        .catch(() => { setAuthChecked(true); setLocation("/login"); });
    }
  }, [mode, setLocation]);

  const { data: inquiry, isLoading: inquiryLoading } = useQuery<Inquiry>({
    queryKey: ["/api/inquiries", params.id],
    enabled: authorized && !!params.id,
  });

  const { data: company } = useQuery<Company>({
    queryKey: ["/api/companies", inquiry?.companyId],
    enabled: authorized && !!inquiry?.companyId && mode === "admin",
  });

  const { data: myCompany } = useQuery<Company>({
    queryKey: ["/api/my/company"],
    enabled: authorized && mode === "company",
  });

  const { data: msgs = [], isLoading: msgsLoading } = useQuery<Message[]>({
    queryKey: ["/api/inquiries", params.id, "messages"],
    enabled: authorized && !!params.id,
    refetchInterval: 10000,
  });

  const statusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      const res = await apiRequest("PATCH", `/api/inquiries/${params.id}/status`, { status: newStatus });
      return res.json();
    },
    onSuccess: (_, newStatus) => {
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries"] });
      toast({
        title: t("detail.statusUpdated"),
        description: t(`detail.statusChangedTo.${newStatus}`),
      });
    },
    onError: () => {
      toast({ title: t("detail.statusUpdateFailed"), variant: "destructive" });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/inquiries/${params.id}/messages`, { content });
      return res.json();
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries", params.id, "messages"] });
    },
    onError: () => {
      toast({ title: t("detail.sendFailed"), variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", mode === "admin" ? "/api/admin/logout" : "/api/auth/logout");
    },
    onSuccess: () => setLocation("/"),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!authorized) return null;

  const displayCompany = mode === "admin" ? company : myCompany;

  const statusVariant = (status: string): "default" | "secondary" | "destructive" => {
    if (status === "approved") return "default";
    if (status === "rejected") return "destructive";
    return "secondary";
  };

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    if (status === "rejected") return <XCircle className="w-5 h-5 text-red-500" />;
    if (status === "reviewing") return <FileText className="w-5 h-5 text-blue-600" />;
    return <Clock className="w-5 h-5 text-amber-600" />;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMutation.mutate(messageText.trim());
    }
  };

  const detailRows = inquiry
    ? [
        { label: t("inquiry.step1"), value: t(`productType.${inquiry.productType}`) },
        { label: t("inquiry.step2"), value: t(`businessModel.${inquiry.businessModel}`) },
        ...(inquiry.serviceType ? [{ label: t("detail.serviceType"), value: t(`serviceType.${inquiry.serviceType}`) }] : []),
        { label: t("inquiry.productName"), value: inquiry.productName },
        { label: t("inquiry.productCategory"), value: inquiry.productCategory },
        { label: t("inquiry.productDescription"), value: inquiry.productDescription },
        { label: t("inquiry.targetMarket"), value: inquiry.targetMarket },
        { label: t("inquiry.estimatedQuantity"), value: inquiry.estimatedQuantity },
        { label: t("inquiry.budgetRange"), value: inquiry.budget },
        { label: t("inquiry.expectedTimeline"), value: inquiry.timeline },
        { label: t("inquiry.certifications"), value: inquiry.certifications },
        { label: t("inquiry.additionalNotes"), value: inquiry.additionalNotes },
        ...(inquiry.serviceRequirements ? [{ label: t("detail.serviceRequirements"), value: inquiry.serviceRequirements }] : []),
      ]
    : [];

  return (
    <div className="min-h-screen bg-background">
      <NavHeader
        rightContent={
          <div className="flex items-center gap-1.5">
            {mode === "company" && (
              <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation("/my-dashboard")} data-testid="button-back-dashboard">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("detail.backToDashboard")}</span>
              </Button>
            )}
            {mode === "admin" && (
              <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs gap-1" onClick={() => setLocation("/dashboard")} data-testid="button-back-admin-dashboard">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("detail.backToDashboard")}</span>
              </Button>
            )}
            <Button variant="outline" size="sm" className="h-8 px-2 text-xs gap-1" onClick={() => logoutMutation.mutate()} data-testid="button-logout-detail">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("admin.logout")}</span>
            </Button>
          </div>
        }
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {inquiryLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : !inquiry ? (
          <div className="text-center py-20">
            <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="text-lg font-medium">{t("detail.notFound")}</h3>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              {statusIcon(inquiry.status)}
              <div className="flex-1 min-w-0">
                <h1 className="text-lg sm:text-xl font-bold" data-testid="text-inquiry-title">
                  {inquiry.productName || t("myDashboard.untitled")}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString() : ""}
                </p>
              </div>
              <Badge variant={statusVariant(inquiry.status)} className="text-sm px-3 py-1" data-testid="badge-inquiry-status">
                {t(`status.${inquiry.status}`)}
              </Badge>
            </div>

            {mode === "admin" && inquiry && (
              <Card className="mb-6 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    {t("detail.statusManagement")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{t("detail.statusManagementDesc")}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    {inquiry.status !== "reviewing" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => statusMutation.mutate("reviewing")}
                        disabled={statusMutation.isPending}
                        className="border-blue-500/50 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                        data-testid="button-status-reviewing"
                      >
                        {statusMutation.isPending ? (
                          <Loader2 className="mr-1 w-4 h-4 animate-spin" />
                        ) : (
                          <FileText className="mr-1 w-4 h-4" />
                        )}
                        {t("detail.markReviewing")}
                      </Button>
                    )}
                    {inquiry.status !== "approved" && (
                      <Button
                        size="sm"
                        onClick={() => statusMutation.mutate("approved")}
                        disabled={statusMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid="button-status-approved"
                      >
                        {statusMutation.isPending ? (
                          <Loader2 className="mr-1 w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="mr-1 w-4 h-4" />
                        )}
                        {t("detail.approve")}
                      </Button>
                    )}
                    {inquiry.status !== "rejected" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => statusMutation.mutate("rejected")}
                        disabled={statusMutation.isPending}
                        className="border-red-500/50 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                        data-testid="button-status-rejected"
                      >
                        {statusMutation.isPending ? (
                          <Loader2 className="mr-1 w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="mr-1 w-4 h-4" />
                        )}
                        {t("detail.reject")}
                      </Button>
                    )}
                  </div>
                  {inquiry.status === "approved" && (
                    <p className="text-sm text-green-600 font-medium mt-3" data-testid="text-approved-notice">
                      {t("detail.approvedNotice")}
                    </p>
                  )}
                  {inquiry.status === "rejected" && (
                    <p className="text-sm text-red-600 font-medium mt-3" data-testid="text-rejected-notice">
                      {t("detail.rejectedNotice")}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {displayCompany && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building2 className="w-5 h-5 text-primary" />
                    {t("inquiry.companyInfo")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">{t("inquiry.company")}</span>
                      <p className="font-medium" data-testid="text-detail-company">{displayCompany.companyName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("inquiry.contact")}</span>
                      <p className="font-medium">{displayCompany.contactPerson}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("inquiry.emailLabel")}</span>
                      <p className="font-medium">{displayCompany.email}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("inquiry.phoneLabel")}</span>
                      <p className="font-medium">{displayCompany.phone}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="w-5 h-5 text-primary" />
                  {t("inquiry.inquiryDetails")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {detailRows.map((row, idx) =>
                    row.value ? (
                      <div key={idx} className="grid grid-cols-3 gap-2 text-sm border-b pb-3 last:border-0" data-testid={`detail-row-${idx}`}>
                        <span className="text-muted-foreground font-medium">{row.label}</span>
                        <span className="col-span-2 whitespace-pre-wrap">{row.value}</span>
                      </div>
                    ) : null
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  {t("detail.messages")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-md bg-muted/30 p-4 mb-4 max-h-80 overflow-y-auto" data-testid="messages-container">
                  {msgsLoading ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="flex gap-3">
                          <Skeleton className="w-8 h-8 rounded-full" />
                          <div className="flex-1 space-y-1"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div>
                        </div>
                      ))}
                    </div>
                  ) : msgs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm" data-testid="empty-messages">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      {t("detail.noMessages")}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {msgs
                        .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime())
                        .map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex gap-3 ${msg.senderType === "admin" ? "flex-row-reverse" : ""}`}
                            data-testid={`message-${msg.id}`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                                msg.senderType === "admin"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {msg.senderType === "admin" ? "A" : "C"}
                            </div>
                            <div className={`flex-1 max-w-[80%] ${msg.senderType === "admin" ? "text-right" : ""}`}>
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-xs font-medium">{msg.senderName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ""}
                                </span>
                              </div>
                              <div
                                className={`inline-block rounded-lg px-3 py-2 text-sm ${
                                  msg.senderType === "admin"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-background border"
                                }`}
                              >
                                {msg.content}
                              </div>
                            </div>
                          </div>
                        ))}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                <form onSubmit={handleSend} className="flex gap-2">
                  <Textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={t("detail.messagePlaceholder")}
                    className="min-h-[44px] max-h-32 resize-none"
                    data-testid="input-message"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={sendMutation.isPending || !messageText.trim()}
                    className="shrink-0 self-end h-[44px]"
                    data-testid="button-send-message"
                  >
                    {sendMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
