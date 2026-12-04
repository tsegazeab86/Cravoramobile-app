import { BrowserRouter } from 'react-router-dom';
import { CartDrawer } from '@/components/common';
import {
  AuthProvider,
  CartProvider,
  LanguageProvider,
  ThemeProvider,
} from '@/contexts';
import { AppRouter } from '@/routes';

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <AppRouter />
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
