import { SectionRegistry } from '@restaurant/renderer';
import {
  Container,
  Grid,
  Columns,
  Hero,
  RichText,
  Image,
  ButtonGroup,
  Divider,
  Spacer,
  Gallery,
  CallToAction,
  Testimonials,
  FAQ,
  Map,
  Reservation,
  Footer
} from '@restaurant/ui/src/sections';

export const createRegistry = () => {
  const registry = new SectionRegistry();
  
  registry.register('container', Container as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('grid', Grid as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('columns', Columns as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('hero', Hero as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('richText', RichText as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('image', Image as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('buttonGroup', ButtonGroup as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('divider', Divider as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('spacer', Spacer as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('gallery', Gallery as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('callToAction', CallToAction as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('testimonials', Testimonials as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('faq', FAQ as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('map', Map as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('reservation', Reservation as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  registry.register('footer', Footer as any); // eslint-disable-line @typescript-eslint/no-explicit-any

  
  return registry;
};
