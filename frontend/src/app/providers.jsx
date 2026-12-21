import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { QueryClientProvider } from '@tanstack/react-query'
import queryClient from "../query/queryClient";

export default function Providers() {
    return (
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    )
}