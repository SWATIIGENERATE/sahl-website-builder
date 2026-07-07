import React from 'react';
import { ApplicationShell } from '@restaurant/ui/src/application-shell';
import { RendererProvider, RenderingPipeline, PluginRegistry } from '@restaurant/renderer';
import { demoWebsite } from './demo-data';
import { createRegistry } from './registry';

// Global styles (Design System + Theme)
// Assuming we would import SCSS here if they were complete, e.g. import '@restaurant/theme/dist/index.css';

const sectionRegistry = createRegistry();
const pluginRegistry = new PluginRegistry();

const App = () => {
  return (
    <ApplicationShell>
      <RendererProvider 
        website={demoWebsite} 
        sectionRegistry={sectionRegistry} 
        pluginRegistry={pluginRegistry}
        isEditMode={false}
      >
        <div className="website-preview">
          <RenderingPipeline pageId="page-1" />
        </div>
      </RendererProvider>
    </ApplicationShell>
  );
};

export default App;
