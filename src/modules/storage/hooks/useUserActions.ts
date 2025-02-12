import { useObservable } from "@share/hooks";
import { UserActions, UserSettings } from "@core/auth";
import { useEffect, useState } from "react";
import { authService } from "../../../auth/auth.service";

export function useUserActions() {
  const userSettings = useObservable<UserSettings | null>(authService.userSettings);
  const [userActions, setUserActions] = useState<UserActions | null>(null);
  useEffect(() => {
    if (userSettings)
    setUserActions({
      create: true,
      delete: true,
      upload: true,
      tags: true
    })
  }, [userSettings])

  return userActions;
}