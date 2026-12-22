// Preact 11 už k číslům ve `style` sám nedoplňuje px. Rozměry se tu ale počítají, takže čísla
// v pixelech dávají smysl všude; doplní se na jednom místě.
import { options } from 'preact';

const BEZ_JEDNOTKY = new Set(['flex', 'flexGrow', 'flexShrink', 'fontWeight', 'lineHeight', 'opacity', 'order', 'zIndex']);

const puvodni = options.vnode;
options.vnode = (vnode) => {
  const props = vnode.props as { style?: Record<string, unknown> } | null;
  if (typeof vnode.type === 'string' && props?.style && typeof props.style === 'object') {
    props.style = Object.fromEntries(Object.entries(props.style).map(([k, v]) => [k, typeof v === 'number' && v !== 0 && !BEZ_JEDNOTKY.has(k) ? v + 'px' : v]));
  }
  puvodni?.(vnode);
};
