import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, publishedPosts } from "@/content/posts";
import { getTreatments } from "@/content/treatments";
import { getTeamMember } from "@/content/team";
import { buildMetadata, crumbs } from "@/lib/seo";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/schema";
import { initials } from "@/lib/initials";
import { Card, Container, JsonLd, Section } from "@/components/ui/Layout";
import { PageHero } from "@/components/sections/Hero";
import { BookingCta } from "@/components/sections/BookingCta";
import { FaqList } from "@/components/ui/Faq";

export function generateStaticParams() {
  return publishedPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return buildMetadata({
      title: "Article not found | LDIC",
      description: "This article could not be found.",
      path: `/blog/${slug}`,
      index: false,
    });
  }

  return buildMetadata({
    title: post.seo.title,
    description: post.seo.description,
    path: `/blog/${post.slug}`,
    ogType: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt ?? post.publishedAt,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  // The named clinician behind the piece, when there is one. Resolved from the team table
  // so the byline, the author box and the Article schema all describe the same person and
  // link to the same profile page - and so a role change in /admin flows through.
  const author = post.authorSlug ? await getTeamMember(post.authorSlug) : undefined;

  const trail = crumbs(
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  );

  const related = getTreatments(post.relatedTreatments);
  const publishedLabel = new Date(post.publishedAt).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <PageHero eyebrow={post.category} title={post.title} intro={post.excerpt} trail={trail} />

      <Section>
        <Container width="narrow">
          <p className="text-sm text-ink-400">
            <time dateTime={post.publishedAt}>{publishedLabel}</time>
            <span className="mx-2 text-ink-300">&middot;</span>
            {author ? (
              <>
                By{" "}
                <Link
                  href={`/our-team/${author.slug}`}
                  rel="author"
                  className="font-semibold text-ink-600 hover:text-brand-700"
                >
                  {author.name}
                </Link>
                , {author.role}
              </>
            ) : (
              post.author
            )}
          </p>

          <article className="prose-ldic mt-8 text-[1.05rem] text-ink-600">
            {post.body.map((block, i) => {
              if (block.type === "h2") return <h2 key={i}>{block.text}</h2>;
              if (block.type === "h3") return <h3 key={i}>{block.text}</h3>;
              if (block.type === "lead") {
                return (
                  <p key={i} className="!mb-0 font-semibold text-ink-900">
                    {block.text}
                  </p>
                );
              }
              if (block.type === "table") {
                // Scrolls sideways inside its own box on a phone, so the page never does.
                return (
                  <div
                    key={i}
                    className="my-6 overflow-x-auto rounded-[var(--radius-card)] border border-ink-200"
                  >
                    <table
                      className={`w-full border-collapse text-left text-[0.92rem] leading-snug ${
                        block.head.length > 2 ? "min-w-[40rem]" : ""
                      }`}
                    >
                      <caption className="sr-only">{block.caption}</caption>
                      <thead>
                        <tr className="bg-brand-800 text-white">
                          {block.head.map((cell) => (
                            <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                              {cell}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink-100 bg-white">
                        {block.rows.map((row) => (
                          <tr key={row[0]} className="align-top">
                            <th scope="row" className="bg-ink-50 px-4 py-3 font-semibold text-ink-900">
                              {row[0]}
                            </th>
                            {row.slice(1).map((cell, column) => (
                              <td key={column} className="px-4 py-3 text-ink-700">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              if (block.type === "ul") {
                return (
                  <ul key={i}>
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={i}>{block.text}</p>;
            })}
          </article>

          {post.faqs && post.faqs.length > 0 ? (
            <div className="mt-12">
              <h2 className="text-2xl">Frequently asked questions</h2>
              <div className="mt-4">
                <FaqList faqs={post.faqs} />
              </div>
            </div>
          ) : null}

          {author ? (
            <aside
              aria-label="About the author"
              className="mt-12 rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 sm:flex sm:gap-6"
            >
              {author.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- practice-supplied, fixed size
                <img
                  src={author.photo}
                  alt={`${author.name}, ${author.role}`}
                  loading="lazy"
                  className="h-20 w-20 shrink-0 rounded-full bg-ink-50 object-cover object-top"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl font-bold text-brand-700"
                >
                  {initials(author.name)}
                </span>
              )}
              <div className="mt-4 sm:mt-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  About the author
                </p>
                <h2 className="mt-1 text-lg">
                  <Link href={`/our-team/${author.slug}`} className="hover:text-brand-700">
                    {author.name}
                  </Link>
                </h2>
                <p className="text-sm text-ink-500">
                  {author.qualifications ? `${author.qualifications}, ` : ""}
                  {author.role}
                </p>
                <div className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-ink-600">
                  {(post.authorBio ?? [author.summary]).map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                </div>
                <Link
                  href={`/our-team/${author.slug}`}
                  className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline"
                >
                  Full profile &rarr;
                </Link>
              </div>
            </aside>
          ) : null}

          <p className="mt-10 rounded-[var(--radius-card)] bg-ink-50 p-5 text-sm leading-relaxed text-ink-500">
            This article is general information. It is not dental advice for your own
            situation - treatment recommendations depend on a clinical examination, so book an
            assessment for that.
          </p>

          {related.length > 0 ? (
            <div className="mt-12">
              <h2 className="text-xl">Related treatments</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {related.map((treatment) => (
                  <Card as="li" key={treatment.slug}>
                    <h3 className="font-semibold">
                      <Link
                        href={`/treatments/${treatment.slug}`}
                        className="hover:text-brand-700"
                      >
                        {treatment.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-500">
                      {treatment.cardText}
                    </p>
                  </Card>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="mt-10">
            <Link href="/blog" className="font-semibold text-brand-700 hover:underline">
              &larr; All articles
            </Link>
          </p>
        </Container>
      </Section>

      <BookingCta location="blog-post-footer" />

      <JsonLd
        data={[
          articleSchema(post, author),
          breadcrumbSchema(trail),
          ...(post.faqs && post.faqs.length > 0 ? [faqSchema(post.faqs)] : []),
        ]}
      />
    </>
  );
}
