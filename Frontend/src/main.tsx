import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider defaultTheme="system">
    <AuthProvider>
      <App />
      <Toaster richColors closeButton position="top-right" />
    </AuthProvider>
  </ThemeProvider>
);
