import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { LazyMotion, domAnimation } from 'framer-motion';
import theme from './theme';
import App from './App';
import { MotionProvider } from './motion';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey="scholarx-scheme">
      <CssBaseline />
      <LazyMotion features={domAnimation} strict>
        <MotionProvider>
          <App />
        </MotionProvider>
      </LazyMotion>
    </ThemeProvider>
  </StrictMode>,
);
