import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

const root = document.getElementById('root')!
// The build prerenders the page into #root. In dev it is empty.
if (root.firstElementChild) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)
