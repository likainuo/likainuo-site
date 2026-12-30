"use client";

import { useLayoutEffect } from "react";

const SCRIPTS = ["/kainuo/postcard.js"];

/**
 * Client-side React does not execute inline <script> tags, so attach
 * postcard.js to <head> with defer semantics right after mount.
 */
export function BootScripts() {
  useLayoutEffect(() => {
    for (const src of SCRIPTS) {
      if (document.head.querySelector(`script[src="${src}"]`)) continue;
      const el = document.createElement("script");
      el.src = src;
      el.async = false;
      document.head.appendChild(el);
    }
  }, []);
  return null;
}
