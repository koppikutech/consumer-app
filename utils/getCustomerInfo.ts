import { CustomerInfo } from "@/store/auth.store";

export const getCustomerInfo = (customer?: CustomerInfo) => {
  return customer || undefined;
};

export const getFirstName = (first_name?: string) => {
  return first_name?.trim() || undefined;
};

export const getLastName = (last_name?: string) => {
  return last_name?.trim() || undefined;
};

export const getEmail = (email?: string) => {
  return email?.trim() || undefined;
};

export const getName = (first_name?: string, last_name?: string) => {
  const first = first_name?.trim();
  const last = last_name?.trim();

  if (!first && !last) return undefined;

  return [first, last].filter(Boolean).join(" ");
};
