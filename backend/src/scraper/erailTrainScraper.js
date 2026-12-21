import { chromium } from "playwright";
import erailParser from "../parser/erailParser.js";

const formatErailDate = (date) => {
    const [year, month, day] = date.split("-");

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return `${day}-${monthNames[Number(month) - 1]}-${year}`;
};

const erailTrainScraper = async (trainNumber, journeyDate) => {
    const browser = await chromium.launch({
        headless: true
    });

    try {
        const page = await browser.newPage();

        const erailDate = formatErailDate(journeyDate);

        await page.goto(
            `https://erail.in/train-running-status/${trainNumber}?date=${erailDate}`,
            {
                waitUntil: "networkidle",
                timeout: 30000
            }
        );

        await page.waitForSelector(".ls-route", {
            timeout: 15000
        });

        const title = await page.title();

        const result = await erailParser(page);

        return {
            title,
            trainNumber,
            journeyDate,
            ...result
        };
    } finally {
        await browser.close();
    }
};

export default erailTrainScraper;