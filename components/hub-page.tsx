import Link from "next/link";
import type { Metadata } from "next";
import PageShell from "@/components/page-shell";
import DirectoryTable from "@/components/directory-table";
import { SITE_URL, DATA_UPDATED, findHub, type Hub } from "@/lib/hubs";
import { dofollowCount, directoryCount, outboundRel } from "@/lib/directories";

export function hubMetadata(slug: string): Metadata {
    const h = findHub(slug)!;
    return {
        title: { absolute: h.title },
        description: h.description,
        alternates: {
            canonical: `/${slug}`,
            types: { "text/markdown": `/${slug}.md` },
        },
        openGraph: {
            title: h.title,
            description: h.description,
            url: `${SITE_URL}/${slug}`,
            siteName: "Product Hunt Alternatives",
            type: "article",
            images: [{ url: "/og.png", width: 1200, height: 630 }],
        },
        twitter: {
            card: "summary_large_image",
            title: h.title,
            description: h.description,
            images: ["/og.png"],
        },
    };
}

/**
 * A submission order derived from the hub's own measured Domain Ratings.
 * Competing lists talk about "tiers" using copied DA figures; these are
 * computed from the rows on the page, so the counts always match the table.
 */
function submissionTiers(hub: Hub) {
    const tier = (min: number, max: number) =>
        hub.items.filter((d) => d.dr >= min && d.dr <= max);

    return [
        {
            name: "Start here",
            range: "DR 60 and above",
            items: tier(60, 100),
            advice:
                "Highest authority and the slowest to review. Submit these first so the approval clock starts early, and write the description by hand.",
        },
        {
            name: "Then these",
            range: "DR 40 to 59",
            items: tier(40, 59),
            advice:
                "The best ratio of authority to effort. Most approve within a couple of weeks and several send real referral traffic, not just a link.",
        },
        {
            name: "Fill in with",
            range: "DR 20 to 39",
            items: tier(20, 39),
            advice:
                "Fast approvals and niche audiences. Worth doing in a batch once the tiers above are submitted, but they will not move rankings alone.",
        },
        {
            name: "Skip unless relevant",
            range: "Below DR 20",
            items: tier(0, 19),
            advice:
                "Low authority. Only submit where the audience genuinely matches your product, otherwise the time is better spent elsewhere.",
        },
    ].filter((t) => t.items.length > 0);
}

function hubFaq(hub: Hub) {
    const dofollow = hub.items.filter((d) => d.dofollow === true).length;
    const free = hub.items.filter((d) => d.pricing === "Free").length;
    const top = hub.items[0];
    const label = hub.h1.replace(/^\d+\s+/, "").toLowerCase();

    if (hub.slug === "ai-tool-directories") {
        const unverifiedPricing = hub.items.length - hub.items.filter((d) => d.pricing).length;
        return [
            {
                q: "Are these AI directories free to submit to?",
                a: `Pricing is recorded for ${free} of ${hub.items.length} listings, and both are marked free. Pricing for the other ${unverifiedPricing} has not been verified, so check each site's current submission terms.`,
            },
            {
                q: "Which AI directories have editorial notes?",
                a: "There's An AI For That and Future Tools have hand-reviewed profile notes on this site. The remaining entries appear in the dataset without an editorial profile; inclusion does not confirm that submissions are currently open.",
            },
            {
                q: "Are the listed links dofollow?",
                a: `The dataset records ${dofollow} dofollow and ${hub.items.length - dofollow} nofollow links as checked. Link attributes and submission policies can change, so verify them on the destination before submitting.`,
            },
            {
                q: "Does a high Domain Rating mean more traffic or acceptance?",
                a: "No. Domain Rating is a third-party link metric. It does not measure visits, relevance to your product, listing quality, or the chance that a submission will be accepted.",
            },
        ];
    }

    return [
        {
            q: `How many ${label} are there?`,
            a: `This list tracks ${hub.items.length}, each verified to return a live response. ${dofollow} of them give dofollow links that pass authority to your site; the rest are nofollow or unverified.`,
        },
        {
            q: `Which has the highest Domain Rating?`,
            a: top
                ? `${top.name} (${top.domain}) at Domain Rating ${top.dr}. Domain Rating here comes from the Ahrefs free Domain Rating API on a 0-100 scale, queried per domain and dated, rather than copied undated from other directory lists.`
                : `No entries are currently listed.`,
        },
        {
            q: `Should I submit to all of them?`,
            a: `No. Submitting to every directory on a list is the exact pattern search engines learned to discount. Pick the ones genuinely relevant to your product, start with the highest Domain Rating dofollow entries, and write a unique description for each.`,
        },
        {
            q: `Are these free to submit to?`,
            a: free > 0
                ? `${free} are marked free to submit. Many others accept free listings but charge for faster review or a featured slot, and some require a badge on your site in exchange for a free listing.`
                : `Pricing varies. Many accept free listings but charge for faster review or a featured slot; check each directory's submission page.`,
        },
    ];
}

function HubJsonLd({ hub }: { hub: Hub }) {
    const graph = [
        {
            "@type": "Organization",
            "@id": `${SITE_URL}/#org`,
            name: "Product Hunt Alternatives",
            url: SITE_URL,
            logo: `${SITE_URL}/logo.svg`,
            sameAs: [
                "https://github.com/krasun/producthuntalternatives",
                "https://launchdirectories.com",
            ],
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Product Hunt Alternatives",
                    item: SITE_URL,
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: hub.h1,
                    item: `${SITE_URL}/${hub.slug}`,
                },
            ],
        },
        {
            "@type": "CollectionPage",
            "@id": `${SITE_URL}/${hub.slug}#webpage`,
            url: `${SITE_URL}/${hub.slug}`,
            name: hub.h1,
            description: hub.description,
            datePublished: DATA_UPDATED,
            dateModified: DATA_UPDATED,
            publisher: { "@id": `${SITE_URL}/#org` },
            isPartOf: { "@id": `${SITE_URL}/#website` },
        },
        {
            "@type": "ItemList",
            name: hub.h1,
            description: hub.description,
            numberOfItems: hub.items.length,
            itemListElement: hub.items.slice(0, 100).map((d, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: d.name,
                url: d.url,
            })),
        },
        {
            "@type": "FAQPage",
            mainEntity: hubFaq(hub).map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: SITE_URL,
            name: "Product Hunt Alternatives",
            publisher: { "@id": `${SITE_URL}/#org` },
        },
        {
            "@type": "Dataset",
            name: "Product Hunt Alternatives directory database",
            description:
                "Directories, launch platforms, and communities that accept product submissions, with measured Domain Rating and dofollow status.",
            url: `${SITE_URL}/directory-submission-sites`,
            license: "https://creativecommons.org/licenses/by/4.0/",
            isAccessibleForFree: true,
            creator: { "@id": `${SITE_URL}/#org` },
            dateModified: DATA_UPDATED,
            distribution: [
                {
                    "@type": "DataDownload",
                    encodingFormat: "application/json",
                    contentUrl: `${SITE_URL}/directories.json`,
                },
                {
                    "@type": "DataDownload",
                    encodingFormat: "text/markdown",
                    contentUrl: `${SITE_URL}/${hub.slug}.md`,
                },
            ],
        },
    ];

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
            }}
        />
    );
}

export default function HubPage({ slug }: { slug: string }) {
    const hub = findHub(slug)!;
    const dofollow = hub.items.filter((d) => d.dofollow === true).length;
    const topDr = hub.items[0]?.dr ?? 0;
    const isAiHub = slug === "ai-tool-directories";
    const curatedAiItems = isAiHub ? hub.items.filter((d) => d.curated) : [];
    const pricedCount = hub.items.filter((d) => d.pricing).length;

    return (
        <PageShell
            currentHub={slug}
            trail={[{ name: "Home", href: "/" }, { name: hub.h1 }]}
        >
            <HubJsonLd hub={hub} />
            <header className="space-y-4">
                <h1 className="font-serif text-3xl font-semibold leading-9 tracking-tight text-black">
                    {hub.h1}
                </h1>
                <p className="text-lg leading-8 text-zinc-600">
                    {hub.description}
                </p>
                <dl className="grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                    <div>
                        <dt className="text-xs uppercase tracking-wide text-slate-500">
                            Listed
                        </dt>
                        <dd className="font-mono text-lg font-semibold text-slate-900">
                            {hub.items.length}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs uppercase tracking-wide text-slate-500">
                            Dofollow
                        </dt>
                        <dd className="font-mono text-lg font-semibold text-slate-900">
                            {dofollow}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs uppercase tracking-wide text-slate-500">
                            Highest DR
                        </dt>
                        <dd className="font-mono text-lg font-semibold text-slate-900">
                            {topDr}
                        </dd>
                    </div>
                </dl>
            </header>

            <section className="space-y-4">
                {hub.intro.map((p) => (
                    <p key={p.slice(0, 40)} className="text-base leading-7 text-zinc-700">
                        {p}
                    </p>
                ))}
                <p className="text-base leading-7 text-zinc-700">
                    Submitting to these by hand takes 20 to 40 hours. If you
                    would rather buy the hours back,{" "}
                    <Link
                        href="/directory-submission-services"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        we compared 12 directory submission services
                    </Link>{" "}
                    on price, turnaround and whether a human fills the forms.
                </p>
            </section>

            {isAiHub && (
                <section className="space-y-4" aria-labelledby="editor-picks">
                    <div>
                        <h2 id="editor-picks" className="font-serif text-2xl font-semibold tracking-tight text-black">
                            AI directories with reviewed profiles
                        </h2>
                        <p className="mt-2 text-base leading-7 text-zinc-700">
                            These {curatedAiItems.length} entries have hand-reviewed notes and profile pages. Both are marked free in our dataset; confirm current terms on each site.
                        </p>
                    </div>
                    <ul className="grid gap-4 sm:grid-cols-2">
                        {curatedAiItems.map((item) => (
                            <li key={item.id} className="rounded-lg border border-slate-200 p-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link href={`/directory/${item.id}`} className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-blue-700">
                                        {item.name}
                                    </Link>
                                    <span className="font-mono text-xs text-slate-500">DR {item.dr}</span>
                                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">{item.pricing ?? "Price unverified"}</span>
                                    <span className="rounded-full bg-slate-50 px-2 py-0.5 text-xs text-slate-600">{item.dofollow ? "Dofollow" : item.dofollow === false ? "Nofollow" : "Link unverified"}</span>
                                </div>
                                {item.description && <p className="mt-3 text-sm leading-6 text-zinc-700">{item.description}</p>}
                                <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-blue-700 underline underline-offset-2">Visit {item.domain}</a>
                            </li>
                        ))}
                    </ul>
                    <p className="text-sm leading-6 text-slate-500">
                        Across the full list, {dofollow} links are recorded as dofollow and {hub.items.length - dofollow} as nofollow. Pricing is present for {pricedCount} of {hub.items.length} entries; missing pricing means unverified, not necessarily paid or free. Domain Rating does not indicate traffic or acceptance likelihood.
                    </p>
                </section>
            )}

            <section className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-black">
                    All {hub.items.length}, ranked by Domain Rating
                </h2>
                <DirectoryTable items={hub.items} />
            </section>

            <section className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-black">
                    {isAiHub ? "Compare listings by Domain Rating" : "What order to submit in"}
                </h2>
                <p className="text-base leading-7 text-zinc-700">
                    {isAiHub
                        ? "Use Domain Rating as one comparison point, not as a proxy for audience, review time, or acceptance. Prioritize directories that fit your product and check their current submission requirements."
                        : `These bands are computed from the measured Domain Ratings of the ${hub.items.length} entries on this page. Review times and referral traffic vary by site.`}
                </p>
                <ol className="space-y-4">
                    {submissionTiers(hub).map((tier) => (
                        <li
                            key={tier.range}
                            className="rounded-lg border border-slate-200 p-4"
                        >
                            <div className="flex flex-wrap items-baseline gap-2">
                                <span className="font-semibold text-slate-900">
                                    {tier.name}
                                </span>
                                <span className="font-mono text-xs text-slate-500">
                                    {tier.range}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {tier.items.length} listed ·{" "}
                                    {
                                        tier.items.filter(
                                            (d) => d.dofollow === true,
                                        ).length
                                    }{" "}
                                    dofollow
                                </span>
                            </div>
                            <p className="mt-2 text-base leading-7 text-zinc-700">
                            {isAiHub
                                ? "Use this DR range to compare sites, then assess product fit and current submission terms directly. The data does not establish review speed or traffic."
                                : tier.advice}
                            </p>
                            <p className="mt-2 text-sm text-slate-500">
                                Top of this band:{" "}
                                {tier.items.slice(0, 4).map((d, i) => (
                                    <span key={d.id}>
                                        {i > 0 && ", "}
                                        {d.curated ? (
                                            <Link
                                                href={`/directory/${d.id}`}
                                                className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                                            >
                                                {d.name}
                                            </Link>
                                        ) : (
                                            <a
                                                href={d.url}
                                                target="_blank"
                                                rel={outboundRel(d)}
                                                className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                                            >
                                                {d.name}
                                            </a>
                                        )}
                                    </span>
                                ))}
                            </p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-black">
                    Common questions
                </h2>
                <dl className="space-y-4">
                    {hubFaq(hub).map((item) => (
                        <div key={item.q} className="space-y-1">
                            <dt className="text-base font-semibold text-slate-900">
                                {item.q}
                            </dt>
                            <dd className="text-base leading-7 text-zinc-700">
                                {item.a}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-black">
                    How this list is maintained
                </h2>
                <p className="text-base leading-7 text-zinc-700">
                    Every URL here was requested directly and returned a live
                    response; entries that had gone dead were removed rather
                    than carried over. Domain Rating comes from the Ahrefs free
                    Domain Rating API on a 0&ndash;100 scale, queried per domain
                    rather than copied from other directory lists, which tend to
                    republish figures without dating them. Link type reflects
                    what the directory used at the time of checking and can
                    change without notice. The{" "}
                    <Link
                        href="/methodology"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        full methodology
                    </Link>{" "}
                    walks through every step.
                </p>
                <p className="text-base leading-7 text-zinc-700">
                    The full database covers{" "}
                    <Link
                        href="/directory-submission-sites"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        {directoryCount} directory submission sites
                    </Link>
                    , {dofollowCount} of them dofollow. If you would rather pay
                    someone to fill the forms, the{" "}
                    <Link
                        href="/directory-submission-services"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        comparison of directory submission services
                    </Link>{" "}
                    puts every published price side by side. If you are starting
                    from scratch, the{" "}
                    <Link
                        href="/"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        curated Product Hunt alternatives guide
                    </Link>{" "}
                    explains which channels to use in what order. The whole
                    database is also available as{" "}
                    <a
                        href="/directories.json"
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        JSON
                    </a>{" "}
                    and as{" "}
                    <a
                        href={`/${slug}.md`}
                        className="text-blue-600 underline underline-offset-2 hover:text-blue-800"
                    >
                        Markdown
                    </a>
                    .
                </p>
            </section>
        </PageShell>
    );
}
