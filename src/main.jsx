import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { MotionConfig } from 'framer-motion';
import theme from './theme';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Light mode by default; the visitor's choice (☀️ / 🌙) is remembered */}
    <ThemeProvider theme={theme} defaultMode="light" modeStorageKey="scholarx-mode">
      <CssBaseline enableColorScheme />
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
);
