'use client'

import React, { useEffect, useState } from 'react'
import { useAuth, useClerk } from '@clerk/react'
import { AppShellDashboard } from '@/components/appshell/appshell-dashboard'
import { ClerkSignIn } from '@/components/auth/clerk-sign-in'
import { Sg2IdentityProvider } from '@/components/auth/session-boundary'

function SessionStatus({ locale }: { locale: 'pl' | 'en' }) {
  return <p role="status">{locale === 'pl' ? 'Sprawdzamy Twoją sesję…' : 'Checking your session…'}</p>
}

function PreviewDashboard({ locale }: { locale: 'pl' | 'en' }) {
  const { getToken } = useAuth()
  const clerk = useClerk()
  const [verified, setVerified] = useState<boolean | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    const verify = async () => {
      let allowed = false
      try {
        const credential = await getToken()
        if (credential && !controller.signal.aborted) {
          const result = await fetch('/api/account', {
            headers: { Authorization: 'Bearer ' + credential },
            // The private Codespaces gateway authenticates this same-origin request.
            cache: 'no-store', credentials: 'same-origin', redirect: 'error',
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
          })
          allowed = result.ok && (await result.json()).authenticated === true
        }
      } catch {
        allowed = false
      }
      if (!controller.signal.aborted) {
        setVerified(allowed)
        timer = setTimeout(() => { void verify() }, 10000)
      }
    }
    void verify()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [getToken])

  if (verified === null) return <SessionStatus locale={locale} />
  if (!verified) return <p role="alert">{locale === 'pl' ? 'Konto jest chwilowo niedostępne.' : 'Your account is temporarily unavailable.'}</p>
  return <AppShellDashboard locale={locale} onLogout={() => { void clerk.signOut({ redirectUrl: '/' + locale }) }} />
}

function ExistingAccount({ locale }: { locale: 'pl' | 'en' }) {
  const { isLoaded, isSignedIn, userId, sessionId } = useAuth()
  if (!isLoaded) return <SessionStatus locale={locale} />
  if (!isSignedIn || !userId || !sessionId) return <main className="p-8"><ClerkSignIn returnPath={'/' + locale + '/dashboard'} /></main>
  return <PreviewDashboard key={userId + ':' + sessionId} locale={locale} />
}

export function CodespacePreviewEntry({ locale, publishableKey }: { locale: 'pl' | 'en'; publishableKey: string }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return <SessionStatus locale={locale} />
  return <Sg2IdentityProvider mode="clerk" locale={locale} publishableKey={publishableKey}>
    <ExistingAccount locale={locale} />
  </Sg2IdentityProvider>
}
