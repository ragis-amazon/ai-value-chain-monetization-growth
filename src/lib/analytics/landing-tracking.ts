/** Pure helpers that map landing pills to analytics payloads. */

export function prdOpenedPayload(tool: {
  id: string;
  prdSlug: string;
  prdCompany?: string;
  title: string;
}) {
  return {
    row: tool.id,
    company: tool.prdCompany ?? tool.title,
    href: `/prds/${tool.prdSlug}`,
  };
}

export function demoOpenedPayload(toolId: string, demo: { company: string; href: string }) {
  return {
    row: toolId,
    company: demo.company,
    href: demo.href,
  };
}
