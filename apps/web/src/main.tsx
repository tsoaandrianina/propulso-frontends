import "@workspace/ui/globals.css"
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ComingSoon from "./components/ComingSoon/index.tsx"
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ComingSoon/>
  </StrictMode>,
)
