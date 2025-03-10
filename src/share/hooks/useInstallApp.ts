import { useEffect, useState } from "react";

interface IBeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Глобальная переменная для хранения события beforeinstallprompt
let deferredPromptGlobal: IBeforeInstallPromptEvent | null = null;



window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPromptGlobal = e as IBeforeInstallPromptEvent;
});

export const useInstallApp = (): {
  showInstallButton: boolean;
  handleInstallClick: () => void;
} => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<IBeforeInstallPromptEvent | null>(null);
  const [showInstallButton, setShowInstallButton] = useState<boolean>(false);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      setDeferredPrompt(null);
      setShowInstallButton(false);
    }
  };

  const handleAppInstalled = () => {
    setDeferredPrompt(null);
    setShowInstallButton(false);
  };

  useEffect(() => {
    if (deferredPromptGlobal) {
      setDeferredPrompt(deferredPromptGlobal);
      setShowInstallButton(true);
    }

    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  return { showInstallButton, handleInstallClick };
};
