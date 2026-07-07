import type { SectionMetadata } from './types';
import { ContainerMetadata } from './Container';
import { GridMetadata } from './Grid';
import { ColumnsMetadata } from './Columns';
import { HeroMetadata } from './Hero';
import { RichTextMetadata } from './RichText';
import { ImageMetadata } from './Image';
import { ButtonGroupMetadata } from './ButtonGroup';
import { DividerMetadata } from './Divider';
import { SpacerMetadata } from './Spacer';
import { GalleryMetadata } from './Gallery';
import { CallToActionMetadata } from './CallToAction';
import { TestimonialsMetadata } from './Testimonials';
import { FAQMetadata } from './FAQ';
import { MapMetadata } from './Map';
import { ReservationMetadata } from './Reservation';
import { FooterMetadata } from './Footer';

export const sectionRegistryMetadata: SectionMetadata[] = [
  ContainerMetadata,
  GridMetadata,
  ColumnsMetadata,
  HeroMetadata,
  RichTextMetadata,
  ImageMetadata,
  ButtonGroupMetadata,
  DividerMetadata,
  SpacerMetadata,
  GalleryMetadata,
  CallToActionMetadata,
  TestimonialsMetadata,
  FAQMetadata,
  MapMetadata,
  ReservationMetadata,
  FooterMetadata,
];
