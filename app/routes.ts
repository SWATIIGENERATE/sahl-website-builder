import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("t/:templateId", "routes/template-preview.tsx"),
  route("builder", "routes/builder.tsx"),
  route("builder/frame", "routes/builder-frame.tsx"),
  route("builder/publish", "routes/builder-publish.tsx"),
  route("s/:slug", "routes/site.tsx"),
  route("s/:slug/menu", "routes/menu.tsx"),
  route("s/:slug/checkout", "routes/checkout.tsx"),
  route("s/:slug/request", "routes/request.tsx"),
  route("s/:slug/:page", "routes/page.tsx"),
  route("s/:slug/order/:orderId", "routes/order.tsx"),
] satisfies RouteConfig;
