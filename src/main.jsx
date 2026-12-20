// REACT IMPORTS
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async';

// REACT PLUGIN STYLE
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "react-vertical-timeline-component/style.min.css";

// ROUTING CONTAINER
import App from './App.jsx'
import { preloadRoute } from './utils/routes.js'

// GLOBAL APP STYLE
import './index.css'

const helmetContext = {};

// Load the current page's code before the first render, so the prerendered HTML in #root
// stays on screen until React can replace it with the finished page (see preloadRoute).
preloadRoute(window.location.pathname).then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <HelmetProvider context={helmetContext}>
        <App />
      </HelmetProvider>
    </React.StrictMode>,
  )
})
