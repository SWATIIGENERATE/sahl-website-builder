import React from 'react';
import type { BaseSectionProps, BaseBlockProps } from '../types';
import styles from './RichText.module.scss';
import { Container as BootstrapContainer } from 'react-bootstrap';

export const RichText = (props: Record<string, unknown>) => {
  // This serves as a placeholder for both sections and blocks depending on how it is used
  const content = props.section || props.block;
  
  return (
    <BootstrapContainer className={styles.wrapper}>
      <div className={styles.inner}>
        RichText Placeholder
      </div>
    </BootstrapContainer>
  );
};
