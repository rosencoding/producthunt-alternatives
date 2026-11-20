/**
 * GeckoStats web analytics. The script stores nothing on the visitor's device:
 * it holds the identity the collector handed back in memory for the page, so
 * the two ids below are readable in the browser at click time and nowhere
 * else. A payment that carries them is joined to the visit that produced it.
 */
export const GECKOSTATS_WEBSITE_ID = "4s0o47686c3e340o";

/**
 * The query parameters a cross-domain checkout needs in order to be credited
 * to this site's visit. Empty when the script is blocked or has not loaded
 * yet, which is the ordinary case to fall back from rather than guard against.
 */
export function attributionParams(): Record<string, string> {
    const attribution = window.geckostats?.attribution?.();
    if (!attribution?.ml_visitor_id) return {};
    const params: Record<string, string> = {
        ml_visitor_id: attribution.ml_visitor_id,
        // The payment is created on launchdirectories.com, whose provider may
        // send the same event to more than one GeckoStats website; this names
        // ours so it is placed here.
        ml_site_id: GECKOSTATS_WEBSITE_ID,
    };
    if (attribution.ml_session_id) params.ml_session_id = attribution.ml_session_id;
    return params;
}
