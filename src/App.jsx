import { RouterProvider } from 'react-router-dom'
import { routes } from './routing/RoutingConfig'
import AuthContextProvider from './context/AuthContext'
import { QueryClient } from '@tanstack/react-query'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

const queryClient = new QueryClient()

export default function App() {
  return <>
  <QueryClientProvider client={queryClient}>
  <AuthContextProvider >
    <RouterProvider router={routes} />
    <Toaster />
  </AuthContextProvider>
  </QueryClientProvider>
  </>
}
