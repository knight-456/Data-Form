"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CreditCard, Check, Zap } from "lucide-react";
import { btlApiFetch, BtlApiError } from "@/lib/btl-api";
import { useAuth } from "@/provider/auth.provider";

type SubResponse = {
  success: true;
  subscription: {
    plan: "FREE" | "PRO" | "ENTERPRISE";
    status: string;
    currentPeriodEnd?: string | null;
  };
  limits: {
    priceInrMonthly: number;
    maxDocs: number;
    maxTasks: number;
    storageGb: number;
  };
};

const PLANS = [
  {
    id: "FREE" as const,
    name: "Free",
    price: "₹0",
    features: ["50 Documents", "100 Tasks", "1 GB R2 Storage"],
  },
  {
    id: "PRO" as const,
    name: "Pro",
    price: "₹999 / mo",
    features: ["10,000 Documents", "25,000 Tasks", "100 GB R2 Storage", "Priority AI Copilot"],
  },
  {
    id: "ENTERPRISE" as const,
    name: "Enterprise",
    price: "₹4,999 / mo",
    features: ["Unlimited Scale", "1 TB R2 Storage", "Dedicated Support", "Custom RBAC & SLA"],
  },
];

export default function BillingSettingsPage() {
  const { user } = useAuth();
  const isAdmin = user?.apiRole === "ADMIN";
  const [data, setData] = useState<SubResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);

  useEffect(() => {
    btlApiFetch<SubResponse>("/billing/subscription")
      .then(setData)
      .catch((err) => toast.error(err instanceof BtlApiError ? err.message : "Failed to load billing."))
      .finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (plan: "PRO" | "ENTERPRISE") => {
    setCheckingOut(plan);
    try {
      const res = await btlApiFetch<{
        success: true;
        checkout: { orderId: string; amount: number; currency: string };
      }>("/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ plan }),
      });
      toast.success(`Razorpay order created (${res.checkout.orderId}) for ${plan}`);
    } catch (err) {
      toast.error(err instanceof BtlApiError ? err.message : "Checkout failed.");
    } finally {
      setCheckingOut(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-brand" />
            Billing &amp; Subscription
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Powered by Razorpay · Current plan:{" "}
            <strong className="text-foreground">{loading ? "…" : data?.subscription.plan}</strong>{" "}
            ({data?.subscription.status || "ACTIVE"})
          </p>
        </div>
      </div>

      {data && (
        <div className="grid sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-card border border-border/50 text-xs">
          <div>
            <span className="text-muted-foreground block">Max Documents</span>
            <span className="text-lg font-black text-foreground">{data.limits.maxDocs.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Max Tasks</span>
            <span className="text-lg font-black text-foreground">{data.limits.maxTasks.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Storage Quota</span>
            <span className="text-lg font-black text-foreground">{data.limits.storageGb} GB</span>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = data?.subscription.plan === plan.id;
          return (
            <div
              key={plan.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-5 ${
                isCurrent ? "border-brand bg-brand/5" : "border-border/50 bg-card"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">{plan.name}</h2>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand text-primary-foreground">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-2xl font-black text-foreground">{plan.price}</div>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id === "FREE" || isCurrent ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2.5 rounded-xl bg-muted text-muted-foreground text-xs font-bold"
                >
                  {isCurrent ? "Active Plan" : "Included"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!isAdmin || checkingOut === plan.id}
                  onClick={() => handleUpgrade(plan.id)}
                  className="w-full py-2.5 rounded-xl bg-brand text-primary-foreground text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-brand/90 cursor-pointer disabled:opacity-50"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {checkingOut === plan.id
                    ? "Starting Razorpay..."
                    : isAdmin
                      ? `Upgrade to ${plan.name}`
                      : "Admin Only"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
