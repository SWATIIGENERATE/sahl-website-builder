export interface RendererPlugin {
  name: string;
  version: string;
  initialize: () => void;
  onBeforeRender?: (json: unknown) => unknown;
  onAfterRender?: () => void;
}

export class PluginRegistry {
  private plugins = new Map<string, RendererPlugin>();

  register(plugin: RendererPlugin) {
    this.plugins.set(plugin.name, plugin);
    plugin.initialize();
  }

  getPlugins() {
    return Array.from(this.plugins.values());
  }

  executeBeforeRender(json: unknown) {
    let modifiedJson = json;
    this.getPlugins().forEach(plugin => {
      if (plugin.onBeforeRender) {
        modifiedJson = plugin.onBeforeRender(modifiedJson);
      }
    });
    return modifiedJson;
  }
}
