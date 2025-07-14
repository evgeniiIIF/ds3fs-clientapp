export interface UserInfoModel {
  email: string | null;
  firstName: string | null;
  id: string;
  lastName: string | null;
  login: string;
  timezoneOffset: number;
  cultureInfo: string | null;
}