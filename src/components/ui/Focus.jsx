import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useScrollFocus } from '../../lib/motion';

// Phones: the card in the middle of the screen comes slightly forward while
// you scroll. Desktop and reduced motion: a plain wrapper.
const Focus = ({ children, className = '' }) => {
  const ref = useRef(null);
  const style = useScrollFocus(ref);
  return (
    <motion.div ref={ref} style={style} className={className}>
      {children}
    </motion.div>
  );
};

export default Focus;
