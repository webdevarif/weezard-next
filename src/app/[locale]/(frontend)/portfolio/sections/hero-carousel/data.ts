/**
 * Hero Carousel Featured Slides Data
 *
 * Provides the curated featured showcase slides for the Portfolio Index
 * hero carousel, starting with the Figma reference "Music Festival Landing Page Template".
 */

import { FeaturedSlide } from "./types";
import FeaturedMusicFestival from "./assets/featured-music-festival.webp";
import ProjectSpaceTravel from "../portfolio-grid/assets/project-2.webp";
import ProjectNftLanding from "../portfolio-grid/assets/project-1.webp";
import ProjectCyberSecurity from "../portfolio-grid/assets/project-8.webp";

export const FEATURED_SLIDES: FeaturedSlide[] = [
  {
    id: "featured-1",
    slug: "music-festival-landing-page-template",
    title: "Music Festival Landing Page Template",
    category: "Web design",
    author: "By Iqbal Kabir",
    image: FeaturedMusicFestival,
  },
  {
    id: "featured-2",
    slug: "space-travel-website-exploration",
    title: "Space Travel Website Exploration",
    category: "Web Development",
    author: "By Weezard Studio",
    image: ProjectSpaceTravel,
  },
  {
    id: "featured-3",
    slug: "nft-landing-page",
    title: "NFT Marketplace Landing Page",
    category: "Design Branding",
    author: "By Iqbal Kabir",
    image: ProjectNftLanding,
  },
  {
    id: "featured-4",
    slug: "cyber-security-agency-platform",
    title: "Cyber Security Agency Platform",
    category: "Website Design",
    author: "By Weezard Studio",
    image: ProjectCyberSecurity,
  },
];
