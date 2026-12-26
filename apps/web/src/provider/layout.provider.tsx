"use client";

import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";

const LayoutProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname === "[::1]" ||
      window.location.hostname.endsWith(".local");

    if ((process.env.NODE_ENV !== "production" || isLocalhost) && "serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister();
        });
      });

      if ("caches" in window) {
        caches.keys().then((names) => {
          names.forEach((name) => {
            caches.delete(name);
          });
        });
      }
    }
  }, []);

  return (
    <>
      <Toaster />
      {children}
    </>
  );
};

export default LayoutProvider;
