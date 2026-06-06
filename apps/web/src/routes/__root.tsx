import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { Toaster } from '@workspace/ui/components/sonner'
import { useTheme } from '@workspace/ui/context/theme-context'
import { type ToasterProps } from 'sonner'

function RootComponent() {
  const { theme = 'system' } = useTheme()

  return (
    <>
      <Outlet />
      <Toaster theme={theme as ToasterProps['theme']} />
      {import.meta.env.MODE === 'development' && (
        <>
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />
        </>
      )}
    </>
  )
}

export const Route = createRootRoute({
  component: RootComponent,
})
