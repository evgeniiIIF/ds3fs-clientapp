import { PaginationResult, ProxyBase, ResponseResult } from "@core/api";
import { UserInfoModel } from "@share/models/userInfo.model";
import { keyCloakService } from "../../auth/keyCloak.service";
import { PrincipalType, SearchParamsObject } from "@share/models/member.model";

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

  async searchPrincipals<T>(type: PrincipalType, searchObject: SearchParamsObject): Promise<ResponseResult<PaginationResult<T>>> {
    await keyCloakService.checkAuth();

    const options: RequestInit = this.createRequestOptions();
    const params = this.createSearchParams(searchObject);

    const response = await fetch(this.createUrl(`${this.principalUrl(type)}?${params.toString()}`), options)
      .then(res => {
          return this.getResponseData<PaginationResult<T>>(res);
      })
      .catch(e => {
        return this.getErrorResult<PaginationResult<T>>(e.message);
      });

    return response;
  }

  private createSearchParams(searchObject: SearchParamsObject): URLSearchParams {
    const params = new URLSearchParams();
    params.append("searchString", searchObject.searchString);
    params.append("pageIndex", searchObject.pageIndex.toString());
    params.append("pageSize", searchObject.pageSize.toString());

    return params;
  }  

  private principalUrl(principalType: PrincipalType, principalId?: string) {
    return `${this.getPrincipalUrlPart(principalType)}/${principalId ?? ""}`;
  }

  private getPrincipalUrlPart(principalType: PrincipalType): principalUrlPart {
    switch (principalType) {
      case PrincipalType.User:
        return "users";
      case PrincipalType.Group:
        return "groups";
      default:
        throw Error("unknown principalType");
    }
  }
}

type principalUrlPart = "users" | "groups";

export const userProxyService: UserProxyService = new UserProxyService();