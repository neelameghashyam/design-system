import { describe, expect, it } from 'vitest';
import { layers } from '../../playground/src/catalog';
import * as atoms from '../src/lib/atoms';
import * as molecules from '../src/lib/molecules';
import * as organisms from '../src/lib/organisms';
import * as templates from '../src/lib/templates';

const exported = { atoms, molecules, organisms, templates };

describe('the playground', () => {
  it.each(layers.map((layer) => [layer.id, layer] as const))('lists every one of the %s, and nothing else', (id, layer) => {
    const components = Object.keys(exported[id]).filter((name) => /^[A-Z]/.test(name)).sort();
    expect(layer.entries.map(({ name }) => name).sort()).toEqual(components);
  });
});
