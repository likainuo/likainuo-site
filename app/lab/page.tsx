import type { Metadata } from "next";
import PricingLab from "@/components/postcard/PricingLab";
import "./lab.css";

export const metadata: Metadata = {
  title: "Pricing & Markets Lab · Kainuo Li",
  description:
    "An interactive economics and data notebook exploring why identical digital goods cost vastly different amounts across countries.",
  alternates: { canonical: "https://likainuo.com/lab" },
};

export default function LabPage() {
  return <PricingLab />;
}
