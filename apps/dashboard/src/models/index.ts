export interface ResponseModel<T> {
  data: T[];
  total: number;
  page: number;
  size: number;
}
