
import { proxyActivities } from "@temporalio/workflow";
import * as activities from "./activities";

const { fetchSupplierA
    , fetchSupplierB
    , saveHotelsToRedis } = proxyActivities<typeof activities>({
        startToCloseTimeout: "10 seconds",
        retry: {
            maximumAttempts: 2
        }
    });

export async function hotelWorkflow(city: string) {

    // Call both suppliers in parallel
    const [supplierAResults, supplierBResults] =
        await Promise.all([
            fetchSupplierA(city),
            fetchSupplierB(city)
        ]);

    // Combine both supplier responses
    const allHotels = [
        ...supplierAResults,
        ...supplierBResults
    ];

    // Remove duplicates and keep the cheapest offer
    const hotelMap = new Map();

    for (const hotel of allHotels) {
        const key = hotel.name.trim().toLowerCase();

        const existingHotel = hotelMap.get(key);

        if (!existingHotel || hotel.price < existingHotel.price) {
            hotelMap.set(key, hotel);
        }
    }

    const finalHotels = Array.from(hotelMap.values());

    // Save results in Redis
    await saveHotelsToRedis(city, finalHotels);

    // Return results
    return finalHotels;
}
