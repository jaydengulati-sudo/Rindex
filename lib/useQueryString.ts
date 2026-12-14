"use client";

/*
  Read and write the page's query string (?track=finance...) without a
  server round trip. Filters update instantly, the URL stays shareable,
  and Back/Forward keep working.

  On the server (and during the first render in the browser) the query
  string is treated as empty, so the page can be pre-rendered as plain
  HTML showing every club. The browser then switches to the real URL.
*/
import { useCallback, useSyncExternalStore } from "react";

const EVENT = "rindex:querychange";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => "";

export function useQueryString(): [string, (query: string) => void] {
  const search = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setQuery = useCallback((query: string) => {
    const url = window.location.pathname + (query ? `?${query}` : "") + window.location.hash;
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [search, setQuery];
}
