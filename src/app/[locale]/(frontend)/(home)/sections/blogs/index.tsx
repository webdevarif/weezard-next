"use client";

import { staggerContainer } from '@/lib/animations';
import { gsap, animateTextReveal, animateCardTilt } from '@/lib/animations/gsap';
import { motion } from 'framer-motion';
import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Link } from '@/lib/i18n/routing';
import type { StaticImageData } from 'next/image';
import BlogBanner1 from './assets/blog-banner-1.png';
import BlogBanner2 from './assets/blog-banner-2.png';
import BlogBanner3 from './assets/blog-banner-3.png';
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "@/app/[locale]/components/ui/carousel";
import { Button } from '@/app/[locale]/components/ui/button';
import { ExpandableParagraph } from '@/app/[locale]/components/ui/expandable-paragraph';
import SafeMediaImage from '@/components/media/SafeMediaImage';
import type { PublicBlogPostResult } from '@/lib/cms/public-readers';
import { SEED_BLOG_POSTS } from '@/lib/seed-data/blog';
import { GoArrowUpRight } from 'react-icons/go';

export interface HomeBlogSectionProps {
  title?: string;
  subtitle?: string;
  cta?: { label: string; href: string };
  teaserSlugs?: string[];
  posts?: PublicBlogPostResult[];
}

function formatUtcTeaserDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

const BlogSection: React.FC<HomeBlogSectionProps> = ({
  title = "Dive into Our Resources for Greater Insights",
  subtitle = "At Weezard, we believe in empowering our partners with the tools and insights they need to succeed. We offer a range of tools, including expert blog posts and downloadable guides, to help you navigate the world of design, development, and digital marketing. Unlock your next big idea with the magic of Weezard.",
  cta,
  teaserSlugs,
  posts,
}) => {
    const sectionRef = useRef<HTMLElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const descRef = useRef<HTMLDivElement>(null);

    // Unified 5-Layer GSAP choreography: Scroll header reveal & 3D tilt-reactive blog cards
    useEffect(() => {
        const cleanups: Array<() => void> = [];
        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const ctx = gsap.context(() => {
            // Layer 2: Section heading & paragraph reveal on scroll
            if (headingRef.current) {
                animateTextReveal(headingRef.current, { scrollTrigger: true });
            }
            if (descRef.current) {
                animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.12, y: 20, blur: 5 });
            }

            // Layer 4: Tactile 3D tilt on blog cards
            if (!prefersReducedMotion) {
                const cards = sectionRef.current?.querySelectorAll<HTMLElement>(".blog-tilt-card");
                cards?.forEach((card) => {
                    cleanups.push(animateCardTilt(card, { maxTilt: 6, scale: 1.015 }));
                });
            }
        }, sectionRef);

        return () => {
            cleanups.forEach((cleanup) => cleanup());
            ctx.revert();
        };
    }, []);

    const defaultList: BlogCard[] = [
        {
            banner: BlogBanner1,
            title: "Top 10 Emerging Technologies in 2025.",
            date: "Jul 27 2025",
            comments: "3",
            slug: "/blog/what-does-ppc-stand-for-in-marketing-how-to-do-ppc",
        },
        {
            banner: BlogBanner2,
            title: "How to Secure Your IT Infrastructure.",
            date: "Jul 27 2025",
            comments: "3",
            slug: "/blog/what-does-ppc-stand-for-in-marketing-how-to-do-ppc",
        },
        {
            banner: BlogBanner3,
            title: "The Future of Cloud Computing",
            date: "Jul 27 2025",
            comments: "3",
            slug: "/blog/what-does-ppc-stand-for-in-marketing-how-to-do-ppc",
        },
    ];

    const list: BlogCard[] = (() => {
        if (posts !== undefined) {
            if (posts.length === 0) {
                return [];
            }

            const picked: PublicBlogPostResult[] = [];
            const seenSlugs = new Set<string>();

            if (teaserSlugs && teaserSlugs.length > 0) {
                for (const slug of teaserSlugs) {
                    const match = posts.find((p) => p.slug === slug);
                    if (match && !seenSlugs.has(match.slug)) {
                        seenSlugs.add(match.slug);
                        picked.push(match);
                        if (picked.length === 3) break;
                    }
                }
            }

            if (picked.length < 3) {
                for (const post of posts) {
                    if (!seenSlugs.has(post.slug)) {
                        seenSlugs.add(post.slug);
                        picked.push(post);
                        if (picked.length === 3) break;
                    }
                }
            }

            return picked.map((post, idx) => ({
                banner: post.coverImageUrl || defaultList[idx % defaultList.length].banner,
                title: post.title,
                date: post.content.dateDisplay?.trim() || formatUtcTeaserDate(post.publishedAt),
                slug: `/blog/${post.slug}`,
            }));
        }

        const matchedPosts = teaserSlugs && teaserSlugs.length > 0
            ? teaserSlugs
                .map((slug) => SEED_BLOG_POSTS.find((p) => p.slug === slug))
                .filter((p): p is NonNullable<typeof p> => Boolean(p))
            : [];

        return matchedPosts.length > 0
            ? matchedPosts.slice(0, 3).map((post, idx) => ({
                banner: post.coverImageUrl || defaultList[idx % defaultList.length].banner,
                title: post.title,
                date: formatUtcTeaserDate(post.publishedAt),
                comments: "3",
                slug: `/blog/${post.slug}`,
              }))
            : defaultList;
    })();

    const data = { list };
    return (
        <motion.section ref={sectionRef} className='py-[60px] lg:py-[120px] space-y-[50px] bg-[#EEF2F9]'
            variants={staggerContainer}
            initial="hidden"
            animate="visible">
            <div className="container">
                <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[6fr_5fr] text-start">
                    <div className="grid_item space-y-[10px]">
                        <span className='text-blue bg-blue/10 text-[14px] inline-flex leading-[1.7] uppercase py-[5px] px-[14px] font-semibold rounded-full'>Blog</span>
                        <h3 ref={headingRef} className="text-[32px] lg:text-[45px] leading-[1.2] font-dm-sans -tracking-[0.01em] text-navy font-bold">{title}</h3>
                    </div>
                    <div ref={descRef} className="grid_item">
                        <ExpandableParagraph 
                            text={subtitle}
                            className="text-heading-2 font-normal"
                            variant="blue"
                            align="left"
                        />
                    </div>
                </div>
            </div>

            <div className="container space-y-[30px]">
                {/* Mobile Slider */}
                <div className="block lg:hidden">
                    <Carousel className="w-full" opts={{ align: "start", containScroll: "trimSnaps" }}>
                        <CarouselContent
                            className="ml-0"
                            viewportClassName="pb-[28px] -mb-[28px]"
                        >
                            {data.list.map((card, index) => (
                                <CarouselItem key={index} className="pl-0 basis-full">
                                    <BlogCard card={card} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselDots className="mt-[20px] py-0 gap-[10px] [&>button]:size-[12px] [&>button]:border-0 [&>button]:bg-[#D9D9D9] [&>button:hover]:bg-[#305CD8]/60 [&>button[aria-selected='true']]:bg-[#305CD8]" />
                    </Carousel>
                </div>

                {/* Desktop Grid */}
                <div className="hidden lg:grid grid-cols-3 gap-[30px]">
                    {data.list.map((card, index) => (
                        <BlogCard key={index} card={card} />
                    ))}
                </div>

                {cta?.label && cta?.href && (
                    <div className="flex justify-center pt-[10px]">
                        <Button
                            variant={'outline'}
                            className='rounded-full h-[44px] lg:h-[52px] bg-transparent hover:bg-navy hover:text-navy-foreground border-solid border-[#B4ABEE] text-navy font-dm-sans font-semibold text-[16px] px-[25px]'
                            asChild
                        >
                            <Link href={cta.href} className="inline-flex items-center gap-[8px]">
                                <span>{cta.label}</span>
                                <GoArrowUpRight className="!h-[18px] !w-[18px]" />
                            </Link>
                        </Button>
                    </div>
                )}
            </div>
        </motion.section>
    )
}
interface BlogCard {
  banner: StaticImageData | string;
  title: string;
  slug: string;
  date: string;
  comments?: string;
}

const BlogCard = ({ card }: { card: BlogCard }) => (
    
    <div className="blog-tilt-card grid__item flex flex-col h-full">
        {/* BANNER */}
        <div className="w-full h-[300px] lg:h-auto lg:aspect-[5/4] relative rounded-[10px] lg:rounded-[15px] overflow-hidden">
            {typeof card.banner === "string" ? (
              <SafeMediaImage
                asset={{ secureUrl: card.banner, altText: card.title }}
                alt={card.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-center"
              />
            ) : (
              <Image src={card.banner} alt={card.title} fill style={{objectFit: 'cover', objectPosition: 'center'}}/>
            )}
        </div>

        {/* CARD INFORMATION */}
        <div className="px-[10px] lg:px-[25px]">
            <Link href={card.slug} className="-mt-[50px] lg:-mt-[50px] z-[1] hover:bg-blue hover:text-white transition-all duration-300 relative flex flex-col space-y-[10px] bg-white rounded-[12px] lg:rounded-[16px] p-[24px] lg:p-[30px] shadow-[0px_8px_18px_rgba(16,85,135,0.08)] lg:shadow-[0px_15px_80px_rgba(16,85,135,0.1)] group/blog-info-card">
                {/* INFO */}
                <div className="flex items-center gap-[20px] lg:gap-[10px] font-manrope font-normal text-[14px] leading-[22px] text-[#495162] group-hover/blog-info-card:text-white transition-colors duration-300">
                    <div className="flex items-center gap-[8px] lg:gap-[5px]">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd" d="M8 1.88235C4.62132 1.88235 1.88235 4.62132 1.88235 8C1.88235 11.3787 4.62132 14.1176 8 14.1176C11.3787 14.1176 14.1176 11.3787 14.1176 8C14.1176 4.62132 11.3787 1.88235 8 1.88235ZM0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8Z" fill="currentColor"/>
                            <path fillRule="evenodd" clipRule="evenodd" d="M7.99977 2.82422C8.51957 2.82422 8.94095 3.2456 8.94095 3.7654V8.1219C8.94095 8.12183 8.94095 8.12197 8.94095 8.1219C8.94103 8.24662 8.99062 8.36642 9.07883 8.45461L10.7829 10.1587C11.1505 10.5263 11.1505 11.1222 10.7829 11.4897C10.4154 11.8573 9.81946 11.8573 9.45191 11.4897L7.74801 9.78583C7.74797 9.7858 7.74804 9.78587 7.74801 9.78583C7.30678 9.34468 7.05873 8.74624 7.05859 8.1223V3.7654C7.05859 3.2456 7.47997 2.82422 7.99977 2.82422Z" fill="currentColor"/>
                        </svg>
                        <span>{card.date}</span>
                    </div>
                    {card.comments && (
                        <div className="flex items-center gap-[8px] lg:gap-[5px]">
                            <svg width="18" height="16" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9.85821 6.35156C9.41077 6.35156 9.06406 6.69827 9.06406 7.12634C9.06406 7.5544 9.41077 7.90112 9.85821 7.90112C10.2669 7.90112 10.6136 7.5544 10.6136 7.12634C10.6136 6.69827 10.2669 6.35156 9.85821 6.35156ZM4.43477 6.35156C3.98734 6.35156 3.64062 6.69827 3.64062 7.12634C3.64062 7.5544 3.98734 7.90112 4.43477 7.90112C4.84347 7.90112 5.19018 7.5544 5.19018 7.12634C5.19018 6.69827 4.84347 6.35156 4.43477 6.35156Z" fill="currentColor"/>
                                <path d="M16.0764 4.88196C15.1447 3.60358 13.8431 2.74939 12.4155 2.36393V2.36587C12.0843 1.99785 11.7105 1.65889 11.2921 1.35673C8.12134 -0.948235 3.67024 -0.245125 1.3556 2.92565C-0.509674 5.50178 -0.430259 8.96697 1.47182 11.4288L1.48731 13.9972C1.48731 14.0592 1.497 14.1212 1.51637 14.1793C1.61902 14.5066 1.96767 14.6868 2.29308 14.5841L4.74525 13.8113C5.39412 14.0418 6.0643 14.1735 6.73061 14.2103L6.72093 14.218C8.44674 15.4751 10.7091 15.8528 12.7836 15.1671L15.2454 15.969C15.3074 15.9884 15.3713 16 15.4372 16C15.78 16 16.057 15.723 16.057 15.3802V12.7847C17.7634 10.4681 17.808 7.26633 16.0764 4.88196ZM5.01642 12.436L4.78399 12.3392L2.86641 12.9396L2.84704 10.9252L2.69209 10.7509C1.05344 8.75197 0.944969 5.87173 2.47903 3.75853C4.34624 1.1979 7.9257 0.632309 10.4786 2.48015C13.0392 4.34155 13.6068 7.91521 11.757 10.4603C10.2055 12.589 7.42791 13.3754 5.01642 12.436ZM14.798 12.1067L14.643 12.3004L14.6624 14.3149L12.7642 13.6757L12.5317 13.7725C11.4471 14.1754 10.2907 14.2083 9.21958 13.9081L9.21571 13.9062C10.6471 13.4665 11.9449 12.5755 12.8804 11.2932C14.3602 9.25363 14.6004 6.69106 13.7404 4.50619L13.752 4.51394C14.1975 4.83353 14.6062 5.23254 14.9529 5.71484C16.3591 7.64404 16.2797 10.2705 14.798 12.1067Z" fill="currentColor"/>
                                <path d="M7.14766 6.35156C6.70023 6.35156 6.35352 6.69827 6.35352 7.12634C6.35352 7.5544 6.70023 7.90112 7.14766 7.90112C7.55636 7.90112 7.90307 7.5544 7.90307 7.12634C7.90307 6.69827 7.55636 6.35156 7.14766 6.35156Z" fill="currentColor"/>
                            </svg>
                            <span>{card.comments} Comments</span>
                        </div>
                    )}
                </div>
                { card.title && <h3 className="text-[#092856] group-hover/blog-info-card:text-white transition-all duration-300 font-manrope lg:font-dm-sans font-bold text-[18px] leading-[27px] tracking-[-0.01em] lg:text-[24px] lg:leading-[32px]">{card.title}</h3>}
            </Link>
        </div>
    </div> 
)


export default BlogSection;