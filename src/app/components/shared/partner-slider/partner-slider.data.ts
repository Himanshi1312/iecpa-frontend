import { OwlOptions } from "ngx-owl-carousel-o";

export interface PartnerLogo {
  src: string;
  alt: string;
}

export const DEFAULT_PARTNER_SLIDER_OPTIONS: OwlOptions = {
  loop: true,
  mouseDrag: true,
  touchDrag: true,
  pullDrag: true,
  dots: false,
  nav: true,
  navText: [
    "<span class='partner-nav-icon'>&lsaquo;</span>",
    "<span class='partner-nav-icon'>&rsaquo;</span>",
  ],
  autoplay: true,
  autoplayTimeout: 2500,
  autoplayHoverPause: true,
  smartSpeed: 650,
  margin: 28,
  responsive: {
    0: { items: 2 },
    576: { items: 3 },
    768: { items: 4 },
    992: { items: 6 },
    1200: { items: 6 },
  },
};

export const DEFAULT_PARTNER_LOGOS: PartnerLogo[] = [
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-1-300x152.jpg",
    alt: "Partner organization logo 1",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-2-300x152.jpg",
    alt: "Partner organization logo 2",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-3-300x152.jpg",
    alt: "Partner organization logo 3",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-4-300x152.jpg",
    alt: "Partner organization logo 4",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-5-300x152.jpg",
    alt: "Partner organization logo 5",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-6-300x152.jpg",
    alt: "Partner organization logo 6",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-7-300x124.jpg",
    alt: "Partner organization logo 7",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-8-300x152.jpg",
    alt: "Partner organization logo 8",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-9-300x152.jpg",
    alt: "Partner organization logo 9",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-10-300x152.jpg",
    alt: "Partner organization logo 10",
  },
  {
    src: "/assets/images/INTernational-ECP-ASSOCIATION-link-11-300x152.jpg",
    alt: "Partner organization logo 11",
  },
];
