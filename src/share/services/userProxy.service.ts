import { ProxyBase, ResponseResult } from "@core/api";
import { UserInfoModel } from "@share/models/userInfo.model";
import { keyCloakService } from "../../auth/keyCloak.service";

export class UserProxyService extends ProxyBase {
  async getUserInfo(userId: string): Promise<ResponseResult<UserInfoModel>> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`users/${userId}`),
      options
    )
      .then(res => {
           return this.getResponseData<UserInfoModel>(res);
        })
      .catch(e => {
        return this.getErrorResult<UserInfoModel>(e.message);
      });

    return response;
  }
}

export const userProxyService: UserProxyService = new UserProxyService();