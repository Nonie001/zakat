import { NextResponse } from "next/server";

// Fallback gold price (THB per gram) if APIs are unavailable
const FALLBACK_PRICE_THB_PER_GRAM = 4200;

export async function GET() {
  try {
    // metals.live returns prices in USD per troy oz
    const goldRes = await fetch("https://metals.live/api/spot/gold", {
      next: { revalidate: 3600 }, // cache 1 hour
    });

    if (!goldRes.ok) throw new Error("metals.live unavailable");

    const goldData = await goldRes.json();
    // metals.live returns e.g. [{ price: 2350.5 }]
    const priceUsdPerOz: number =
      Array.isArray(goldData) ? goldData[0]?.price : goldData?.price;

    if (!priceUsdPerOz) throw new Error("Invalid gold price data");

    // Get USD → THB exchange rate
    let usdToThb = 34; // fallback
    try {
      const fxRes = await fetch(
        "https://open.er-api.com/v6/latest/USD",
        { next: { revalidate: 3600 } }
      );
      if (fxRes.ok) {
        const fxData = await fxRes.json();
        usdToThb = fxData?.rates?.THB ?? 34;
      }
    } catch {
      // use fallback exchange rate
    }

    // 1 troy oz = 31.1035 grams
    const priceThbPerGram =
      Math.round(((priceUsdPerOz * usdToThb) / 31.1035) * 100) / 100;

    return NextResponse.json({
      pricePerGram: priceThbPerGram,
      priceUsdPerOz,
      usdToThb,
      updatedAt: new Date().toISOString(),
      source: "metals.live + open.er-api.com",
    });
  } catch {
    return NextResponse.json({
      pricePerGram: FALLBACK_PRICE_THB_PER_GRAM,
      updatedAt: new Date().toISOString(),
      source: "fallback",
      error: "Could not fetch live price, using fallback",
    });
  }
}
