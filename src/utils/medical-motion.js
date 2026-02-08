// Medical Motion System - Framer Motion Variants
// Design Goal: Calm, Smooth, Professional, "Medical Grade"

// 1. Page Transitions (Soft Vertical Slide + Fade)
export const pageVariants = {
    initial: {
        opacity: 0,
        y: 12, // Reduced from 20px for a more subtle feel
        filter: 'blur(4px)',
    },
    animate: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: {
            type: 'tween',
            ease: [0.25, 0.1, 0.25, 1], // Cubic bezier for "smooth output"
            duration: 0.5,
        },
    },
    exit: {
        opacity: 0,
        y: -12,
        filter: 'blur(4px)',
        transition: {
            type: 'tween',
            ease: [0.25, 0.1, 0.25, 1],
            duration: 0.3,
        },
    },
};

// 2. Staggered Container (For Dashboards, Lists, Grids)
export const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08, // Slightly slower stagger for calmness
            delayChildren: 0.1,
        },
    },
};

// 3. Child Item Reveal (Soft Fade Up)
export const fadeInUp = {
    hidden: { opacity: 0, y: 15 },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'tween',
            ease: 'easeOut',
            duration: 0.5,
        },
    },
};

// 4. Card Hover (Medical Lift & Glow)
export const cardHover = {
    rest: {
        scale: 1,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    },
    hover: {
        scale: 1.015, // Very subtle scale
        boxShadow: '0 20px 25px -5px rgba(0, 212, 255, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', // Cyan tinted shadow
        transition: {
            type: 'tween',
            ease: 'easeOut',
            duration: 0.3,
        },
    },
};

// 5. Button Press (Subtle Compression)
export const buttonTap = {
    scale: 0.98,
    transition: {
        duration: 0.1,
    },
};

// 6. Section Reveal (Scroll)
export const sectionReveal = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1], // Custom calm easing
        },
    },
};
