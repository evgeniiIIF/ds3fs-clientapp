import { useEffect } from "react";
import { policyProxyService } from "../services/policyProxy.service";
import { ActionsAccessRightsEnum } from "../models/policy.model";

export const TestPolicy = () => {
  useEffect(() => {
    // policyProxyService.getBucketID();
    // (async () => {
    //   const response = await policyProxyService.getPolicyUsersActions("3fa85f64-5717-4562-b3fc-2c963f66afa6")
    //   console.log(response);
    //   const response2 = await policyProxyService.deletingRights("01973f8d-8713-7106-a88e-039e0205044f", "01973b48-6327-7555-a4fe-2576e29a7386", )
    //   console.log(response2);
    // //   const response3 = await policyProxyService.assigningUserRights(
    // //     "5f827906-9c71-472e-bce4-ea882055c91c",
    // //     "01973b48-6327-7555-a4fe-2576e29a7386",
    // //     {
    // //       validityPeriod: null,
    // //       actions: [
    // //         ActionsAccessRightsEnum.Download
    // //       ]
    // //     },
    // //     "7053d19c-4a6f-4640-b34d-afca2daabba7"
    // //   );
    // // console.log(response3);
    // })();
    
    // policyProxyService.getPolicyUsersActions("3fa85f64-5717-4562-b3fc-2c963f66afa6");
    // policyProxyService.getPolicyUser("5f827906-9c71-472e-bce4-ea882055c91c", "3fa85f64-5717-4562-b3fc-2c963f66afa6");

    // policyProxyService.assigningUserRights(
    //   "5f827906-9c71-472e-bce4-ea882055c91c",
    //   "01973b48-6327-7555-a4fe-2576e29a7386",
    //   {
    //     validityPeriod: null,
    //     actions: [
    //       ActionsAccessRightsEnum.Download
    //     ]
    //   },
    // );

    // policyProxyService.getUsers();

  }, []);


  return (
    <></>
  );
};