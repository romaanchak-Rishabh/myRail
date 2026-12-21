import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { trainQueryOptions } from "../query/queries/trainQueries";

function Journey() {
    const { trainNumber } = useParams();
    const [searchParams] = useSearchParams();

    const journeyDate = searchParams.get("date");

    const {
        data,
        isPending,
        isError,
        error,
        isFetching
    } = useQuery(
        trainQueryOptions(trainNumber, journeyDate)
    );

    if (!journeyDate) {
        return <p>Journey date is missing.</p>;
    }

    if (isPending) {
        return <p>Loading journey...</p>;
    }

    if (isError) {
        return <p>Unable to load journey: {error.message}</p>;
    }

    if (!data?.stations?.length) {
        return <p>No journey data available.</p>;
    }

    return (
        <main>
            <h1>Journey: {trainNumber}</h1>

            <p>Journey date: {journeyDate}</p>

            {isFetching && <p>Updating train information...</p>}

            {data.status === "yet_to_start" && (
                <p>
                    This train has not started its journey yet.
                    Try changing the start date.
                </p>
            )}

            {data.status === "running" && (
                <p>Train is currently running.</p>
            )}

            {data.status === "completed" && (
                <p>This train has completed its journey.</p>
            )}

            <p>Total stations: {data.stations.length}</p>
        </main>
    );
}

export default Journey;