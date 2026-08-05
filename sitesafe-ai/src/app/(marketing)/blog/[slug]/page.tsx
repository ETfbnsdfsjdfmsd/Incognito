import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';
import { ButtonLink } from '@/components/ui';
import { renderMarkdown } from '@/lib/markdown';

export const revalidate = 600;

async function getPost(slug: string) {
  const { data } = await supabaseAdmin()
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', title: post.title, description: post.excerpt ?? undefined },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article className="container-page py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink-900">
          {post.title}
        </h1>
        {post.published_at && (
          <p className="mt-3 text-sm text-ink-400">{formatDate(post.published_at)}</p>
        )}

        <div
          className="prose-doc mt-8"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body_md) }}
        />

        <aside className="mt-12 rounded-xl bg-ink-900 p-8 text-white">
          <h2 className="text-xl font-extrabold">Need the document, not just the explanation?</h2>
          <p className="mt-2 text-ink-300">
            Describe your job and get a site-specific SWMS in about ninety seconds. Three free, no
            card.
          </p>
          <div className="mt-5">
            <ButtonLink href="/signup">Try it free</ButtonLink>
          </div>
        </aside>
      </div>
    </article>
  );
}
