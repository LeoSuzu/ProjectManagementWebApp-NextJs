"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

type AutoLogoutProps = {
  enabled: boolean;
};

const DEFAULT_TIMEOUT_MINUTES = 20;
const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
  "focus",
] as const;

export default function AutoLogout({ enabled }: AutoLogoutProps) {
  const router = useRouter();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const envValue = Number(process.env.NEXT_PUBLIC_INACTIVITY_LOGOUT_MINUTES);
    const timeoutMinutes =
      Number.isFinite(envValue) && envValue > 0 ? envValue : DEFAULT_TIMEOUT_MINUTES;
    const timeoutMs = timeoutMinutes * 60 * 1000;

    async function handleAutoLogout() {
      await signOut({ redirect: false });
      router.push("/login?reason=inactive");
      router.refresh();
    }

    function resetTimer() {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        void handleAutoLogout();
      }, timeoutMs);
    }

    resetTimer();

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, resetTimer, { passive: true });
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, resetTimer);
      }
    };
  }, [enabled, router]);

  return null;
}
