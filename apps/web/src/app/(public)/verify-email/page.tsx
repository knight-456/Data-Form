"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing.");
      return;
    }
    btlApiFetch<{ success: true; message: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus("ok");
        setMessage(res.message);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof BtlApiError ? err.message : "Verification failed.");
      });
  }, [token]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-5 shadow-sm">
      {status === "loading" && (
        <>
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-brand" />
          <p className="text-sm text-muted-foreground">Verifying your email address...</p>
        </>
      )}
      {status === "ok" && (
        <>
          <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500" />
          <h1 className="text-xl font-bold text-foreground">Email verified</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
          <Link href="/dashboard">
            <Button variant="brand" className="w-full h-11">Continue to Dashboard</Button>
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <AlertCircle className="w-10 h-10 mx-auto text-rose-500" />
          <h1 className="text-xl font-bold text-foreground">Verification failed</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
          <Link href="/login">
            <Button variant="outline" className="w-full h-11">Back to Sign In</Button>
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
