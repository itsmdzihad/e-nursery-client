import { useEffect, useRef } from "react";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { useAddItemToCartMutation } from "@/store/features/cart/cartApi";
import {
  clearGuestCart,
  selectGuestCartItems,
} from "@/store/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/** Syncs locally staged guest cart items into the backend customer cart upon sign-in. */
export const CartSyncManager: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const guestItems = useAppSelector(selectGuestCartItems);
  const [addItemToCart] = useAddItemToCartMutation();
  const syncingRef = useRef(false);

  const isCustomer = Boolean(isAuthenticated && currentUser?.role === "CUSTOMER");

  useEffect(() => {
    if (!isCustomer || guestItems.length === 0 || syncingRef.current) {
      return;
    }

    syncingRef.current = true;
    const syncGuestItems = async () => {
      try {
        for (const item of guestItems) {
          try {
            await addItemToCart({
              sizeId: item.sizeId,
              quantity: item.quantity,
            }).unwrap();
          } catch {
            // Skip invalid/out-of-stock guest items rather than blocking login
          }
        }
        dispatch(clearGuestCart());
      } finally {
        syncingRef.current = false;
      }
    };

    void syncGuestItems();
  }, [addItemToCart, dispatch, guestItems, isCustomer]);

  return null;
};
