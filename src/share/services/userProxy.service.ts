import { ProxyBase } from "@core/api";
import { UserInfoModel } from "@share/models/userInfo.model";
import { keyCloakService } from "../../auth/keyCloak.service";

export class UserProxyService extends ProxyBase {
  async getUserInfo(userId: string): Promise<UserInfoModel> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const response = await fetch(
      this.createUrl(`users/${userId}`),
      options
    )
      .then(async res => this.processResponse(res));

    const file: UserInfoModel = await response.json();
    return file;
  }
}

export const userProxyService: UserProxyService = new UserProxyService();