import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { ModelProvider } from './model/ModelProvider'
import { CheckProvider } from './pages/buyer/CheckProvider'
import { DealerProvider } from './pages/dealer/DealerProvider'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ModelProvider>
      <CheckProvider>
        <DealerProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </DealerProvider>
      </CheckProvider>
    </ModelProvider>
  </StrictMode>,
)
