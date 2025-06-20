import { useObservable } from "@share/hooks";
import { UserSettings } from "@core/auth";
import { useEffect, useState } from "react";
import { authService } from "../../../auth/auth.service";

export function useUserSettings() {
  const userSettings = useObservable<UserSettings | null>(authService.userSettings);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  useEffect(() => {
    if (userSettings)
      setSettings(userSettings);
  }, [userSettings]);

  return settings;
}