import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './i18n/index.js'
import { AuthProvider } from './context/AuthContext.jsx'
import { BranchProvider } from './context/BranchContext.jsx'
import { OrderProvider } from './context/OrderContext.jsx'
import App from './App.jsx'
import './styles/global.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BranchProvider>
          <OrderProvider>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                style: { background: '#2a2a2a', color: '#f0f0f0', border: '1px solid #444' },
              }}
            />
          </OrderProvider>
        </BranchProvider>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
)
