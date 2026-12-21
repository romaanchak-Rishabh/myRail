const trainApi = async (trainNumber, journeyDate) => {
    const response = await fetch(
        `/api/train/${trainNumber}?date=${journeyDate}`
    );

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch train status");
    }

    return response.json();
};

export default trainApi;