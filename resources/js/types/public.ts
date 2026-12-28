export type PageMetaData = { title: string; description: string };

export type TemplateCardData = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    category: string;
    preview_url: string | null;
    demo_url: string;
    category_slug?: string;
};

export type PackageData = {
    id: number;
    name: string;
    tagline: string | null;
    slug: string;
    price: number | null;
    is_starting_price: boolean;
    features: string[];
    duration: string | null;
    revisions: number | null;
    renewal_fee: number | null;
    change_fee: number | null;
    is_popular: boolean;
};

export type FaqData = { id: number; question: string; answer: string };

export type TestimonialData = {
    id: number;
    client_name: string;
    business_name: string | null;
    website_url: string;
    website_label: string;
    quote: string;
    rating: number | null;
    photo_url: string | null;
    screenshot_url: string | null;
};

export type PortfolioData = {
    id: number;
    name: string;
    website_url: string;
    website_label: string;
    industry: string | null;
    description: string | null;
    screenshot_url: string | null;
};

export type IndustryData = {
    name: string;
    title: string;
    text: string;
    service: string | null;
};

export type ArticleData = {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    excerpt: string;
    cover_url: string | null;
    published_at: string | null;
};
