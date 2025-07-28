import { useObservable } from "@share/hooks";
import { useEffect, useState } from "react";
import { ObjectsPolicy, ObjectPolicyRules } from "@share/policy/model";
import { authService } from "../../../auth/auth.service";
import { useBucketName } from "./useBucket";

export function useUserActions(prefix: string) {
  const bucketName = useBucketName();
  const foldersPolicy = useObservable<ObjectsPolicy>(authService.objectsPolicy);
  const [userActions, setUserActions] = useState<ObjectPolicyRules>(foldersPolicy.getPolicy(prefix));

  useEffect(() => {
    const policy = foldersPolicy.getPolicy(prefix);
    setUserActions(policy);
  }, [bucketName, foldersPolicy, prefix]);

  return userActions;
}
