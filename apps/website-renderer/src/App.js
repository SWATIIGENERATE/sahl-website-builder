import { jsx as _jsx } from "react/jsx-runtime";
import { ApplicationShell } from '@restaurant/ui/src/application-shell';
import { RendererProvider, RenderingPipeline, PluginRegistry } from '@restaurant/renderer';
import { demoWebsite } from './demo-data';
import { createRegistry } from './registry';
// Global styles (Design System + Theme)
// Assuming we would import SCSS here if they were complete, e.g. import '@restaurant/theme/dist/index.css';
const sectionRegistry = createRegistry();
const pluginRegistry = new PluginRegistry();
const App = () => {
    return (_jsx(ApplicationShell, { children: _jsx(RendererProvider, { website: demoWebsite, sectionRegistry: sectionRegistry, pluginRegistry: pluginRegistry, isEditMode: false, children: _jsx("div", { className: "website-preview", children: _jsx(RenderingPipeline, { pageId: "page-1" }) }) }) }));
};
export default App;
