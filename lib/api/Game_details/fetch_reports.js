import { BACKEND_API_URL } from "../../../config_base_url";

/**
 * Fetches all details for a single game, including all its reports.
 * @param {string} name - The name of the game to fetch.
 */
export async function getGameDetailsByName(name) {
    try {
        // This creates a URL like: .../api/games/details?name=Roblox
        const url = `${BACKEND_API_URL}/getReports/details?name=${encodeURIComponent(name)}`;
        console.log("🌍 Fetching game details from:", url);

        // Uses a GET request by default, just like fetchGames
        const res = await fetch(url);

        const data = await res.json();

        // --- START CORRECTION ---
        const gameName = (data && data.game) ? data.game.name : 'Unknown';
        console.log("✅ Loaded game details for:", gameName);

        // Return the full data object, which contains the nested 'game' object
        return data;
        // --- END CORRECTION ---



    } catch (err) {
        console.error("❌ API getGameDetailsByName error:", err.message, err);
        throw err;
    }
}