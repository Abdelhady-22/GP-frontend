import React from 'react';
import { motion } from 'framer-motion';
import { pageVariants } from '../../utils/medical-motion';

const PageTransition = ({ children, className }) => {
    return (
        <motion.div
            className={className}
            initial="initial"
            animate="animate"
            exit="exit"
            variants={pageVariants}
            style={{ width: '100%', height: '100%' }} // Ensure full size
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
