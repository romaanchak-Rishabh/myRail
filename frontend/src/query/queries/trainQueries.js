import trainApi from "../../api/trainApi";

export const trainKeys = {
    all: ["trains"],

    detail: (trainNumber, journeyDate) => [
        ...trainKeys.all,
        "detail",
        trainNumber,
        journeyDate
    ]
};

export const trainQueryOptions = (trainNumber, journeyDate) => ({
    queryKey: trainKeys.detail(trainNumber, journeyDate),
    queryFn: () => trainApi(trainNumber, journeyDate),
    staleTime: 30 * 1000,
    enabled: Boolean(trainNumber && journeyDate)
});