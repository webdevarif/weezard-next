import HeroBanner from "./assets/hero-banner.png";
import FeaturesTableBanner from "./assets/features-table.jpg";
import OpportunityBanner1 from "./assets/the-opportunity-1.jpg";
import OpportunityBanner2 from "./assets/the-opportunity-2.jpg";
import OpportunityBanner3 from "./assets/the-opportunity-3.jpg";
import type { CaseStudyPageData } from "./types";

/**
 * Static content for the Portfolio Single (Case Study) page.
 * Matches Figma frame 68297:36319 ("Case Studies single page").
 */
export const CASE_STUDY_DATA: CaseStudyPageData = {
  hero: {
    title: "Finance Management App",
    backgroundImage: HeroBanner,
    metadata: [
      { label: "Client", value: "Mark J." },
      { label: "Date", value: "August  2025" },
      { label: "Role", value: "App Development" },
      { label: "Website", value: "www.bigbank.com", href: "http://www.bigbank.com/" },
    ],
  },
  overview: {
    heading: "Key insight about the project goes here",
    paragraphs: [
      "Morbi sed imperdiet in ipsum, adipiscing elit dui lectus. Tellus id scelerisque est ultricies ultricies. Duis est sit sed leo nisl, blandit elit sagittis. Quisque tristique consequat quam sed. Nisl at scelerisque amet nulla purus habitasse.",
      "Nunc sed faucibus bibendum feugiat sed interdum. Ipsum egestas condimentum mi massa. In tincidunt pharetra consectetur sed duis facilisis metus. Etiam egestas in nec sed et. Quis lobortis at sit dictum eget nibh tortor commodo cursus.",
      "Odio felis sagittis, morbi feugiat tortor vitae feugiat fusce aliquet. Nam elementum urna nisi aliquet erat dolor enim. Ornare id morbi eget ipsum. Aliquam senectus neque ut id eget consectetur dictum. Donec posuere pharetra odio consequat scelerisque et, nunc tortor. Nulla adipiscing erat a erat. Condimentum lorem posuere gravida enim posuere cursus diam.",
    ],
    metadata: [
      { label: "Client", value: "Mark J." },
      { label: "Date", value: "August  2025" },
      { label: "Role", value: "App Development" },
      {
        label: "Website",
        value: "http://www.bigbank.com/",
        href: "http://www.bigbank.com/",
      },
    ],
  },
  features: {
    heading: "Key heading about the project goes here",
    paragraphs: [
      "Morbi sed imperdiet in ipsum, adipiscing elit dui lectus. Tellus id scelerisque est ultricies ultricies. Duis est sit sed leo nisl, blandit elit sagittis. Quisque tristique consequat quam sed. Nisl at scelerisque amet nulla purus habitasse.",
      "Nunc sed faucibus bibendum feugiat sed interdum. Ipsum egestas condimentum mi massa. In tincidunt pharetra consectetur sed duis facilisis metus. Etiam egestas in nec sed et. Quis lobortis at sit dictum eget nibh tortor commodo cursus.",
    ],
    bannerImage: FeaturesTableBanner,
    bannerAlt: "BigBank vs competitors feature comparison matrix",
  },
  opportunity: {
    heading: "The opportunity",
    paragraphs: [
      "Morbi sed imperdiet in ipsum, adipiscing elit dui lectus. Tellus id scelerisque est ultricies ultricies. Duis est sit sed leo nisl, blandit elit sagittis. Quisque tristique consequat quam sed. Nisl at scelerisque amet nulla purus habitasse.",
      "Nunc sed faucibus bibendum feugiat sed interdum. Ipsum egestas condimentum mi massa. In tincidunt pharetra consectetur sed duis facilisis metus. Etiam egestas in nec sed et. Quis lobortis at sit dictum eget nibh tortor commodo cursus.",
      "Odio felis sagittis, morbi feugiat tortor vitae feugiat fusce aliquet. Nam elementum urna nisi aliquet erat dolor enim. Ornare id morbi eget ipsum. Aliquam senectus neque ut id eget consectetur dictum. Donec posuere pharetra odio consequat scelerisque et, nunc tortor. Nulla adipiscing erat a erat. Condimentum lorem posuere gravida enim posuere cursus diam.",
    ],
    images: [
      {
        src: OpportunityBanner1,
        alt: "Wireframe sketches and mobile app prototype on a desk",
      },
      {
        src: OpportunityBanner2,
        alt: "Low-fidelity mobile UI screens for the finance app",
      },
      {
        src: OpportunityBanner3,
        alt: "High-fidelity BigBank fintech mobile interface screens",
      },
    ],
  },
  faqs: {
    title: "FAQs — About Weezard",
    info: "Got questions? You’re not alone. Here are a few common things small business owners ask us before they get started.",
    categories: [
      {
        name: "Website Design",
        slug: "website-design",
        items: [
          {
            title: "Why the name “Weezard”?",
            content:
              "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
          },
          {
            title: "How do you keep things simple for non-tech clients?",
            content:
              "You can expect measurable improvements in website traffic, online visibility, and lead generation. Depending on your goals, this could include more inquiries, higher social engagement, or improved search rankings.",
          },
          {
            title: "What makes Weezard different from other agencies?",
            content:
              "You can expect measurable improvements in website traffic, online visibility, and lead generation. Depending on your goals, this could include more inquiries, higher social engagement, or improved search rankings.",
          },
          {
            title: "How do you manage projects remotely?",
            content:
              "You can expect measurable improvements in website traffic, online visibility, and lead generation. Depending on your goals, this could include more inquiries, higher social engagement, or improved search rankings.",
          },
          {
            title: "How experienced is your team?",
            content:
              "You can expect measurable improvements in website traffic, online visibility, and lead generation. Depending on your goals, this could include more inquiries, higher social engagement, or improved search rankings.",
          },
        ],
      },
    ],
    question: {
      title: "Still have a questions?",
      button_label: "Contact Us",
      button_url: "/contact-us",
    },
  },
};
