import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import dynamicClient from 'next/dynamic'
import { readAppShellPreview } from '@/lib/platform/appshell-preview'

export const dynamic = 'force-dynamic'

const CodespacePreviewEntry = dynamicClient(
  () => import('@/components/appshell/codespace-preview-entry').then(module => module.CodespacePreviewEntry),
  { ssr: false },
)

export default async function AppShellPreviewPage({ params: { locale } }: { params: { locale: string } }) {
  const preview = readAppShellPreview()
  if (!preview || (locale !== 'pl' && locale !== 'en')) notFound()
  const messages = await getMessages({ locale })
  return <html lang={locale}>
    <body>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <CodespacePreviewEntry locale={locale} publishableKey={preview.publishableKey} />
      </NextIntlClientProvider>
    </body>
  </html>
}
