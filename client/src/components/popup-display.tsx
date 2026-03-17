import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import type { Popup } from "@shared/schema";

const NAV_HEIGHT = 56;
const GAP = 8;
const POPUP_WIDTH = 272;
const POPUP_HEIGHT = 200;
const EDGE = 12;

export function PopupDisplay() {
  const { data: popups = [] } = useQuery<Popup[]>({
    queryKey: ["/api/popups"],
    staleTime: 60000,
  });

  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = popups.filter((p) => !dismissed.has(p.id)).slice(0, 4);

  if (visible.length === 0) return null;

  return (
    <>
      {visible.map((popup, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        return (
          <div
            key={popup.id}
            className="fixed z-40 w-[272px] rounded-xl overflow-hidden shadow-2xl border border-border bg-white animate-in fade-in slide-in-from-top-2 duration-300"
            style={{
              top: NAV_HEIGHT + GAP + row * (POPUP_HEIGHT + GAP),
              left: EDGE + col * (POPUP_WIDTH + GAP),
            }}
          >
            <div className="relative">
              <img
                src={popup.imageData}
                alt="팝업 이미지"
                className="w-full h-36 object-cover"
              />
              <button
                onClick={() => setDismissed((prev) => new Set([...prev, popup.id]))}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                aria-label="닫기"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="p-3">
              <p className="text-xs text-gray-700 leading-relaxed">{popup.description}</p>
            </div>
          </div>
        );
      })}
    </>
  );
}
