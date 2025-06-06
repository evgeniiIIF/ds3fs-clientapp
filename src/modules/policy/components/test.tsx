import { useEffect } from "react";
import { policyService } from "../services/policy.service";
import { ActionPermissionEnum } from "../models/policy.model";

export const TestPolicy = () => {
  useEffect(() => {
    // policyService.getBucketID();
    (async () => {
      const response = await policyService.getPolicyUsersActions("3fa85f64-5717-4562-b3fc-2c963f66afa6")
      console.log(response);
      const response2 = await policyService.deletingRights("01973f8d-8713-7106-a88e-039e0205044f", "01973b48-6327-7555-a4fe-2576e29a7386", )
      console.log(response2);
    //   const response3 = await policyService.assigningUserRights(
    //     "5f827906-9c71-472e-bce4-ea882055c91c",
    //     "01973b48-6327-7555-a4fe-2576e29a7386",
    //     {
    //       validityPeriod: null,
    //       actions: [
    //         ActionPermissionEnum.Download
    //       ]
    //     },
    //     "7053d19c-4a6f-4640-b34d-afca2daabba7"
    //   );
    // console.log(response3);
    })();
    
    // policyService.getPolicyUsersActions("3fa85f64-5717-4562-b3fc-2c963f66afa6");
    // policyService.getPolicyUser("5f827906-9c71-472e-bce4-ea882055c91c", "3fa85f64-5717-4562-b3fc-2c963f66afa6");

    // policyService.assigningUserRights(
    //   "5f827906-9c71-472e-bce4-ea882055c91c",
    //   "01973b48-6327-7555-a4fe-2576e29a7386",
    //   {
    //     validityPeriod: null,
    //     actions: [
    //       ActionPermissionEnum.Download
    //     ]
    //   },
    // );

    // policyService.getUsers();

  }, []);


  return (
    <></>
  );
};