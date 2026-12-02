"use client";

import { useCallback, useState } from "react";
import { useCart, type CartItem } from "@/lib/cart";
import { NotifyMeButton } from "@/components/NotifyMeButton";
import { ShoppingCart, Check } from "lucide-react";
import { noMoreOrders } from "@/lib/orderAvailability";

type Props = {
  item: Omit<CartItem, "quantity">;
};

export function AddToCartButton({ item }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = useCallback(() => {
    void addItem(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }, [addItem, item]);

  if (!noMoreOrders) {
    return (
      <button
        className={`addToCartBtn ${added ? "addToCartBtnAdded" : ""}`}
        type="button"
        onClick={handleClick}
        style={{ "--accent": item.accent } as React.CSSProperties}
        aria-label={`Add ${item.name} to cart`}
        id={`add-to-cart-${item.id}`}
      >
        {added ? (
          <><Check size={15} aria-hidden="true" /> Added!</>
        ) : (
          <><ShoppingCart size={15} aria-hidden="true" /> Add to cart</>
        )}
      </button>
    );
  }

  return (
    <NotifyMeButton
      productId={item.productId}
      productName={item.name}
      accent={item.accent}
      packLabel={item.packLabel}
    />
  );
}
