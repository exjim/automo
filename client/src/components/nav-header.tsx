import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { ArrowLeft, Home, Globe } from "lucide-react";

interface NavHeaderProps {
  showBack?: boolean;
  rightContent?: React.ReactNode;
}

export function NavHeader({ showBack = true, rightContent }: NavHeaderProps) {
  const [location, setLocation] = useLocation();
  const { lang, setLang, t } = useI18n();
  const isHome = location === "/";

  const handleBack = () => {
    window.history.back();
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "ko" : "en");
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          {showBack && !isHome && (
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8"
              onClick={handleBack}
              data-testid="button-go-back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          {!isHome && (
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8"
              onClick={() => setLocation("/")}
              data-testid="button-go-home"
            >
              <Home className="w-4 h-4" />
            </Button>
          )}
          <div
            className="flex items-center gap-1.5 cursor-pointer"
            onClick={() => setLocation("/")}
            data-testid="link-brand-home"
          >
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
              <span className="text-primary-foreground font-bold text-xs">A</span>
            </div>
            <span className="font-bold text-base tracking-tight hidden sm:inline">AUTOMO</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLang}
            data-testid="button-toggle-lang"
            className="gap-1 h-8 px-2.5 text-xs"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === "en" ? "한국어" : "English"}</span>
            <span className="sm:hidden">{lang === "en" ? "KO" : "EN"}</span>
          </Button>
          {rightContent}
        </div>
      </div>
    </nav>
  );
}
