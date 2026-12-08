/**
 * Pure TypeScript blog post seed data (framework-free for CLI seeding and static fallback).
 */

export interface SeedBlogContentBlock {
  type: "paragraph" | "heading" | "list" | "image" | "quote";
  text?: string;
  level?: 2 | 3;
  ordered?: boolean;
  items?: string[];
  src?: string;
  alt?: string;
  caption?: string;
  author?: string;
}

export interface SeedBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: {
    authorName: string;
    authorRole?: string;
    dateDisplay?: string;
    blocks: Array<Record<string, unknown>>;
  };
  category: string;
  tags: string[];
  isFeatured: boolean;
  readTimeMinutes: number;
  status: "PUBLISHED";
  coverImageUrl: string | null;
  publishedAt: string;
}

function parseReadTimeMinutes(raw: string): number {
  const match = raw.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 3;
}

function parsePublishedAt(dateStr: string): string {
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime())
    ? "2025-07-27T00:00:00.000Z"
    : parsed.toISOString();
}

const FEATURED_POST: SeedBlogPost = {
  slug: "what-does-ppc-stand-for",
  title: "What Does PPC Stand For In Marketing? How To Do PPC?",
  excerpt:
    "Pay-per-click, also known as PPC, is a marketing term in which advertisers pay for each click on their adverts. This affordable method enables businesses to attract relevant traffic to their sites, thus serving as an imperative way of maximizing online presence with defined promotional goals.",
  content: {
    authorName: "Nahian Mussarat Isha",
    authorRole: "Digital Marketing Strategist",
    dateDisplay: "Jul 27 2025",
    blocks: [
      {
        type: "paragraph",
        text: "Pay-per-click, also known as PPC, is a marketing model where advertisers pay a fee each time one of their ads is clicked. Instead of waiting months for organic rankings alone, businesses can place targeted offers in front of high-intent buyers right away.",
      },
      {
        type: "image",
        src: "/seed-assets/blog/article/ppc-banner.png",
        alt: "PPC campaign analytics and advertising overview",
        caption: "Structuring measurable PPC acquisition campaigns",
      },
      {
        type: "heading",
        level: 2,
        text: "How Does PPC Work?",
      },
      {
        type: "paragraph",
        text: "When a user searches for a keyword related to your business, search engines run an instant auction evaluating bid amount, ad relevance, and landing page experience. Winning ads appear at the top of search results.",
      },
      {
        type: "heading",
        level: 2,
        text: "How To Launch A High-Converting PPC Campaign",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Define clear conversion goals such as booked consultations or qualified leads.",
          "Research high-intent keywords and group them into tightly themed ad sets.",
          "Write compelling ad copy matched directly to dedicated, fast-loading landing pages.",
          "Track cost per acquisition and refine negative keywords every week.",
        ],
      },
      {
        type: "image",
        src: "/seed-assets/blog/article/team-work.jpeg",
        alt: "Marketing team reviewing campaign metrics together",
        caption: "Continuous optimization keeps ad spend focused on ROI",
      },
      {
        type: "quote",
        text: "The best PPC campaigns combine tightly targeted search intent with frictionless landing page design.",
        author: "Weezard Growth Team",
      },
    ],
  },
  category: "DESIGN BRANDING",
  tags: ["alumni", "news", "school", "university"],
  isFeatured: true,
  readTimeMinutes: 3,
  status: "PUBLISHED",
  coverImageUrl: "/seed-assets/blog/cards/blog_0.webp",
  publishedAt: parsePublishedAt("Jul 27 2025"),
};

const RAW_FEED_ARTICLES: Array<{
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}> = [
  {
    slug: "how-to-increase-brand-awareness",
    title: "How To Increase Brand Awareness? Best Strategies & Proven Ways!",
    category: "Branding",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_1.webp",
  },
  {
    slug: "is-youtube-social-media",
    title: "Is YouTube Social Media? The Debate Is Over!",
    category: "Marketing",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_2.webp",
  },
  {
    slug: "sms-marketing-vs-email-marketing",
    title: "SMS Marketing Vs Email Marketing: Which Channel Is More Trustworthy?",
    category: "Marketing",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_3.webp",
  },
  {
    slug: "is-graphic-design-hard",
    title: "Is Graphic Design Hard?– The Design Career Guide In 2025!",
    category: "Web Design",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_4.webp",
  },
  {
    slug: "motion-graphics-vs-animation",
    title: "Motion Graphics vs Animation: A Head-to-Head Comparison and Choosing the Right One",
    category: "Design Trend",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_5.webp",
  },
  {
    slug: "branding-vs-marketing",
    title: "Branding Vs Marketing: 8 Key Differences That Matter!",
    category: "Branding",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_6.webp",
  },
  {
    slug: "is-dropshipping-legal",
    title: "Is Dropshipping Legal? Potential Risks & Challenges Of Dropshipping",
    category: "Development",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_7.webp",
  },
  {
    slug: "product-development-vs-product-management",
    title: "Product Development Vs Product Management: The Main Differences",
    category: "Development",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_8.webp",
  },
  {
    slug: "is-amazon-ppc-worth-it",
    title: "Is Amazon PPC Worth It? Process, Benefits & Considerations",
    category: "Marketing",
    date: "Jul 27 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_9.webp",
  },
  {
    slug: "generative-ai-transforming-design-workflows",
    title: "How Generative AI is Revolutionizing Modern UX & UI Workflows",
    category: "AI",
    date: "Aug 02 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_0.webp",
  },
  {
    slug: "ai-prompt-engineering-for-marketers",
    title: "Prompt Engineering Essentials: Crafting Flawless Copy with AI",
    category: "AI",
    date: "Aug 06 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_1.webp",
  },
  {
    slug: "visual-hierarchy-rules-every-designer-must-know",
    title: "Mastering Visual Hierarchy: How Layout Principles Drive Conversions",
    category: "Design Principle",
    date: "Aug 10 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_2.webp",
  },
  {
    slug: "color-theory-in-digital-interfaces",
    title: "The Psychology of Color in SaaS & E-commerce Product Design",
    category: "Design Principle",
    date: "Aug 14 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_3.webp",
  },
  {
    slug: "minimalism-and-whitespace-design",
    title: "The Power of Whitespace: Creating Elegant, Breathable Interfaces",
    category: "Design Principle",
    date: "Aug 18 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_4.webp",
  },
  {
    slug: "typography-scale-and-readability",
    title: "Typography Rules for Modern Screens: Scales, Kerning & Legibility",
    category: "Design Principle",
    date: "Aug 22 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_5.webp",
  },
  {
    slug: "nextjs-app-router-best-practices",
    title: "Next.js 15 App Router Architecture: Building Ultra-Fast Web Apps",
    category: "Development",
    date: "Aug 25 2025",
    readTime: "6 MIN READ",
    image: "/seed-assets/blog/cards/blog_6.webp",
  },
  {
    slug: "headless-cms-comparison-2025",
    title: "Choosing the Right Headless CMS: Sanity vs Strapi vs Contentful",
    category: "Development",
    date: "Aug 29 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_7.webp",
  },
  {
    slug: "optimizing-core-web-vitals",
    title: "How to Achieve 100/100 Lighthouse Performance & Zero CLS",
    category: "Development",
    date: "Sep 02 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_8.webp",
  },
  {
    slug: "bento-grid-ui-trend-breakdown",
    title: "The Rise of Bento Grid Layouts in Web Design: Trends & Implementation",
    category: "Design Trend",
    date: "Sep 06 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_9.webp",
  },
  {
    slug: "dark-mode-ui-design-guidelines",
    title: "Designing Perfect Dark Mode Themes: Contrast, Elevation & Colors",
    category: "Design Trend",
    date: "Sep 10 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_0.webp",
  },
  {
    slug: "micro-interactions-and-framer-motion",
    title: "Delightful Micro-Interactions: Enhancing UX with Framer Motion",
    category: "Design Trend",
    date: "Sep 14 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_1.webp",
  },
  {
    slug: "3d-illustrations-in-web-design",
    title: "Integrating 3D Interactive Visuals Without Sacrificing Page Speed",
    category: "Design Trend",
    date: "Sep 18 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_2.webp",
  },
  {
    slug: "brand-identity-guidelines-for-startups",
    title: "How to Build a Startup Brand Identity That Actually Scales",
    category: "Branding",
    date: "Sep 22 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_3.webp",
  },
  {
    slug: "rebranding-mistakes-to-avoid",
    title: "Top 7 Rebranding Mistakes That Can Damage Your Company's Trust",
    category: "Branding",
    date: "Sep 26 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_4.webp",
  },
  {
    slug: "crafting-a-compelling-brand-voice",
    title: "Finding Your Brand Voice: How to Stand Out in a Saturated Market",
    category: "Branding",
    date: "Sep 30 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_5.webp",
  },
  {
    slug: "mobile-first-design-checklist",
    title: "Mobile-First Design Checklist: Ensuring High Retention on Small Screens",
    category: "Web Design",
    date: "Oct 04 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_6.webp",
  },
  {
    slug: "landing-page-conversion-audit",
    title: "How to Conduct a Conversion Rate Audit on Your Current Website",
    category: "Web Design",
    date: "Oct 08 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_7.webp",
  },
  {
    slug: "responsive-navigation-patterns",
    title: "Modern Navigation Design: Mega Menus, Drawers & Sticky Headers",
    category: "Web Design",
    date: "Oct 12 2025",
    readTime: "3 MIN READ",
    image: "/seed-assets/blog/cards/blog_8.webp",
  },
  {
    slug: "website-redesign-process-guide",
    title: "The Complete Step-by-Step Guide to Planning a Website Redesign",
    category: "Web Design",
    date: "Oct 16 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_9.webp",
  },
  {
    slug: "web-accessibility-wcag-standards",
    title: "Demystifying WCAG 2.2: Building Accessible Websites for All Users",
    category: "Web Design",
    date: "Oct 20 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_0.webp",
  },
  {
    slug: "organic-seo-content-flywheel",
    title: "Building an Organic SEO Flywheel: How to Rank in Google Without Ads",
    category: "Marketing",
    date: "Oct 24 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_1.webp",
  },
  {
    slug: "b2b-saas-content-marketing",
    title: "Content Marketing Playbook for B2B SaaS Founders & Growth Leads",
    category: "Marketing",
    date: "Oct 28 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_2.webp",
  },
  {
    slug: "ai-driven-customer-support-bots",
    title: "Building Intelligent AI Chatbots for Better Lead Generation",
    category: "AI",
    date: "Nov 01 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_3.webp",
  },
  {
    slug: "ethical-ai-and-data-privacy",
    title: "Data Privacy & Ethical AI: What Modern Businesses Must Consider",
    category: "AI",
    date: "Nov 04 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_4.webp",
  },
  {
    slug: "ai-powered-code-refactoring",
    title: "Accelerating Software Delivery with AI Code Assistance & Testing",
    category: "AI",
    date: "Nov 07 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_5.webp",
  },
  {
    slug: "gestalt-principles-in-ui-design",
    title: "Applying Gestalt Psychology to Interface Architecture & Grouping",
    category: "Design Principle",
    date: "Nov 10 2025",
    readTime: "4 MIN READ",
    image: "/seed-assets/blog/cards/blog_6.webp",
  },
  {
    slug: "tailwind-css-design-system-tokens",
    title: "Scaling Production Design Systems with Tailwind CSS & CSS Variables",
    category: "Development",
    date: "Nov 13 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_7.webp",
  },
  {
    slug: "state-management-in-modern-react",
    title: "State Management in React 19: Signals, Context vs Server Actions",
    category: "Development",
    date: "Nov 16 2025",
    readTime: "5 MIN READ",
    image: "/seed-assets/blog/cards/blog_8.webp",
  },
];

export const SEED_BLOG_POSTS: SeedBlogPost[] = [
  FEATURED_POST,
  ...RAW_FEED_ARTICLES.map(
    (item): SeedBlogPost => ({
      slug: item.slug,
      title: item.title,
      excerpt: `Practical insights on ${item.category.toLowerCase()}: ${item.title}`,
      content: {
        authorName: "Nahian Mussarat Isha",
        authorRole: "Weezard Editorial Team",
        dateDisplay: item.date,
        blocks: [
          {
            type: "paragraph",
            text: `${item.title} — actionable guidance from the Weezard team to help growing businesses make better design, engineering, and marketing decisions.`,
          },
          {
            type: "heading",
            level: 2,
            text: "Key Takeaways",
          },
          {
            type: "list",
            ordered: false,
            items: [
              `Align ${item.category.toLowerCase()} decisions with measurable customer outcomes.`,
              "Prioritize clarity, speed, and consistent visual execution.",
              "Iterate based on real conversion and engagement data.",
            ],
          },
        ],
      },
      category: item.category,
      tags: [item.category],
      isFeatured: false,
      readTimeMinutes: parseReadTimeMinutes(item.readTime),
      status: "PUBLISHED",
      coverImageUrl: item.image,
      publishedAt: parsePublishedAt(item.date),
    })
  ),
];
