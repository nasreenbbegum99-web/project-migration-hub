import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/**
 * The address the site is being opened from, such as https://example.com.
 * Used only for links to files the site serves itself (the sharing picture), which messaging apps need in full.
 */
export const getSiteOrigin = createIsomorphicFn()
  .server(() => {
    const request = getRequest();
    const url = new URL(request.url);
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
    const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    return `${local ? "http" : "https"}://${host}`;
  })
  .client(() => window.location.origin);
