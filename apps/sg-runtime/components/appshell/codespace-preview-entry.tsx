'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { AccountLanding } from '@/components/auth/account-landing'
import { ClerkSignIn } from '@/components/auth/clerk-sign-in'
import { Sg2IdentityProvider } from '@/components/auth/session-boundary'

function ExistingAccount({ locale }: { locale: 'pl' | 'en' }) {
  const { isLoaded, isSignedIn } = useAuth()
  const path = `/${locale}/dashboard`
  if (!isLoaded) return <p role="status">{locale === 'pl' ? 'Sprawdzamy Twoją sesję…' : 'Checking your session…'}</p>
  if (!isSignedIn) return <main className="p-8"><ClerkSignIn returnPath={path} /></main>
  return <AccountLanding locale={locale} completionUrl={path} presentation="workspace" dashboard />
}

export function CodespacePreviewEntry({ locale, publishableKey }: { locale: 'pl' | 'en'; publishableKey: string }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return <p role="status">{locale === 'pl' ? 'Sprawdzamy Twoją sesję…' : 'Checking your session…'}</p>
  return <Sg2IdentityProvider mode="clerk" locale={locale} publishableKey={publishableKey}>
    <ExistingAccount locale={locale} />
  </Sg2IdentityProvider>
}
