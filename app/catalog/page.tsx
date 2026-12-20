import type { Metadata } from "next";
import CatalogView from "@/components/postcard/CatalogView";
import "./catalog.css";

export const metadata: Metadata = {
  title: "Catalog · Kainuo Li",
  description:
    "An ongoing index of projects, interactive economics & data labs, coursework, and short notes by Kainuo Li.",
  alternates: { canonical: "https://likainuo.com/catalog" },
};

export default function CatalogPage() {
  return <CatalogView />;
}
