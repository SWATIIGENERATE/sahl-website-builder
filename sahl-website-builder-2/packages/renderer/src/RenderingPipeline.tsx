import React from 'react';
import type { Page } from '@restaurant/types';
import { SectionResolver } from './SectionResolver';
import { useRendererContext } from './RendererContext';
import { validateRenderPayload } from './ValidationFlow';
import { ensureCompatibility } from './VersionCompatibility';

export const RenderingPipeline = ({ pageId }: { pageId: string }) => {
  const { website, pluginRegistry } = useRendererContext();

  // 1. Version Compatibility (Pre-flight)
  let payload = ensureCompatibility(website);

  // 2. Plugin Hook: Before Render
  payload = pluginRegistry.executeBeforeRender(payload) as Record<string, unknown>;

  // 3. Schema Validation
  const validatedWebsite = validateRenderPayload(payload);

  // 4. Page Resolution
  const page = validatedWebsite.pages.find((p: Page) => p.id === pageId);
  if (!page) {
    return <div>404 Page Not Found</div>;
  }

  // 5. Render Sections
  return (
    <div className="renderer-pipeline">
      {page.sections.map((section) => (
        <SectionResolver key={section.id} section={section} />
      ))}
    </div>
  );
};
