import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

const root = document.getElementById('root')
const path = window.location.pathname.replace(/(\.html|\/)$/, '')
const app = <App path={path === '/index' ? '' : path} />

// built pages arrive pre-rendered; the dev server sends an empty root
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
