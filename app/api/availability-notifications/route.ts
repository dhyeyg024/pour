import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PRODUCT_MAP } from "@/lib/products";
import { noMoreOrders } from "@/lib/orderAvailability";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    if (!noMoreOrders) {
      return NextResponse.json({ error: "Orders are currently available." }, { status: 409 });
    }

    const session = await auth();
    const body = await request.json();
    const productId = String(body.productId ?? "");
    const packLabel = String(body.packLabel ?? "1 Can");
    const sessionEmail = session?.user?.email?.trim().toLowerCase();
    const email = (sessionEmail ?? String(body.email ?? "").trim().toLowerCase());

    if (!PRODUCT_MAP.has(productId)) {
      return NextResponse.json({ error: "Unknown product." }, { status: 400 });
    }

    if (!emailPattern.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await db.availabilityNotification.upsert({
      where: {
        email_productId_packLabel: { email, productId, packLabel },
      },
      update: {
        userId: session?.user?.id ?? undefined,
      },
      create: {
        email,
        productId,
        packLabel,
        userId: session?.user?.id,
      },
    });

    return NextResponse.json({ success: true, email });
  } catch (error) {
    console.error("Availability notification error:", error);
    return NextResponse.json(
      { error: "We couldn't save your request. Please try again." },
      { status: 500 }
    );
  }
}
