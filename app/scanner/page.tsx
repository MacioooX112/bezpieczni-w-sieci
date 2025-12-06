"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  ArrowLeft,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Lock,
  Globe,
  Camera,
  CameraOff,
} from "lucide-react";

type VerificationState =
  | "scanning"
  | "success"
  | "failure"
  | "requesting"
  | "error";

export default function ScannerPage() {
  const router = useRouter();
  const [state, setState] = useState<VerificationState>("requesting");
  const [cameraError, setCameraError] = useState<string>("");
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (state === "requesting") {
      requestCameraAccess();
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, [state]);

  // Initialize scanner when state becomes "scanning" and element is ready
  useEffect(() => {
    if (state === "scanning" && !scannerRef.current) {
      const initScanner = () => {
        const element = document.getElementById("qr-reader");
        if (!element) {
          // Retry after a short delay if element not found
          setTimeout(initScanner, 100);
          return;
        }

        try {
          const scanner = new Html5QrcodeScanner(
            "qr-reader",
            {
              qrbox: { width: 250, height: 250 },
              fps: 10,
              aspectRatio: 1.0,
              supportedScanTypes: [],
            },
            false
          );

          scanner.render(
            (decodedText) => {
              // Simulate verification based on QR content
              if (
                decodedText.includes("gov.pl") ||
                decodedText.includes("gov")
              ) {
                setState("success");
              } else {
                setState("failure");
              }
              scanner.clear().catch(() => {});
              scannerRef.current = null;
            },
            (errorMessage) => {
              // Scanning in progress, ignore errors
            }
          );

          scannerRef.current = scanner;
        } catch (error) {
          console.error("Scanner error:", error);
          setCameraError("Błąd inicjalizacji skanera");
          setState("error");
        }
      };

      // Small delay to ensure DOM is ready
      setTimeout(initScanner, 100);
    }
  }, [state]);

  const requestCameraAccess = async () => {
    try {
      // Check if camera is available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput"
      );

      if (videoDevices.length === 0) {
        setCameraError("Brak dostępnej kamery");
        setState("error");
        return;
      }

      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      // Stop the stream immediately, we just needed permission
      stream.getTracks().forEach((track) => track.stop());

      // Set state to scanning - this will trigger the scanner initialization in useEffect
      setState("scanning");
    } catch (error: any) {
      console.error("Camera access error:", error);
      if (error.name === "NotAllowedError") {
        setCameraError("Dostęp do kamery został odrzucony");
      } else if (error.name === "NotFoundError") {
        setCameraError("Nie znaleziono kamery");
      } else {
        setCameraError("Błąd dostępu do kamery");
      }
      setState("error");
    }
  };

  const resetScan = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setState("requesting");
    setCameraError("");
  };

  const simulateSuccess = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setState("success");
  };

  const simulateFailure = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setState("failure");
  };

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0a]">
      {/* Header */}
      <div className="px-4 py-4 flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 hover:bg-[#212224] rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-lg text-white">Weryfikacja strony</h1>
          <p className="text-xs text-[#D8D8D8]">
            Sprawdź autentyczność serwisu gov.pl
          </p>
        </div>
        <Shield className="w-6 h-6 text-[#FF6B35] stroke-[#FF6B35] fill-none" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {state === "requesting" && (
          <div className="flex flex-col items-center justify-center pt-8 px-6 min-h-[60vh]">
            <div className="w-16 h-16 bg-[#FF6B35]/10 rounded-full flex items-center justify-center mb-4">
              <Camera className="w-8 h-8 text-[#FF6B35] animate-pulse" />
            </div>
            <p className="text-white text-center mb-2">
              Prośba o dostęp do kamery
            </p>
            <p className="text-[#D8D8D8] text-xs text-center">
              Zezwól na dostęp do kamery, aby móc skanować kody QR
            </p>
          </div>
        )}

        {state === "error" && (
          <div className="flex flex-col items-center justify-center pt-8 px-6 min-h-[60vh]">
            <div className="w-16 h-16 bg-[#ef4444]/10 rounded-full flex items-center justify-center mb-4">
              <CameraOff className="w-8 h-8 text-[#ef4444]" />
            </div>
            <p className="text-white text-center mb-2 font-semibold">
              Błąd dostępu do kamery
            </p>
            <p className="text-[#D8D8D8] text-xs text-center mb-6">
              {cameraError}
            </p>
            <button
              onClick={resetScan}
              className="px-6 py-3 bg-[#FF6B35] text-white rounded-xl font-semibold text-sm hover:bg-[#FF6B35]/90 transition-colors"
            >
              Spróbuj ponownie
            </button>
          </div>
        )}

        {state === "scanning" && (
          <div className="flex flex-col items-center pt-8 px-6">
            {/* Scanner Frame */}
            <div className="relative mb-8 w-full max-w-sm">
              <div className="relative bg-[#212224] rounded-2xl overflow-hidden min-h-[300px]">
                {/* QR Scanner Container */}
                <div id="qr-reader" className="w-full"></div>

                {/* Overlay with L-shaped corners */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* L-shaped corners */}
                  <div className="absolute top-0 left-0 w-16 h-16">
                    <div className="absolute top-0 left-0 w-6 h-1 bg-[#FF6B35]"></div>
                    <div className="absolute top-0 left-0 w-1 h-6 bg-[#FF6B35]"></div>
                  </div>
                  <div className="absolute top-0 right-0 w-16 h-16">
                    <div className="absolute top-0 right-0 w-6 h-1 bg-[#FF6B35]"></div>
                    <div className="absolute top-0 right-0 w-1 h-6 bg-[#FF6B35]"></div>
                  </div>
                  <div className="absolute bottom-0 left-0 w-16 h-16">
                    <div className="absolute bottom-0 left-0 w-6 h-1 bg-[#FF6B35]"></div>
                    <div className="absolute bottom-0 left-0 w-1 h-6 bg-[#FF6B35]"></div>
                  </div>
                  <div className="absolute bottom-0 right-0 w-16 h-16">
                    <div className="absolute bottom-0 right-0 w-6 h-1 bg-[#FF6B35]"></div>
                    <div className="absolute bottom-0 right-0 w-1 h-6 bg-[#FF6B35]"></div>
                  </div>

                  {/* Scanning line animation */}
                  <div className="absolute left-0 right-0 h-0.5 bg-[#FF6B35] opacity-80 animate-scan-line"></div>
                </div>

                {/* Instruction text overlay */}
                <div className="absolute bottom-4 left-0 right-0 text-center px-6 z-10 pointer-events-none">
                  <p className="text-sm text-white font-medium">
                    Skieruj aparat na kod QR
                  </p>
                  <p className="text-xs text-[#D8D8D8] mt-1">
                    znajdujący się na stronie gov.pl
                  </p>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="w-full space-y-3 mb-8">
              <div className="bg-[#212224] rounded-xl p-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-[#FF6B35] rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">1</span>
                </div>
                <div>
                  <p className="font-medium text-sm text-white">
                    Znajdź kod QR
                  </p>
                  <p className="text-xs text-[#D8D8D8] mt-1">
                    Kod znajduje się w widocznym miejscu na stronie rządowej
                  </p>
                </div>
              </div>

              <div className="bg-[#212224] rounded-xl p-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-[#FF6B35] rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">2</span>
                </div>
                <div>
                  <p className="font-medium text-sm text-white">Zeskanuj kod</p>
                  <p className="text-xs text-[#D8D8D8] mt-1">
                    Skieruj aparat telefonu na kod i poczekaj na weryfikację
                  </p>
                </div>
              </div>

              <div className="bg-[#212224] rounded-xl p-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-[#FF6B35] rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">3</span>
                </div>
                <div>
                  <p className="font-medium text-sm text-white">
                    Sprawdź wynik
                  </p>
                  <p className="text-xs text-[#D8D8D8] mt-1">
                    Otrzymasz informację czy strona jest autentyczna
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {state === "success" && (
          <div className="flex flex-col items-center pt-8 px-6 animate-slide-up">
            {/* Success Icon */}
            <div className="relative mb-6">
              <div className="w-24 h-24 bg-[#22c55e]/10 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-[#22c55e]" />
              </div>
              <div className="absolute inset-0 rounded-full border-4 border-[#22c55e]/20 animate-ping" />
            </div>

            <h2 className="text-2xl font-bold text-[#22c55e] mb-2">
              Strona zweryfikowana
            </h2>
            <p className="text-center text-[#D8D8D8] text-sm mb-8">
              Ta strona jest oficjalnym serwisem rządowym
            </p>

            {/* Verification Details */}
            <div className="w-full space-y-3 mb-8">
              <div className="bg-[#212224] rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Globe className="w-5 h-5 text-[#22c55e]" />
                  <span className="font-semibold text-sm text-white">
                    Domena zweryfikowana
                  </span>
                </div>
                <p className="text-sm font-mono bg-[#0a0a0a] rounded-lg px-3 py-2 text-[#D8D8D8]">
                  www.gov.pl
                </p>
              </div>

              <div className="bg-[#212224] rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Lock className="w-5 h-5 text-[#22c55e]" />
                  <span className="font-semibold text-sm text-white">
                    Certyfikat SSL
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-[#D8D8D8]">
                    Wystawca: DigiCert Inc
                  </p>
                  <p className="text-xs text-[#D8D8D8]">Ważny do: 15.12.2025</p>
                </div>
              </div>

              <div className="bg-[#212224] rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="w-5 h-5 text-[#22c55e]" />
                  <span className="font-semibold text-sm text-white">
                    Rejestr domen gov.pl
                  </span>
                </div>
                <p className="text-xs text-[#D8D8D8]">
                  Strona znajduje się na oficjalnej liście domen administracji
                  publicznej
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="w-full space-y-3 pb-8">
              <button className="w-full py-3 px-4 bg-[#FF6B35] text-white rounded-xl font-semibold text-sm hover:bg-[#FF6B35]/90 transition-colors flex items-center justify-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Zobacz listę oficjalnych stron
              </button>
              <button
                onClick={resetScan}
                className="w-full py-3 text-[#D8D8D8] font-medium text-sm hover:text-white transition-colors"
              >
                Zeskanuj inną stronę
              </button>
            </div>
          </div>
        )}

        {state === "failure" && (
          <div className="flex flex-col items-center pt-8 px-6 animate-slide-up">
            {/* Failure Icon */}
            <div className="relative mb-6">
              <div className="w-24 h-24 bg-[#ef4444]/10 rounded-full flex items-center justify-center">
                <XCircle className="w-12 h-12 text-[#ef4444]" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-[#ef4444] mb-2">
              Uwaga! Zagrożenie
            </h2>
            <p className="text-center text-[#D8D8D8] text-sm mb-6">
              Ta strona nie jest oficjalnym serwisem rządowym
            </p>

            {/* Warning Card */}
            <div className="w-full bg-[#ef4444]/5 border border-[#ef4444]/20 rounded-2xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#ef4444] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#ef4444] mb-1">
                    Możliwa próba oszustwa!
                  </p>
                  <p className="text-xs text-[#D8D8D8] leading-relaxed">
                    Strona może być próbą wyłudzenia danych osobowych lub
                    finansowych. Nie podawaj żadnych informacji.
                  </p>
                </div>
              </div>
            </div>

            {/* What to do */}
            <div className="w-full mb-8">
              <h3 className="font-semibold text-sm mb-3 text-white">
                Co należy zrobić:
              </h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 bg-[#ef4444]/10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-[#ef4444]">
                    1
                  </span>
                  <p className="text-[#D8D8D8]">Natychmiast zamknij stronę</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 bg-[#ef4444]/10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-[#ef4444]">
                    2
                  </span>
                  <p className="text-[#D8D8D8]">Nie podawaj żadnych danych</p>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 bg-[#ef4444]/10 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-[#ef4444]">
                    3
                  </span>
                  <p className="text-[#D8D8D8]">Zgłoś podejrzaną stronę</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="w-full space-y-3 pb-8">
              <button
                className="w-full py-3 px-6 bg-[#ef4444] text-white rounded-xl font-semibold
                               hover:bg-[#ef4444]/90 transition-colors flex items-center justify-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                Zgłoś oszustwo
              </button>
              <button
                onClick={resetScan}
                className="w-full py-3 text-[#D8D8D8] font-medium text-sm hover:text-white transition-colors"
              >
                Zeskanuj inną stronę
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
