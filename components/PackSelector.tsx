"use client";

import { useCallback, useState } from "react";
import { PACKS, type Pack } from "@/lib/products";
import { useCart, type CartItem } from "@/lib/cart";
import { NotifyMeButton } from "@/components/NotifyMeButton";
import { ShoppingCart, Check } from "lucide-react";
import { noMoreOrders } from "@/lib/orderAvailability";

type Props = {
  item: Omit<CartItem, "quantity" | "price" | "productId">;
};

export function PackSelector({ item }: Props) {
  const { addItem } = useCart();
  const [selected, setSelected] = useState<Pack>(PACKS[0]);
  const [added, setAdded] = useState(false);

  const handleAdd = useCallback(() => {
    void addItem({
      ...item,
      id: `${item.id}-${selected.cans}`,
      productId: item.id,
      price: selected.total,
      packLabel: selected.label,
      cans: selected.cans,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }, [addItem, item, selected]);

  return (
    <div className="packSelector">
      {/* Pack size grid */}
      <div className="packGrid" role="radiogroup" aria-label="Choose a pack size">
        {PACKS.map((pack) => {
          const active = pack.cans === selected.cans;
          return (
            <button
              key={pack.cans}
              role="radio"
              aria-checked={active}
              className={`packOption ${active ? "packOptionActive" : ""}`}
              onClick={() => setSelected(pack)}
              id={`pack-${item.id}-${pack.cans}`}
              style={{ "--accent": item.accent } as React.CSSProperties}
            >
              <span className="packCans">{pack.label}</span>
              <span className="packPrice">₹{pack.total.toLocaleString("en-IN")}</span>
              {pack.badge && (
                <span className="packBadge">{pack.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Summary row + CTA */}
      <div className="packSummary">
        <div className="packSummaryInfo">
          <span className="packSummaryTotal">₹{selected.total.toLocaleString("en-IN")}</span>
          {selected.cans > 1 && (
            <span className="packSummaryPerCan">₹{selected.perCan}/can</span>
          )}
        </div>
        {noMoreOrders ? (
          <NotifyMeButton
            productId={item.id}
            productName={item.name}
            accent={item.accent}
            packLabel={selected.label}
            className="packAddBtn"
          />
        ) : (
          <button
            className={`addToCartBtn packAddBtn ${added ? "addToCartBtnAdded" : ""}`}
            type="button"
            onClick={handleAdd}
            style={{ "--accent": item.accent } as React.CSSProperties}
            aria-label={`Add ${selected.label} of ${item.name} to cart`}
            id={`add-to-cart-${item.id}`}
          >
            {added ? (
              <><Check size={15} aria-hidden="true" /> Added!</>
            ) : (
              <><ShoppingCart size={15} aria-hidden="true" /> Add to cart</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
