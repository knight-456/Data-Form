"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Rocket, ArrowRight, Mail, Lock, User, Building2, AlertCircle } from 'lucide-react';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/provider/auth.provider';
import { BtlApiError } from '@/lib/btl-api';

const LoginPage = () => {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [name, setName] = useState('');
    const [organizationName, setOrganizationName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const { loginWithCredentials, registerAccount } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (mode === 'login') {
                await loginWithCredentials(email, password);
            } else {
                await registerAccount({
                    name,
                    email,
                    password,
                    organizationName: organizationName || undefined,
                });
            }
            router.replace('/dashboard');
        } catch (err) {
            if (err instanceof BtlApiError) {
                setError(err.message);
            } else {
                setError('Unable to reach BTL API server. Make sure apps/api is running on port 3001.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-brand-gradient relative overflow-hidden">
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-white/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />
                </div>

                <div className="relative z-10 flex flex-col justify-center items-start p-16 text-white">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                            <Rocket className="w-8 h-8" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">Beyond The Limits</span>
                    </div>

                    <h1 className="text-5xl font-bold leading-tight mb-6">
                        Your Gateway to<br />
                        <span className="text-white/90">Limitless Possibilities</span>
                    </h1>

                    <p className="text-lg text-white/80 max-w-md mb-8">
                        One platform, infinite solutions. Access all your products,
                        collaborate seamlessly, and push beyond boundaries.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        {['Products', 'Docs', 'Drive', 'Analytics', 'AI', 'More...'].map((feature) => (
                            <span
                                key={feature}
                                className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium border border-white/20 hover:bg-white/20 transition-all cursor-pointer"
                            >
                                {feature}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel - Auth Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
                <div className="w-full max-w-md space-y-6">
                    <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
                        <div className="p-2 bg-brand rounded-xl">
                            <Rocket className="w-6 h-6 text-brand-foreground" />
                        </div>
                        <span className="text-xl font-bold text-foreground">Beyond The Limits</span>
                    </div>

                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-foreground mb-2">
                            {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
                        </h2>
                        <p className="text-muted-foreground">
                            {mode === 'login'
                                ? 'Sign in with your verified BTL account (HttpOnly JWT session)'
                                : 'Register a new account and organization'}
                        </p>
                    </div>

                    {error && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-500">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'register' && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-foreground font-medium">
                                        Full Name
                                    </Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Jashwant Rana"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="pl-10 h-12 bg-secondary/50 border-border focus:border-brand focus:ring-brand"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="orgName" className="text-foreground font-medium">
                                        Workspace Name (optional)
                                    </Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="orgName"
                                            type="text"
                                            placeholder="Beyond The Limits"
                                            value={organizationName}
                                            onChange={(e) => setOrganizationName(e.target.value)}
                                            className="pl-10 h-12 bg-secondary/50 border-border focus:border-brand focus:ring-brand"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-foreground font-medium">
                                Email Address
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="jashwant@beyondthelimits.dev"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-10 h-12 bg-secondary/50 border-border focus:border-brand focus:ring-brand"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className="text-foreground font-medium">
                                    Password
                                </Label>
                                {mode === 'login' && (
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm text-brand hover:text-brand-dark transition-colors"
                                    >
                                        Forgot password?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 pr-10 h-12 bg-secondary/50 border-border focus:border-brand focus:ring-brand"
                                    minLength={mode === 'register' ? 8 : 6}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="brand"
                            size="lg"
                            className="w-full h-12 text-base font-semibold group"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {mode === 'login' ? 'Signing in...' : 'Creating workspace...'}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    {mode === 'login' ? 'Sign In' : 'Create Workspace'}
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </Button>
                    </form>

                    {mode === 'login' && process.env.NODE_ENV !== 'production' && (
                        <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">Local dev seed account:</span>{' '}
                            <code>jashwant@beyondthelimits.dev</code> / <code>BtlDev@2026</code>
                        </div>
                    )}

                    <p className="text-center text-muted-foreground text-sm">
                        {mode === 'login' ? (
                            <>
                                Don&apos;t have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setError(null);
                                        setMode('register');
                                    }}
                                    className="text-brand hover:text-brand-dark font-medium transition-colors cursor-pointer"
                                >
                                    Create one now
                                </button>
                            </>
                        ) : (
                            <>
                                Already have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setError(null);
                                        setMode('login');
                                    }}
                                    className="text-brand hover:text-brand-dark font-medium transition-colors cursor-pointer"
                                >
                                    Sign in
                                </button>
                            </>
                        )}
                    </p>

                    <p className="text-center text-xs text-muted-foreground">
                        By continuing, you agree to our{' '}
                        <Link href="/terms" className="underline hover:text-foreground">Terms</Link>{' '}
                        and{' '}
                        <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
