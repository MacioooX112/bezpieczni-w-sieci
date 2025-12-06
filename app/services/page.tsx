import React from "react";
import { QrCode } from "lucide-react";

export default function page() {
  return (
    <main className="servicesBody">
      <div className="mb-6 absolute top-73 h-16 left-5 bg-[#212224]">
        <a href="/scanner">
          <button>
            <div className="flex items-start mt-3">
              <div
                className="w-14 h-14 bg-primary-foreground/20 rounded-xl flex items-center justify-center
                          group-hover:bg-primary-foreground/30 transition-colors"
              >
                <QrCode className="w-8 h-8 text-[#a35df8]" />
              </div>
              <div className="flex-1 text-left mt-3">
                <h3 className="font-semibold text-[18px]">
                  Weryfikacja strony gov.pl
                </h3>
              </div>
            </div>
          </button>
        </a>
      </div>
    </main>
  );
}
