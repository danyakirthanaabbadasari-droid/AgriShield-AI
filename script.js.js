async function startAnalysis() {

    if (!selectedImage) {
        alert("Please upload a crop image first.");
        return;
    }

    analyzeBtn.disabled = true;
    resultCard.classList.remove("show");
    loading.classList.add("show");

    try {

        const formData = new FormData();

        // Flask expects the field name "image"
        formData.append("image", selectedImage);

        const response = await fetch(
            "http://127.0.0.1:5000/predict",
            {
                method: "POST",
                body: formData
            }
        );

        if (!response.ok) {
            throw new Error(
                `Server error: ${response.status}`
            );
        }

        const data = await response.json();

        console.log("AgriShield AI Response:", data);

        if (data.error) {
            throw new Error(data.error);
        }

        const prediction = {
            crop: "Crop",

            disease: data.disease || "Unknown",

            confidence: parseFloat(
                String(data.confidence).replace("%", "")
            ) || 0,

            severity:
                data.severity || "Needs Attention",

            recommendation:
                data.recommendation ||
                "Please inspect the affected crop carefully and follow appropriate agricultural practices."
        };

        showResult(prediction);

    } catch (error) {

        console.error(
            "AgriShield connection error:",
            error
        );

        alert(
            "Unable to connect to AgriShield AI backend.\n\n" +
            "Please make sure the Flask server is running."
        );

    } finally {

        loading.classList.remove("show");
        analyzeBtn.disabled = false;
    }
}