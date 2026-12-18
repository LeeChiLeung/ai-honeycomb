export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export type FuseValue = 1 | 0 | -1;

export type QuickModelType = "text" | "image" | "video" | "audio";
export type QuickBillingType = 0 | 1 | 2;

export interface QuickModelSummary {
  id?: number;
  name: string;
  codeName: string;
  supplierId?: number;
  type: QuickModelType;
  state: number;
  billingType: number;
  inputPrice?: number;
  outputPrice?: number;
  fixedPrice?: number;
}

export interface QuickModelPayload {
  id?: number;
  name: string;
  codeName?: string;
  type: QuickModelType;
  billingType?: QuickBillingType;
  inputPrice?: number;
  outputPrice?: number;
  fixedPrice?: number;
  state?: 0 | 1 | 2;
}

export interface TSupplier {
  id?: number;
  code?: string | null;
  name?: string | null;
  fuse?: FuseValue | null;
  weight?: number | null;
  creationTime?: number | null;
  state: number;
  models?: QuickModelSummary[];
}

export interface SupplierListParams {
  id?: number;
  name?: string;
  code?: string;
  weight?: number;
  page: number;
  limit: number;
}

export interface SupplierListData {
  data: TSupplier[];
  total: number;
}

export interface SupplierFormPayload {
  id?: number;
  code: string;
  name: string;
  weight: number;
  models?: QuickModelPayload[];
  removeModelIds?: number[];
}

export type SupplierFormMode = "create" | "edit";
