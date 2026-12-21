const getTodayIST = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
};

const validateJourneyDate = (req, res, next) => {
    const date = req.query.date || getTodayIST();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
            message: "Date must be in YYYY-MM-DD format."
        });
    }

    const selectedDate = new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate.toISOString().slice(0, 10) !== date
    ) {
        return res.status(400).json({
            message: "Invalid journey date."
        });
    }

    const today = getTodayIST();
    const todayUTC = new Date(`${today}T00:00:00Z`).getTime();
    const selectedUTC = selectedDate.getTime();

    const minimumDate = todayUTC - 4 * 24 * 60 * 60 * 1000;

    if (selectedUTC < minimumDate || selectedUTC > todayUTC) {
        return res.status(400).json({
            message: "Journey date must be within the last five days."
        });
    }

    // Store the resolved date for the controller.
    req.journeyDate = date;

    next();
};

export default validateJourneyDate;