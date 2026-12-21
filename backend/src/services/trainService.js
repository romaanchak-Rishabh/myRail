// import railwayAPI from "../providers/railwayApi.js"
// import ApiError from "../utils/apiErrors.js"

// const trainService = async (trainNumber) => {
//     const response = await railwayAPI.get(`/train-running-status/${trainNumber}`);
//     console.log(response.data)
//     return response.data;
// }

// export default trainService


import erailTrainScraper from '../scraper/erailTrainScraper.js';
import ApiError from "../utils/apiErrors.js";
import cache from '../cache/cacheService.js';

const trainService = async (trainNumber, journeyDate) => {
    try {
        const cacheKey = `train:${trainNumber}:${journeyDate}`;

        const cachedTrain = cache.get(cacheKey);

        if (cachedTrain) {
            console.log("Live Train Cache Available");
            return cachedTrain;
        }

        const trainDetails = await erailTrainScraper(
            trainNumber,
            journeyDate
        );

        console.log("Live Train Cache Not Available");

        cache.set(cacheKey, trainDetails, 60 * 1000);

        return trainDetails;

    } catch (error) {
        throw new ApiError(500, error.message);
    }
};

export default trainService;