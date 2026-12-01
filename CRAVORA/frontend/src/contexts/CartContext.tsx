import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ConfirmationDialog } from '@/components/common';
import type { Cart, CartItem, MenuItem, Restaurant } from '@/types';

const CART_STORAGE_KEY = 'cravora_active_cart';

const EMPTY_CART: Cart = {
  id: null,
  restaurantId: null,
  restaurantName: null,
  restaurantSlug: null,
  deliveryFee: 0,
  items: [],
};

interface PendingCartSwitch {
  restaurant: Pick<Restaurant, 'id' | 'name' | 'slug' | 'deliveryFee'>;
  menuItem: MenuItem;
  quantity: number;
}

export interface CartContextValue {
  cart: Cart;
  itemCount: number;
  subtotal: number;
  total: number;
  addItem: (
    restaurant: Pick<Restaurant, 'id' | 'name' | 'slug' | 'deliveryFee'>,
    menuItem: MenuItem,
    quantity?: number
  ) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadInitialCart(): Cart {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed = JSON.parse(raw) as Cart;
    if (!parsed || !Array.isArray(parsed.items)) return EMPTY_CART;
    return parsed;
  } catch {
    return EMPTY_CART;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(loadInitialCart);
  const [pendingSwitch, setPendingSwitch] = useState<PendingCartSwitch | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const applyAddItem = useCallback(
    (
      restaurant: Pick<Restaurant, 'id' | 'name' | 'slug' | 'deliveryFee'>,
      menuItem: MenuItem,
      quantity: number,
      replaceExisting: boolean
    ) => {
      const safeQuantity = Math.max(1, Math.floor(quantity));
      setCart((prev) => {
        const baseItems: CartItem[] = replaceExisting ? [] : prev.items;
        const existingIndex = baseItems.findIndex((item) => item.menuItemId === menuItem.id);

        let nextItems: CartItem[];
        if (existingIndex >= 0) {
          nextItems = baseItems.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + safeQuantity, unitPrice: menuItem.price }
              : item
          );
        } else {
          nextItems = [
            ...baseItems,
            {
              id: menuItem.id,
              restaurantId: restaurant.id,
              menuItemId: menuItem.id,
              quantity: safeQuantity,
              unitPrice: menuItem.price,
              menuItem: {
                id: menuItem.id,
                name: menuItem.name,
                image: menuItem.image,
                isAvailable: menuItem.isAvailable,
                preparationTime: menuItem.preparationTime,
              },
            },
          ];
        }

        return {
          id: prev.id,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          restaurantSlug: restaurant.slug,
          deliveryFee: restaurant.deliveryFee ?? 0,
          items: nextItems,
        };
      });
    },
    []
  );

  const addItem = useCallback(
    (
      restaurant: Pick<Restaurant, 'id' | 'name' | 'slug' | 'deliveryFee'>,
      menuItem: MenuItem,
      quantity = 1
    ) => {
      if (
        cart.restaurantId &&
        cart.items.length > 0 &&
        cart.restaurantId !== restaurant.id
      ) {
        setPendingSwitch({ restaurant, menuItem, quantity });
        return;
      }

      applyAddItem(restaurant, menuItem, quantity, false);
    },
    [cart.restaurantId, cart.items.length, applyAddItem]
  );

  const updateQuantity = useCallback((menuItemId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const filtered = prev.items.filter((item) => item.menuItemId !== menuItemId);
        return filtered.length === 0 ? EMPTY_CART : { ...prev, items: filtered };
      }

      return {
        ...prev,
        items: prev.items.map((item) =>
          item.menuItemId === menuItemId ? { ...item, quantity: Math.floor(quantity) } : item
        ),
      };
    });
  }, []);

  const removeItem = useCallback((menuItemId: string) => {
    setCart((prev) => {
      const filtered = prev.items.filter((item) => item.menuItemId !== menuItemId);
      return filtered.length === 0 ? EMPTY_CART : { ...prev, items: filtered };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);

  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  );

  const subtotal = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart.items]
  );

  const total = useMemo(
    () => (cart.items.length > 0 ? subtotal + cart.deliveryFee : 0),
    [cart.items.length, subtotal, cart.deliveryFee]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      itemCount,
      subtotal,
      total,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [cart, itemCount, subtotal, total, addItem, updateQuantity, removeItem, clearCart]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <ConfirmationDialog
        isOpen={Boolean(pendingSwitch)}
        title="Start a new cart?"
        description={
          pendingSwitch
            ? `Your cart currently contains items from ${cart.restaurantName ?? 'another restaurant'}. Switching to ${pendingSwitch.restaurant.name} will clear your existing cart items.`
            : ''
        }
        confirmLabel="Replace cart"
        cancelLabel="Keep current cart"
        variant="danger"
        onCancel={() => setPendingSwitch(null)}
        onConfirm={() => {
          if (pendingSwitch) {
            applyAddItem(
              pendingSwitch.restaurant,
              pendingSwitch.menuItem,
              pendingSwitch.quantity,
              true
            );
          }
          setPendingSwitch(null);
        }}
      />
    </CartContext.Provider>
  );
}
