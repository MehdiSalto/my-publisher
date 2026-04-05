import { HeadContent, Scripts, createRootRoute, Outlet } from '@tanstack/react-router'
import { ToastProvider } from '@/components/Toast'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'POD Publisher — Print-On-Demand Automation' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ToastProvider>
          {children}
        </ToastProvider>
        <Scripts />
      </body>
    </html>
  )
}
