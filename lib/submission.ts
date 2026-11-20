/** Where the submission service takes payment, off this site. */
export const SUBMISSION_HOST = "launchdirectories.com";

export function submissionUrl(placement: string) {
    const url = new URL(`https://${SUBMISSION_HOST}/submit`);
    url.searchParams.set("utm_source", "producthuntalternatives.com");
    url.searchParams.set("utm_medium", "referral");
    url.searchParams.set("utm_campaign", "directory_submission");
    url.searchParams.set("utm_content", placement);
    return url.toString();
}
