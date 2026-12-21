/**
 * Starter train suggestions used to populate the search combobox before the
 * user has recent or saved journeys. Actual live status always comes from the
 * existing `/api/train/:trainNumber` endpoint.
 */
export const KNOWN_TRAINS = [
    {
        number: '12951',
        name: 'Mumbai Rajdhani',
        origin: 'Mumbai Central',
        destination: 'New Delhi',
    },
    {
        number: '12952',
        name: 'Mumbai Rajdhani',
        origin: 'New Delhi',
        destination: 'Mumbai Central',
    },
    {
        number: '12953',
        name: 'August Kranti Rajdhani',
        origin: 'Mumbai Central',
        destination: 'Hazrat Nizamuddin',
    },
]

export const findKnownTrain = (trainNumber) =>
    KNOWN_TRAINS.find((train) => train.number === trainNumber) || null
