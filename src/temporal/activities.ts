
import { HotelOffer } from "../types/hotel";
import { redisClient, connectRedis } from "../redis/client";

const SUPPLIER_BASE_URL =
    process.env.SUPPLIER_BASE_URL || "http://localhost:3000";

// Fetch hotels from Supplier A
export async function fetchSupplierA(city: string): Promise<HotelOffer[]> {
    const response = await fetch(
        `${SUPPLIER_BASE_URL}/supplierA/hotels?city=${encodeURIComponent(city)}`,
        { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
        throw new Error("Supplier A request failed");
    }

    const hotels = await response.json() as HotelOffer[];

    return hotels.map(hotel => ({
        name: hotel.name,
        price: hotel.price,
        commissionPct: hotel.commissionPct,
        supplier: "Supplier A"
    }));
}

// Fetch hotels from Supplier B
export async function fetchSupplierB(city: string): Promise<HotelOffer[]> {
    const response = await fetch(
        `${SUPPLIER_BASE_URL}/supplierB/hotels?city=${encodeURIComponent(city)}`,
        { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
        throw new Error("Supplier B request failed");
    }

    const hotels = await response.json() as HotelOffer[];

    return hotels.map(hotel => ({
        name: hotel.name,
        price: hotel.price,
        commissionPct: hotel.commissionPct,
        supplier: "Supplier B"
    }));
}

// Save hotel results in Redis
export async function saveHotelsToRedis(
    city: string,
    hotels: HotelOffer[]
): Promise<void> {
    await connectRedis();

    await redisClient.set(
        `hotels:${city}`,
        JSON.stringify(hotels)
    );

    console.log(`Saved hotels for ${city} in Redis`);
}
