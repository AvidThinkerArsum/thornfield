"use client";

import ReactDOM from "react-dom";
import { site } from "@/lib/site";

/**
 * Resource hints for the first screen: open the connection to the photo host straight away,
 * and fetch the barn photo first (with the same CORS mode the hero's <img> uses, so the one
 * download serves the photo, its grades and the sky mask).
 */
export function Preload() {
  ReactDOM.preconnect("https://images.pexels.com", { crossOrigin: "anonymous" });
  ReactDOM.preload(site.photos.hero.src, { as: "image", crossOrigin: "anonymous", fetchPriority: "high" });
  return null;
}
