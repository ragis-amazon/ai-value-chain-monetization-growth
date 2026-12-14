import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InfoTip, HeaderWithTip } from './info-tip';
import { TooltipProvider } from '@/components/ui/tooltip';

function render(ui: React.ReactElement) {
  return renderToStaticMarkup(<TooltipProvider>{ui}</TooltipProvider>);
}

describe('InfoTip', () => {
  it('renders an accessible info button for a glossary key', () => {
    const html = render(<InfoTip tipKey="tcv" />);
    expect(html).toContain('aria-label');
    expect(html).toContain('About tcv');
    expect(html).toContain('<svg');
  });

  it('renders nothing without tipKey or text', () => {
    const html = render(<InfoTip />);
    expect(html).toBe('');
  });

  it('HeaderWithTip includes the label and tip trigger', () => {
    const html = render(<HeaderWithTip label="Total Contract Value" tipKey="tcv" />);
    expect(html).toContain('Total Contract Value');
    expect(html).toContain('aria-label');
  });
});
