import { redisClient } from "./client";

export async function getHotelsByPrice(
    city: string,
    minPrice?: number,
    maxPrice?: number
) {

    const luaScript = `
        local hotels = cjson.decode(redis.call("GET", KEYS[1]))
        local result = {}

        for _, hotel in ipairs(hotels) do
            local matchesMin = ARGV[1] == "" or hotel.price >= tonumber(ARGV[1])
            local matchesMax = ARGV[2] == "" or hotel.price <= tonumber(ARGV[2])

            if matchesMin and matchesMax then
                table.insert(result, hotel)
            end
        end

        if #result == 0 then
            return "[]"
        end

        return cjson.encode(result)
    `;

    const result = await redisClient.eval(luaScript, {
        keys: [`hotels:${city}`],
        arguments: [
            minPrice !== undefined ? String(minPrice) : "",
            maxPrice !== undefined ? String(maxPrice) : ""
        ]
    });

    return JSON.parse(result as string);
}