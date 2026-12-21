import trainApi from "../../api/trainApi";

export const trainKeys = {
    all: ['trains'],

    detail: (trainNumber) => [
        ...trainKeys.all,
        'detail',
        trainNumber,
    ],
}

export const trainQueryOptions = (trainNumber) => ({
    queryKey: trainKeys.detail(trainNumber),
    queryFn: () => trainApi(trainNumber),
    staleTime: 30 * 1000,
})