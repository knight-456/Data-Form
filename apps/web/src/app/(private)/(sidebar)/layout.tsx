"use client";

import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { MailWarning } from "lucide-react";

import Sidebar from "@/components/sidebar";
import MainHeader from "@/components/header";
import { CommandMenu } from "@/components/command-menu";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

type TLayout = {
  children: React.ReactNode;
};

const Layout = ({ children }: TLayout) => {
  const [isMounted, setIsMounted] = useState(false);
  const [resending, setResending] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await btlApiFetch<{ success: true; message: string }>(
        "/auth/resend-verification",
        { method: "POST" }
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Failed to send email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full flex flex-row">
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: 500,
          },
        }}
      />
      <CommandMenu />
      <Sidebar />
      <div className="w-full flex-1 flex flex-col min-w-0">
        <MainHeader />
        {user && user.emailVerifiedAt === null && (
          <div className="px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/25 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-700 dark:text-amber-300">
            <span className="inline-flex items-center gap-2 font-medium">
              <MailWarning className="w-4 h-4 shrink-0" />
              Please verify your email address ({user.email}) to secure your account.
            </span>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="font-bold underline underline-offset-2 hover:opacity-80 cursor-pointer disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend verification link"}
            </button>
          </div>
        )}
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
};

export default Layout;
