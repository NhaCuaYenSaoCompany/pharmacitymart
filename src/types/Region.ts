import { BaseEntity } from "./BaseEntity";

export interface Region extends Omit<BaseEntity, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
  removedDate: string | null;
  modifiedBy: string | null;
  code: string;
  languageCode: string;
  currencyCode: string;
  locale: string;
  phoneMaxLength: number;
  requiresZeroPrefix: boolean;
  phoneRegex: string | null;
  name: string;
  prefixPhone: string;
}
