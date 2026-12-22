// REACT COMPONENTS IMPORTS
import { useState, useEffect, useRef } from 'react';
import { cancelFrame, frame } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import { ThemeProvider } from 'styled-components';
import { Worker } from '@react-pdf-viewer/core';

// CUSTOMISED COMPONENT
import AnimatedRoutes from '@/containers/AnimatedRoutes';
import Cursor from '@/components/Cursor/Cursor';

// UTILS
import { darkTheme, lightTheme } from '@/utils/theme';
import { BrowserRouter } from 'react-router-dom';
import { liftVeil } from '@/utils/veil';
import { preloadAllRoutes } from '@/utils/routes';

function App() {
  const lenisRef = useRef(null)

  // The page is rendered: lift the loading veil from index.html, then fetch the other pages.
  useEffect(() => {
    liftVeil().then(preloadAllRoutes)
  }, [])

  useEffect(() => {
    function update(data) {
      const time = data.timestamp
      lenisRef.current?.lenis?.raf(time)
    }

    frame.update(update, true)

    return () => cancelFrame(update)
  }, [])

  // The visitor's last choice (localStorage "ej-theme"), dark when there is none.
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ej-theme') === 'light' ? lightTheme : darkTheme;
    } catch {
      return darkTheme; // storage blocked (private mode, cookies off)
    }
  });
  // Lets CSS switch the brand variables per theme (src/index.css), and remembers the choice.
  useEffect(() => {
    document.documentElement.dataset.theme = theme.tag;
    try { localStorage.setItem('ej-theme', theme.tag); } catch { /* storage blocked */ }
  }, [theme]);
  const toggleTheme = () => {
    setTheme(theme === lightTheme ? darkTheme : lightTheme);
  };

  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <AnimatedRoutes toggle={toggleTheme} />
      </BrowserRouter>

      <Cursor />
      <ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />
      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js"></Worker>
    </ThemeProvider>
  )
}

export default App
