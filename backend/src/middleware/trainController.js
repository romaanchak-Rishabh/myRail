import trainService from "../services/trainService.js";

const trainController = async (req, res, next) => {
    try {
        const { trainNumber } = req.params;
        const journeyDate = req.journeyDate;

        const result = await trainService(
            trainNumber,
            journeyDate
        );

        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export default trainController;