import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';
import { EmptyState } from '@/components/ui';

export const metadata: Metadata = {
  title: 'WHS guides for Australian trades',
  description:
    'Plain-English guides on SWMS, risk assessments, toolbox talks and staying compliant on Australian construction sites.',
};

export const revalidate = 600;

type PostSummary = {
  slug: string;
  title: string;
  excerpt: string | null;
  published_at: string | null;
};

async function publishedPosts(): Promise<PostSummary[]> {
  try {
    const { data } = await supabaseAdmin()
      .from('blog_posts')
      .select('slug, title, excerpt, published_at')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .limit(50);
    return (data as PostSummary[]) ?? [];
  } catch {
    return [];
  }
}

export default async function BlogIndexPage() {
  const posts = await publishedPosts();

  return (
    <>
      <section className="border-b border-ink-100 bg-ink-50 py-14">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl font-extrabold tracking-tight text-ink-900">
              WHS guides for people on the tools
            </h1>
            <p className="mt-4 text-lg text-ink-600">
              No jargon, no consultant-speak. What the rules actually require and what it means for
              your next job.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            {!posts || posts.length === 0 ? (
              <EmptyState
                title="Nothing published yet"
                description="Guides are on the way. In the meantime, the trade-specific pages linked in the footer cover the most common questions."
              />
            ) : (
              <div className="divide-y divide-ink-100">
                {posts.map((post) => (
                  <article key={post.slug} className="py-7 first:pt-0">
                    <Link href={`/blog/${post.slug}`} className="group block">
                      <h2 className="text-xl font-bold text-ink-900 group-hover:text-brand-700">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-2 leading-relaxed text-ink-600">{post.excerpt}</p>
                      )}
                      {post.published_at && (
                        <p className="mt-2 text-sm text-ink-400">
                          {formatDate(post.published_at)}
                        </p>
                      )}
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
