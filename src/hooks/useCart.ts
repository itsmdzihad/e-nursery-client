import { useCallback, useMemo } from "react";
import { extractApiErrorMessage } from "@/store/features/auth/authApi";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { ApiProduct, ApiProductSize } from "@/store/features/catalog/productApi";
import {
  useAddItemToCartMutation,
  useClearCartMutation,
  useGetMyCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemQuantityMutation,
} from "@/store/features/cart/cartApi";
import {
  addGuestCartItem,
  clearGuestCart,
  removeGuestCartItem,
  selectGuestCartItems,
  setCartDrawerOpen,
  setLastAddedSizeId,
  updateGuestCartItemQuantity,
} from "@/store/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export interface CartViewItem {
  key: string;
  itemId?: string;
  sizeId: string;
  productId: string;
  productName: string;
  productImage: string;
  sizeName: string;
  price: number;
  stock: number;
  quantity: number;
}

export interface AddToCartArgs {
  product: ApiProduct;
  size?: ApiProductSize | null;
  quantity?: number;
  openDrawer?: boolean;
}

export interface CartActionResult {
  ok: boolean;
  message?: string;
}

export const useCart = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const guestItems = useAppSelector(selectGuestCartItems);

  const isCustomer = Boolean(isAuthenticated && currentUser?.role === "CUSTOMER");

  const {
    data: serverCart,
    isLoading: isLoadingServerCart,
    isFetching: isFetchingServerCart,
  } = useGetMyCartQuery(undefined, { skip: !isCustomer });

  const [addItemToCartMutation, { isLoading: isAddingItem }] =
    useAddItemToCartMutation();
  const [updateQuantityMutation, { isLoading: isUpdatingItem }] =
    useUpdateCartItemQuantityMutation();
  const [removeItemMutation, { isLoading: isRemovingItem }] =
    useRemoveCartItemMutation();
  const [clearCartMutation, { isLoading: isClearingCart }] =
    useClearCartMutation();

  const items: CartViewItem[] = useMemo(() => {
    if (isCustomer) {
      return (serverCart?.items ?? []).map((item) => ({
        key: item.id,
        itemId: item.id,
        sizeId: item.sizeId,
        productId: item.productId,
        productName: item.product.name,
        productImage:
          item.size.images[0] || item.product.images[0] || "",
        sizeName: item.size.name,
        price: item.size.price,
        stock: item.size.quantity,
        quantity: item.quantity,
      }));
    }

    return guestItems.map((item) => ({
      key: item.sizeId,
      sizeId: item.sizeId,
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      sizeName: item.sizeName,
      price: item.price,
      stock: item.stock,
      quantity: item.quantity,
    }));
  }, [isCustomer, serverCart, guestItems]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const addToCart = useCallback(
    async ({
      product,
      size,
      quantity = 1,
      openDrawer = true,
    }: AddToCartArgs): Promise<CartActionResult> => {
      const targetSize =
        size ??
        product.sizes.find((s) => s.quantity > 0) ??
        product.sizes[0];

      if (!targetSize) {
        return {
          ok: false,
          message: "No selectable size variant is configured for this plant yet.",
        };
      }

      if (targetSize.quantity < quantity) {
        return {
          ok: false,
          message: `Only ${targetSize.quantity} available for ${targetSize.name}.`,
        };
      }

      if (isCustomer) {
        try {
          await addItemToCartMutation({
            sizeId: targetSize.id,
            quantity,
          }).unwrap();
          dispatch(setLastAddedSizeId(targetSize.id));
          if (openDrawer) {
            dispatch(setCartDrawerOpen(true));
          }
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            message: extractApiErrorMessage(err, "Unable to add item to basket."),
          };
        }
      }

      dispatch(
        addGuestCartItem({
          sizeId: targetSize.id,
          productId: product.id,
          productName: product.name,
          productImage: targetSize.images[0] || product.images[0] || "",
          categoryName: product.category?.name ?? undefined,
          sizeName: targetSize.name,
          price: targetSize.price,
          stock: targetSize.quantity,
          quantity,
        }),
      );
      if (openDrawer) {
        dispatch(setCartDrawerOpen(true));
      }
      return { ok: true };
    },
    [addItemToCartMutation, dispatch, isCustomer],
  );

  const updateQuantity = useCallback(
    async (
      item: CartViewItem,
      nextQuantity: number,
    ): Promise<CartActionResult> => {
      if (nextQuantity <= 0) {
        if (isCustomer && item.itemId) {
          try {
            await removeItemMutation(item.itemId).unwrap();
            return { ok: true };
          } catch (err) {
            return {
              ok: false,
              message: extractApiErrorMessage(err, "Failed to remove item."),
            };
          }
        }
        dispatch(removeGuestCartItem(item.sizeId));
        return { ok: true };
      }

      if (item.stock > 0 && nextQuantity > item.stock) {
        return {
          ok: false,
          message: `Only ${item.stock} available in stock.`,
        };
      }

      if (isCustomer && item.itemId) {
        try {
          await updateQuantityMutation({
            itemId: item.itemId,
            quantity: nextQuantity,
          }).unwrap();
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            message: extractApiErrorMessage(err, "Failed to update quantity."),
          };
        }
      }

      dispatch(
        updateGuestCartItemQuantity({
          sizeId: item.sizeId,
          quantity: nextQuantity,
        }),
      );
      return { ok: true };
    },
    [dispatch, isCustomer, removeItemMutation, updateQuantityMutation],
  );

  const removeItem = useCallback(
    async (item: CartViewItem): Promise<CartActionResult> => {
      if (isCustomer && item.itemId) {
        try {
          await removeItemMutation(item.itemId).unwrap();
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            message: extractApiErrorMessage(err, "Failed to remove item."),
          };
        }
      }
      dispatch(removeGuestCartItem(item.sizeId));
      return { ok: true };
    },
    [dispatch, isCustomer, removeItemMutation],
  );

  const clearAll = useCallback(async (): Promise<CartActionResult> => {
    if (items.length === 0) return { ok: true };
    if (isCustomer) {
      try {
        await clearCartMutation().unwrap();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          message: extractApiErrorMessage(err, "Failed to clear basket."),
        };
      }
    }
    dispatch(clearGuestCart());
    return { ok: true };
  }, [clearCartMutation, dispatch, isCustomer, items.length]);

  return {
    items,
    totalItems,
    subtotal,
    isCustomer,
    isLoading: isCustomer ? isLoadingServerCart : false,
    isFetching: isCustomer ? isFetchingServerCart : false,
    isMutating:
      isAddingItem || isUpdatingItem || isRemovingItem || isClearingCart,
    addToCart,
    updateQuantity,
    removeItem,
    clearAll,
  };
};
