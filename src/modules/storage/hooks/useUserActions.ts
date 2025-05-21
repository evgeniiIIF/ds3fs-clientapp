import { useObservable } from "@share/hooks";
import { FolderPolicy, PolicyAction, UserActions, UserSettings } from "@core/auth";
import { useEffect, useState } from "react";
import { authService } from "../../../auth/auth.service";
import { useBucketName } from "./useBucket";

export function useUserActions() {
  const bucketName = useBucketName();
  const userSettings = useObservable<UserSettings | null>(authService.userSettings);
  const [userActions, setUserActions] = useState<UserActions | null>(null);

  useEffect(() => {
    if (userSettings) {
      const wildCardPolicy = userSettings.policy.find(t => t.bucketName === "*");

      // ToDo: пока влоб, потом оптимизировать.
      if (wildCardPolicy) {
        setUserActions({
          create: true,
          delete: true,
          upload: true,
          tags: true
        });
        return;
      }

      const bucketPolicy = userSettings.policy.find(t => t.bucketName === bucketName);

      if (bucketPolicy) {
        setUserActions({
          create: hasPolicy(bucketPolicy.folders, "PutObject"),
          delete: hasPolicy(bucketPolicy.folders, "DeleteObject"),
          upload: hasPolicy(bucketPolicy.folders, "PutObject"),
          tags: hasPolicy(bucketPolicy.folders, "PutObjectTagging")
        });
      }
    }
  }, [bucketName, userSettings]);

  return userActions;
}

function hasPolicy(foldersPolicy: FolderPolicy[], action: PolicyAction) {
  if (!foldersPolicy) {
    return false;
  }

  if (foldersPolicy.some(t => t.prefix === "*")) {
    return true;
  }

  const actions = foldersPolicy.length ? foldersPolicy[0].actions : [];
  const existAction = actions && (actions.find(t => t === action) || actions.find(t => t === "*"));

  return !!existAction;
}