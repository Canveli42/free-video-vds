export type BlogPost = {
  publishedAt?: string;
  language?: 'ur' | 'en' | 'tr' | 'bn';
  translationKey?: string;
  relatedSlugs?: string[];
  slug: string;
  title: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  sections: { heading: string; body: string; illustration?: { src: string; alt: string; caption: string; width: number; height: number } }[];
  sources?: { label: string; url: string }[];
};

// Fresh blog: add new posts here.
export const blogPosts: BlogPost[] = [];

export function findBlogPost(slug: string | undefined) {
  return blogPosts.find(post => post.slug === slug);
}
