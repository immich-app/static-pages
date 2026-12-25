import type { ChildKey } from '#lib/constants.js';
import type { ModalEntry } from '#lib/state/modal-state.svelte.js';
import type { FormState } from '#lib/components/Form/form-state.svelte.js';
import type { AccordionContext, ChildContext, ChildData, FieldContext, TableContext } from '#lib/types.js';
import { withPrefix } from '#lib/utilities/internal.js';
import { getContext, setContext } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

const accordionKey = Symbol(withPrefix('accordion'));

export const setAccordionContext = (context: AccordionContext) => setContext(accordionKey, context);
export const getAccordionContext = () => {
  const context = getContext<AccordionContext | undefined>(accordionKey);
  if (!context) {
    throw new Error('AccordionItem must be used inside an Accordion');
  }

  return context;
};

const fieldKey = Symbol(withPrefix('field'));
const fieldHelperTextKey = Symbol(withPrefix('field-helper-text'));

export const setFieldContext = (context: () => FieldContext) => setContext(fieldKey, context);
export const getFieldContext = () => {
  const context = getContext<undefined | (() => FieldContext)>(fieldKey);

  return () => {
    const {
      label,
      color = 'secondary',
      invalid = false,
      readOnly = false,
      required = false,
      disabled = false,
      description,
      ...restProps
    } = context?.() || {};

    return { label, description, color, invalid, readOnly, required, disabled, ...restProps };
  };
};

export const setFieldHelperTextContext = (helperTextId: () => string | undefined) =>
  setContext(fieldHelperTextKey, helperTextId);
export const getFieldHelperTextId = () =>
  getContext<undefined | (() => string | undefined)>(fieldHelperTextKey) ?? (() => undefined);

const formKey = Symbol(withPrefix('form'));

export const setFormContext = <T extends object>(context: () => FormState<T>) => setContext(formKey, context);
export const getFormContext = <T extends object = Record<string, unknown>>() => {
  const context = getContext<(() => FormState<T>) | undefined>(formKey);
  return () => context?.();
};

const tableKey = Symbol(withPrefix('table'));

export const setTableContext = (context: () => TableContext) => setContext(tableKey, context);
export const getTableContext = () => {
  return () => {
    const context = getContext(tableKey) as () => TableContext;
    const { spacing = 'medium', size = 'medium', striped = false } = context?.() || {};
    return { spacing, size, striped };
  };
};

const modalKey = Symbol(withPrefix('modal'));

export const newModalContext = (entry: ModalEntry) => new SvelteMap([[modalKey, entry]]);
export const getModalContext = () => getContext<ModalEntry | undefined>(modalKey);

const asChildKey = (key: ChildKey) => withPrefix(key);

export const setChildContext = (key: ChildKey) => {
  const map = new SvelteMap<ChildKey, () => ChildData>();
  const context: ChildContext = {
    register: (child: ChildKey, data: () => ChildData) => {
      map.set(child, data);
      return () => {
        map.delete(child);
      };
    },
  };

  setContext<() => ChildContext>(asChildKey(key), () => context);

  return {
    getByKey: (key: ChildKey) => map.get(key)?.() as ChildData | undefined,
  };
};

const noop = () => {};

export const getChildContext = (key: ChildKey) => {
  return () => {
    const context = getContext<undefined | (() => ChildContext)>(asChildKey(key));
    if (!context) {
      console.log(`Unable to find child context for key: ${key}`);
    }

    const { register } = context?.() ?? { register: () => noop };

    return { register };
  };
};
