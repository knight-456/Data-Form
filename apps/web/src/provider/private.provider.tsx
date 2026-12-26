'use client'
import React, { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'

import { useAuth } from './auth.provider'
import { FullPageLoader } from '@/components/full-page-loader'

import { pagesInfo } from '@/utils/pages-info.utils'

export const PrivateProvider = ({ children }: { children: React.ReactNode }) => {
    const { user, isLoading } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (isLoading) return

        if (!user) {
            router.replace(pagesInfo.login.path)
            return
        }

        const hasAccess = () => {
            for (const key in pagesInfo) {
                const page = pagesInfo[key as keyof typeof pagesInfo];
                if (page.regex && page.regex.test(pathname)) {
                    if (page.role && !page.role.includes(user.role)) {
                        return false;
                    }
                    return true;
                }
                if (page.child) {
                    for (const childKey in page.child) {
                        const child = (page.child as any)[childKey];
                        if (child.regex && child.regex.test(pathname)) {
                            if (child.role && !child.role.includes(user.role)) {
                                return false;
                            }
                            return true;
                        }
                    }
                }
            }
            return false;
        }

        if (!hasAccess()) {
            router.replace(pagesInfo.unauthorized.path)
        }

    }, [pathname, user, isLoading, router])

    if (isLoading) return <FullPageLoader />
    if (!user) return null

    return <>{children}</>
}
