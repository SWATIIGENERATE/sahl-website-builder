export const demoWebsite = {
    version: '1.0.0',
    tenantId: 'tenant-1',
    restaurant: {
        id: 'rest-1',
        name: 'Fine Dining Demo',
        isAcceptingOrders: true
    },
    theme: {
        id: 'theme-1',
        name: 'Default Theme',
        colors: {
            primary: '#000000',
            secondary: '#ffffff',
            background: '#f8f9fa',
            text: '#212529',
            surface: '#ffffff'
        },
        typography: {
            headingFont: 'Inter, sans-serif',
            bodyFont: 'Inter, sans-serif'
        },
        radius: '4px'
    },
    navigation: {
        header: {
            id: 'nav-1',
            items: [
                { id: 'item-1', label: 'Home', url: 'page-1', isExternal: false },
                { id: 'item-2', label: 'Menu', url: 'page-menu', isExternal: false },
                { id: 'item-3', label: 'Reservations', url: 'page-reservations', isExternal: false }
            ]
        }
    },
    pages: [
        {
            id: 'page-1',
            title: 'Home',
            slug: '/',
            isDraft: false,
            seo: {
                title: 'Fine Dining Restaurant',
                description: 'Experience the best culinary journey.',
                noIndex: false
            },
            sections: [
                {
                    id: 'sec-hero',
                    layout: 'hero',
                    data: {
                        title: 'Welcome to Platform Dining',
                        subtitle: 'An unforgettable culinary experience.',
                        backgroundImage: '/assets/hero-bg.jpg',
                        primaryButtonText: 'Book a Table',
                        primaryButtonLink: '/reservations'
                    }
                },
                {
                    id: 'sec-features',
                    layout: 'grid',
                    data: {
                        columns: 3,
                        gap: 20
                    },
                    blocks: []
                },
                {
                    id: 'sec-rich-text',
                    layout: 'richText',
                    data: {
                        content: '<h2>Our Philosophy</h2><p>We believe in locally sourced ingredients and masterfully crafted dishes.</p>'
                    }
                },
                {
                    id: 'sec-image',
                    layout: 'image',
                    data: {
                        src: '/assets/chef.jpg',
                        alt: 'Our Head Chef',
                        caption: 'Chef Marco preparing a signature dish.'
                    }
                },
                {
                    id: 'sec-cta',
                    layout: 'callToAction',
                    data: {
                        title: 'Ready for a taste?',
                        description: 'Join us tonight for a special menu.',
                        buttonText: 'Reserve Now',
                        buttonLink: '/reservations'
                    }
                },
                {
                    id: 'sec-gallery',
                    layout: 'gallery',
                    data: {
                        images: [
                            { src: '/assets/dish1.jpg', alt: 'Signature Dish 1' },
                            { src: '/assets/dish2.jpg', alt: 'Signature Dish 2' }
                        ],
                        layout: 'grid'
                    }
                },
                {
                    id: 'sec-testimonials',
                    layout: 'testimonials',
                    data: {
                        items: [
                            { author: 'Jane Doe', quote: 'The best dining experience of my life!', rating: 5 },
                            { author: 'John Smith', quote: 'Incredible atmosphere and food.', rating: 4 }
                        ]
                    }
                },
                {
                    id: 'sec-faq',
                    layout: 'faq',
                    data: {
                        items: [
                            { question: 'Do you offer vegan options?', answer: 'Yes, we have a dedicated vegan menu.' },
                            { question: 'Is parking available?', answer: 'Complimentary valet parking is provided.' }
                        ]
                    }
                },
                {
                    id: 'sec-reservation',
                    layout: 'reservation',
                    data: {
                        provider: 'opentable',
                        restaurantId: '12345'
                    }
                },
                {
                    id: 'sec-footer',
                    layout: 'footer',
                    data: {
                        copyrightText: '© 2026 Platform Dining. All rights reserved.',
                        links: [
                            { label: 'Privacy Policy', url: '/privacy' },
                            { label: 'Terms of Service', url: '/terms' }
                        ]
                    }
                }
            ]
        }
    ]
};
