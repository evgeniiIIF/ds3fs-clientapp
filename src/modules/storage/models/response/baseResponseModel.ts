export interface BaseResponseModel {
  isSuccess: boolean;
  error?: string;
  message?: string;
}