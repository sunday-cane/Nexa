export type ToastType = "success" | "info" | "warn";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}
