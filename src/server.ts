import express from "express";
import { supplierAHotels } from "./suppliers/supplierA";
import { supplierBHotels } from "./suppliers/supplierB";
import { getTemporalClient } from "./temporal/client";
import { connectRedis } from "./redis/client";
import { getHotelsByPrice } from "./redis/hotelRepository";

const app = express(); //Creates our application

app.use(express.json()); //Allows Express to read JSON request bodies

// API endpoint
app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Hotel Offer Orchestrator is running"
    });
});

// Supplier A API
app.get("/supplierA/hotels", (req, res) => {
    const city = String(req.query.city || "").toLowerCase();

    const hotels = supplierAHotels.filter(
        hotel => hotel.city === city
    );

    res.json(hotels);
});

// Supplier B API
app.get("/supplierB/hotels", (req, res) => {
    const city = String(req.query.city || "").toLowerCase();

    const hotels = supplierBHotels.filter(
        hotel => hotel.city === city
    );

    res.json(hotels);
});

const PORT = 3000; //Starts the server on port 3000

async function startServer() {
    await connectRedis();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

startServer();

// Main Hotel Search API
app.get("/api/hotels", async (req, res) => {
    try {
        const city = String(req.query.city || "").toLowerCase();

        const minPrice = req.query.minPrice !== undefined
            ? Number(req.query.minPrice)
            : undefined;

        const maxPrice = req.query.maxPrice !== undefined
            ? Number(req.query.maxPrice)
            : undefined;

        if (!city) {
            res.status(400).json({ error: "City is required" });
            return;
        }

        if (
            (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
            (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
            (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
        ) {
            res.status(400).json({ error: "Invalid price range" });
            return;
        }

        // Connect to Temporal
        const client = await getTemporalClient();

        // Fetch and save the latest hotel results
        await client.workflow.execute("hotelWorkflow", {
            taskQueue: "hotel-task-queue",
            workflowId: `hotel-search-${city}-${Date.now()}`,
            args: [city]
        });

        // Filter hotels directly inside Redis
        const hotels = await getHotelsByPrice(
            city,
            minPrice,
            maxPrice
        );

        res.json(hotels);

    } catch (error) {
        console.error("Hotel search failed:", error);

        res.status(500).json({
            error: "Failed to fetch hotel offers"
        });
    }
});