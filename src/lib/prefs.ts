export const RETURNING_USER_KEY = "nexa.returning.v1";
export const SPLASH_SKIP_KEY = "nexa.splash.skip.v1";

export function isReturningUser(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(RETURNING_USER_KEY) === "1";
}

export function markReturningUser(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(RETURNING_USER_KEY, "1");
}

export function shouldSkipSplash(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(SPLASH_SKIP_KEY) === "1" || isReturningUser();
}

export function setSkipSplash(enabled: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SPLASH_SKIP_KEY, enabled ? "1" : "0");
}
