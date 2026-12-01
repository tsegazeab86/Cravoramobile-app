import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, CartProvider } from '@/contexts';
import { AppRouter } from '@/routes';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRouter />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
