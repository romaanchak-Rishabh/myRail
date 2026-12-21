import { Router } from "express";
import validateTrain from "../middleware/validateTrain.js";
import validateJourneyDate from "../middleware/validateJourneyDate.js";
import trainController from "../middleware/trainController.js";

const router = Router();

router.get(
    "/:trainNumber",
    validateTrain,
    validateJourneyDate,
    trainController
);

export default router;