export interface PricingSectionDataProps {
    header?: {
        caption?: string;
        title: string;
        content: string;
    };
    list?: PricingCardDataProps[];
    footer?: {
        title: string;
        button_label: string;
        button_url: string;
        mobileOnly?: boolean;
    };
}

export interface PricingCardDataProps {
    slug?: string;
    isFeatured?: boolean;
    badge?: string | null;
    title: string;
    info: string;
    price: string;
    billingLabel?: string;
    isStartingPrice?: boolean;
    yearlyPrice?: string | null;
    yearlyBillingLabel?: string | null;
    features: {
        checkColor: string;
        secondaryColor: string;
        items: {
            text: string;
        }[];
    };
    actionButton?: {
        label: string;
        href?: string;
    };
}
