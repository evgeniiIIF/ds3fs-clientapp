import { BaseResponseModel } from "./baseResponseModel";

export interface CheckFileExistsResult extends BaseResponseModel {
  exists: boolean;
}