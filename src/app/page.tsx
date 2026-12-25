import type { Metadata } from "next";
import { Redirect } from "@/components/sites/sabseg/Redirect";

export const metadata: Metadata = { robots: { index: false, follow: true }, alternates: { canonical: "/es/" } };
export default function Root() { return <Redirect to="/es" />; }
