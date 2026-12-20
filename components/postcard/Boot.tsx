"use client";

import { useLayoutEffect } from "react";

const SCRIPTS = ["/kainuo/postcard.js"];

/**
 * React 的客户端渲染不会执行 <script>，所以在 hydration 之前用原生 DOM 把
 * postcard.js 插进 <head>（defer 语义）：HTML 一解析完就执行，和静态页一致。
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
