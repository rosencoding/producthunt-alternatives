"use client";

import { useEffect } from "react";
import { attributionParams } from "@/lib/geckostats";
import { SUBMISSION_HOST } from "@/lib/submission";

/**
 * Nothing is bought on this site: the submission service takes payment on
 * launchdirectories.com, so the GeckoStats visitor and session ids have to
 * cross the domain boundary inside the link. The script only tags links that
 * point at a payment provider it recognises, and it keeps the identity in
 * memory rather than in a cookie, so the ids can only be attached at click
 * time. One delegated listener covers every placement, including the ones
 * rendered by server components, and leaves the link untouched when the
 * script is blocked.
 */
export default function SubmissionAttribution() {
    useEffect(() => {
        function tag(event: MouseEvent) {
            const link = (event.target as Element | null)?.closest?.("a[href]");
            if (!(link instanceof HTMLAnchorElement)) return;
            if (
                link.hostname !== SUBMISSION_HOST &&
                !link.hostname.endsWith(`.${SUBMISSION_HOST}`)
            ) {
                return;
            }
            const params = attributionParams();
            if (Object.keys(params).length === 0) return;
            const url = new URL(link.href);
            for (const [key, value] of Object.entries(params)) {
                url.searchParams.set(key, value);
            }
            link.href = url.toString();
        }
        // Capture, and auxclick as well as click, so a middle-click that opens
        // the checkout in a new tab is tagged like any other.
        document.addEventListener("click", tag, true);
        document.addEventListener("auxclick", tag, true);
        return () => {
            document.removeEventListener("click", tag, true);
            document.removeEventListener("auxclick", tag, true);
        };
    }, []);
    return null;
}
