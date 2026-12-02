/**
 * Set NEXT_PUBLIC_NO_MORE_ORDERS=true to pause ordering and enable the waitlist.
 * The NEXT_PUBLIC_ prefix makes the same flag available to the storefront UI and
 * server routes. Redeploy after changing it in AWS so the client bundle updates.
 */
export const noMoreOrders = process.env.NEXT_PUBLIC_NO_MORE_ORDERS === "true";
