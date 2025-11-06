import { BACKEND_API_URL } from "../../../config_base_url";

export async function submitReport({
    selectedGame,
    selectedPlatform,
    description,
    agreedToTerms,
    selectedImage,
    selectedCategories,
    selectedDate,
}) {
    const formData = new FormData();
    formData.append("game", selectedGame);
    formData.append("platform", selectedPlatform);
    formData.append("description", description);
    formData.append("agreedToTerms", agreedToTerms ? "true" : "false");

    if (selectedDate) {
        const dateStr = selectedDate instanceof Date
            ? selectedDate.toISOString().split('T')[0]
            : selectedDate;
        formData.append("selectedDate", dateStr);
    }

    if (selectedCategories && selectedCategories.length > 0) {
        formData.append("categories", JSON.stringify(selectedCategories));
    }

    if (selectedImage) {
        formData.append("screenshot", {
            uri: selectedImage.uri,
            name: selectedImage.fileName || "screenshot.jpg",
            type: selectedImage.type || "image/jpeg",
        });
    }

    try {
        const res = await fetch(`${BACKEND_API_URL}/sendReport`, {
            method: "POST",
            body: formData,
        });

        if (!res.ok) throw new Error(`Failed to submit report: ${res.status}`);
        const data = await res.json();
        console.log("✅ Report submitted successfully:", data);
        return data;
    } catch (err) {
        console.error("❌ submitReport error:", err);
        throw err;
    }
}
