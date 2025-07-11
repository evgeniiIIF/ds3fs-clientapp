import { useObservable } from "@share/hooks";
import { useEffect, useState } from "react";
import { FoldersPolicy, ObjectPolicyRules } from "@share/policy/model";
import { authService } from "../../../auth/auth.service";
import { useBucketName } from "./useBucket";

export function useUserActions(prefix: string | undefined) {
  const bucketName = useBucketName();
  const foldersPolicy = useObservable<FoldersPolicy>(authService.foldersPolicy);
  const [userActions, setUserActions] = useState<ObjectPolicyRules>(foldersPolicy.getPolicy(prefix));

  useEffect(() => {
    const policy = foldersPolicy.getPolicy(prefix);
    setUserActions(policy);
  }, [bucketName, foldersPolicy, prefix]);

  return userActions;
}
