import { SectionRegistry } from '@restaurant/renderer';
import { Container, Grid, Columns, Hero, RichText, Image, ButtonGroup, Divider, Spacer, Gallery, CallToAction, Testimonials, FAQ, Map, Reservation, Footer } from '@restaurant/ui/src/sections';
export const createRegistry = () => {
    const registry = new SectionRegistry();
    registry.register('container', Container); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('grid', Grid); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('columns', Columns); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('hero', Hero); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('richText', RichText); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('image', Image); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('buttonGroup', ButtonGroup); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('divider', Divider); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('spacer', Spacer); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('gallery', Gallery); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('callToAction', CallToAction); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('testimonials', Testimonials); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('faq', FAQ); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('map', Map); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('reservation', Reservation); // eslint-disable-line @typescript-eslint/no-explicit-any
    registry.register('footer', Footer); // eslint-disable-line @typescript-eslint/no-explicit-any
    return registry;
};
