import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query'
import { trainQueryOptions } from '../query/queries/trainQueries'
import {
    TrainFront,
    Search,
    LoaderCircle
} from "lucide-react";import "./Home.css";

const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getDateOptions = () => {
    const today = new Date();

    return Array.from({ length: 5 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - index);

        const value = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        const formattedDate = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });

        return {
            value,
            label: index === 0
                ? `Today · ${formattedDate}`
                : index === 1
                    ? `Yesterday · ${formattedDate}`
                    : `${index} days ago · ${formattedDate}`
        };
    });
};

function Home() {
    const [trainNumber, setTrainNumber] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [journeyDate, setJourneyDate] = useState(getToday());
    const dateOptions = getDateOptions();

    const navigate = useNavigate();
    const queryClient = useQueryClient()

    const trainSearch = async (e) => {
        e.preventDefault();

        if (!trainNumber.trim()) return;

        setLoading(true);

        try {
            const data = await queryClient.fetchQuery(
                trainQueryOptions(trainNumber, journeyDate)
            );

            if (data.status === "yet_to_start") {
                setError(
                    "This train has not started its journey yet. Try changing the start date."
                );
                return;
            }

            setError("");
            navigate(`/journey/${trainNumber}?date=${journeyDate}`);

        } catch (error) {
            setError(error.message || "Unable to fetch train status.");
        } finally {
            setLoading(false);
        }
    };
        // if (trainNumber && trainNumber.length === 5) {
        //     try {
        //         setLoading(true);

        //         const response = await trainApi(trainNumber);

        //         if (!response.stations.length) {
        //             console.log(`No Train Running on ${trainNumber}`);
        //             return;
        //         }

        //         navigate(`/journey/${trainNumber}`);
        //     } catch (error) {
        //         console.error(error);
        //     } finally {
        //         setLoading(false);
        //     }
        // } else {
        //     console.log("Invalid Train Number");
        // }
    // }

    return (
        <main className="home">
            <section className="home__hero">

                <div className="home__badge">
                    <TrainFront size={16} />
                    <span>myRail</span>
                </div>

                <h1 className="home__title">
                    Your journey. Live.
                </h1>

                <p className="home__description">
                    Stay informed about your train journey with live running
                    status and journey insights.
                </p>

                <form
                    className="home__search"
                    onSubmit={trainSearch}
                >
                    <div className="home__input-wrapper">
                        <TrainFront size={20} />

                        <input
                            type="text"
                            placeholder="Enter train number"
                            value={trainNumber}
                            onChange={(e) => setTrainNumber(e.target.value)}
                            maxLength={5}
                            inputMode="numeric"
                            required
                            aria-label="Train number"
                        />
                    </div>

                    <div className="home__date-field">
                        <label htmlFor="journey-date">
                            Train start date
                        </label>

                        <select
                            id="journey-date"
                            value={journeyDate}
                            onChange={(e) => setJourneyDate(e.target.value)}
                            disabled={loading}
                        >
                            {dateOptions.map((option) => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="home__search-button"
                        disabled={loading || !trainNumber.trim()}
                    >
                        {loading ? (
                            <>
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                                <span>Searching...</span>
                            </>
                        ) : (
                            <>
                                <Search size={18} />
                                <span>Search Train</span>
                            </>
                        )}
                    </button>
                    {/* Error message */}
                    {error && (
                        <p className="home__error" role="alert">
                            {error}
                        </p>
                    )}
                </form>

                <p className="home__hint">
                    Enter your train number to see its live running status.
                </p>

            </section>
        </main>
    );
}

export default Home;