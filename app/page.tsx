import { preload } from "react-dom";
import "./v2/v2.css";
import V2Experience from "./v2/V2Experience";

export default function Home() {
  preload("/kainuo/v2/beat-0.webp?v=10", {
    as: "image",
    type: "image/webp",
    fetchPriority: "high",
  });
  return <V2Experience />;
}
