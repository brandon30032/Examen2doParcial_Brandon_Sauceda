import { NextResponse } from "next/server";
import { getProductAnalytics } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const analytics = getProductAnalytics();
    return NextResponse.json(analytics);
  } catch {
    return NextResponse.json(
      { message: "No fue posible procesar el archivo de productos." },
      { status: 500 }
    );
  }
}
