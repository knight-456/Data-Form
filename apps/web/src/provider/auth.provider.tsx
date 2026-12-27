'use client'
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

import { btlApiFetch, BtlApiError } from '@/lib/btl-api'
import { userRoleEnums } from '@/services/local/local.const'

export type AuthUser = {
    id: string
    email: string
    name: string
    role: string
    apiRole: string
    avatarUrl?: string
    emailVerifiedAt?: string | null
    organizationId?: string
    organizationSlug?: string
}

type ApiAuthResponse = {
    success: true
    user: {
        id: string
        email: string
        name: string
        role: string
        avatarUrl?: string
        emailVerifiedAt?: string | null
    }
    organization: {
        id: string
        slug: string
    }
}

type AuthContextType = {
    user: AuthUser | null
    isLoading: boolean
    login: (role: string, name?: string) => void
    loginWithCredentials: (email: string, password: string) => Promise<void>
    registerAccount: (input: {
        name: string
        email: string
        password: string
        organizationName?: string
    }) => Promise<void>
    logout: () => Promise<void>
    refreshSession: () => Promise<void>
}

function mapApiRoleToUiRole(apiRole: string): string {
    switch (apiRole.toUpperCase()) {
        case 'ADMIN':
        case 'DEVELOPER':
            return userRoleEnums.admin.value
        case 'MEMBER':
            return userRoleEnums.employee.value
        case 'VIEWER':
            return userRoleEnums.user.value
        default:
            return userRoleEnums.user.value
    }
}

function toAuthUser(payload: ApiAuthResponse): AuthUser {
    return {
        id: payload.user.id,
        email: payload.user.email,
        name: payload.user.name,
        role: mapApiRoleToUiRole(payload.user.role),
        apiRole: payload.user.role,
        avatarUrl: payload.user.avatarUrl,
        emailVerifiedAt: payload.user.emailVerifiedAt ?? null,
        organizationId: payload.organization.id,
        organizationSlug: payload.organization.slug,
    }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    const refreshSession = useCallback(async () => {
        try {
            const data = await btlApiFetch<ApiAuthResponse>('/auth/me')
            setUser(toAuthUser(data))
        } catch (err) {
            if (err instanceof BtlApiError && err.status === 401) {
                setUser(null)
            } else {
                setUser(null)
            }
        }
    }, [])

    useEffect(() => {
        let active = true
        refreshSession().finally(() => {
            if (active) setIsLoading(false)
        })
        return () => {
            active = false
        }
    }, [refreshSession])

    const loginWithCredentials = async (email: string, password: string) => {
        const data = await btlApiFetch<ApiAuthResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        })
        setUser(toAuthUser(data))
    }

    const registerAccount = async (input: {
        name: string
        email: string
        password: string
        organizationName?: string
    }) => {
        const data = await btlApiFetch<ApiAuthResponse>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(input),
        })
        setUser(toAuthUser(data))
    }

    // Only updates client preview role when NEXT_PUBLIC_ENABLE_ROLE_SWITCHER=true
    const login = (role: string, name?: string) => {
        if (process.env.NEXT_PUBLIC_ENABLE_ROLE_SWITCHER !== 'true') {
            console.warn('Direct client login() is disabled; use loginWithCredentials().')
            return
        }
        setUser((prev) =>
            prev
                ? { ...prev, role, name: name || prev.name }
                : null
        )
    }

    const logout = async () => {
        try {
            await btlApiFetch('/auth/logout', { method: 'POST' })
        } catch {
            // Clear local auth state even if network request fails
        } finally {
            setUser(null)
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                login,
                loginWithCredentials,
                registerAccount,
                logout,
                refreshSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth must be used within AuthProvider')
    return context
}
