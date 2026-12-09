import '@fontsource/baloo-2/600.css'
import '@fontsource/baloo-2/700.css'
import '@fontsource/quicksand/500.css'
import '@fontsource/quicksand/600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { ToastContainer } from 'react-toastify'
import { Provider } from './components/ui/provider'
import './index.css'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider>
      <RouterProvider router={router} />
      <ToastContainer position="top-center" autoClose={3500} hideProgressBar closeButton={false} icon={false} />
    </Provider>
  </StrictMode>,
)
