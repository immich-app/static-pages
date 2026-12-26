import type { Shortcut } from '#lib/actions/shortcut.js';
import type { ChildKey } from '#lib/constants.js';
import type { Translations } from '#lib/services/translation.svelte.js';
import type { TimeValue } from 'bits-ui';
import type { DateTime } from 'luxon';
import type { Component, Snippet } from 'svelte';
import type {
  HTMLAnchorAttributes,
  HTMLAttributes,
  HTMLButtonAttributes,
  HTMLInputAttributes,
  HTMLLabelAttributes,
  HTMLTextareaAttributes,
} from 'svelte/elements';

export type Color = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
export type TextColor = Color | 'muted';
export type TextVariant = 'italic';
export type FontWeight =
  'thin' | 'extra-light' | 'light' | 'normal' | 'medium' | 'semi-bold' | 'bold' | 'extra-bold' | 'black';
export type HeadingColor = TextColor;
export type Size = 'tiny' | 'small' | 'medium' | 'large' | 'giant';
export type ModalSize = Size | 'full';
export type ContainerSize = ModalSize;
export type MenuSize = ModalSize;
export type HeadingSize = Size | 'title';
export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p';
export type Shape = 'rectangle' | 'semi-round' | 'round';
export type Variants = 'filled' | 'outline' | 'ghost';
export type Gap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export enum ThemePreference {
  Light = 'light',
  Dark = 'dark',
  System = 'system',
}

export type TranslationProps<T extends keyof Translations> = { [K in T]?: string };

export type IconLike = string | { path: string };

export type MaybeArray<T> = T | T[];
export type MaybePromise<T> = T | Promise<T>;

export type NavbarVariant = 'compact';

export type NavbarProps = {
  title: string;
  href: string;
  active?: boolean;
  variant?: NavbarVariant;
  isActive?: () => boolean;
  icon?: IconLike | IconProps;
  activeIcon?: IconLike | IconProps;
  expanded?: boolean;
  items?: NavbarProps[] | Snippet;
  class?: string;
};

export type IconProps = {
  icon: IconLike;
  title?: string;
  description?: string;
  size?: string;
  color?: Color | 'currentColor' | string;
  indicator?: Color;
  /**
  Flip the icon in RTL layouts
  */
  directional?: boolean;
  flipped?: boolean;
  flopped?: boolean;
  spin?: boolean;
  class?: string;
  viewBox?: string;
  strokeWidth?: number;
  strokeColor?: string;
};

type ButtonOrAnchor =
  | ({ href?: never } & Omit<HTMLButtonAttributes, 'color' | 'size'>)
  | ({ href: string } & Omit<HTMLAnchorAttributes, 'color' | 'size'> & { disabled?: boolean });

type ButtonBase = {
  size?: Size;
  variant?: Variants;
  class?: string;
  color?: Color;
  shape?: Shape;
  loading?: boolean;
};

export type ButtonProps = ButtonBase & {
  ref?: HTMLElement | null;
  fullWidth?: boolean;
  leadingIcon?: IconLike;
  trailingIcon?: IconLike;
} & ButtonOrAnchor;

export type AccordionProps = {
  type?: 'single' | 'multiple';
  disabled?: boolean;
  class?: string;
  ref?: HTMLElement | null;
  children: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'color' | 'dir' | 'id'>;

export type AccordionItemProps = {
  title: string;
  description?: string;
  icon?: IconLike;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  class?: string;
  ref?: HTMLElement | null;
  children: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'title' | 'color' | 'dir' | 'id'>;

export type AccordionEntry = {
  readonly value: string;
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
};

export type AccordionContext = {
  register: (entry: AccordionEntry) => () => void;
};

export type ButtonGroupItem<T extends string = string> = {
  value: T;
  label?: string;
  icon?: IconLike;
  title?: string;
  disabled?: boolean;
};

export type ButtonGroupProps<T extends string = string> = {
  items: ButtonGroupItem<T>[];
  value?: T;
  onValueChange?: (value: T) => void;
  size?: Size;
  color?: Color;
  variant?: Variants;
  shape?: Shape;
  fullWidth?: boolean;
  disabled?: boolean;
  class?: string;
  ref?: HTMLElement | null;
  id?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color' | 'dir' | 'id'>;

export type CloseButtonProps = {
  size?: Size;
  color?: Color;
  variant?: Variants;
  class?: string;
  translations?: TranslationProps<'close'>;
} & ButtonOrAnchor;

export type SidePanelProps = {
  title: string;
  onClose: () => void;
  controls?: Snippet;
  footer?: Snippet;
  children: Snippet;
  class?: string;
  translations?: TranslationProps<'close' | 'back'>;
} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'title' | 'children'>;

export type SidePanelSectionProps = {
  title: string;
  controls?: Snippet;
  children: Snippet;
  class?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'title' | 'children'>;

export type ContextMenuButtonProps = ButtonBase & {
  icon?: IconLike;
  position?: ContextMenuPosition;
  items: MenuItems;
  bottomItems?: Array<ActionItem | undefined>;
  translations?: TranslationProps<'open_menu'>;
} & Omit<HTMLButtonAttributes, 'color' | 'size'>;

export type EmptyStateProps = {
  title?: string;
  description?: string;
  src?: string;
  image?: Snippet;
  icon?: IconLike;
  action?: ActionItem;
  size?: Size;
  fullWidth?: boolean;
  class?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'title'>;

export type IconButtonProps = ButtonBase & {
  icon: IconLike;
  /**
  Flip the icon in RTL layouts
  */
  directional?: boolean;
  flipped?: boolean;
  flopped?: boolean;
  indicator?: Color;
  'aria-label': string;
} & ButtonOrAnchor;

type StackBaseProps = {
  class?: string;
  children: Snippet;
  gap?: Gap;
  wrap?: boolean;
  fullWidth?: boolean;
  fullHeight?: boolean;
};

export type ChildData = {
  children?: Snippet;
  class?: string;
};

export type StackProps = StackBaseProps & {
  align?: 'start' | 'center' | 'end';
  direction?: 'row' | 'column';
};
export type HStackProps = StackBaseProps;
export type VStackProps = StackBaseProps;

export type LabelProps = {
  label?: string;
  class?: string;
  size?: Size;
  color?: TextColor;
  requiredIndicator?: boolean;
  children?: Snippet;
} & HTMLLabelAttributes;

export type FieldContext = {
  label?: string;
  description?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean | 'indicator';
  readOnly?: boolean;
} & LabelProps;

export type TableSpacing = Size;

export type TableContext = {
  spacing?: TableSpacing;
  size?: Size;
  striped?: boolean;
};

export type IconOrSnippet = IconLike | Snippet<[disabled: boolean]>;

type BaseInputProps<T> = {
  ref?: HTMLInputElement | null;
  class?: string;
  size?: Size;
  value?: T;
  shape?: Shape;
  inputSize?: HTMLInputAttributes['size'];
  leadingIcon?: IconOrSnippet;
  trailingIcon?: IconOrSnippet;
  trailingText?: string;
  containerRef?: HTMLElement | null;
} & Omit<HTMLInputAttributes, 'size' | 'type' | 'value'>;

export type InputProps = BaseInputProps<string> & {
  type?: HTMLInputAttributes['type'];
};

export type TimeInputProps = {
  ref?: HTMLInputElement | null;
  class?: string;
  size?: Size;
  value?: TimeValue;
  shape?: Shape;
  granularity?: 'hour' | 'minute' | 'second';
  leadingIcon?: IconOrSnippet;
  trailingIcon?: IconOrSnippet;
  containerRef?: HTMLElement | null;
  onChange?: (value?: TimeValue) => void;
  minValue?: TimeValue;
  maxValue?: TimeValue;
};

export type NumberInputProps = BaseInputProps<number | undefined>;

export type PasswordInputProps = BaseInputProps<string> & {
  translations?: TranslationProps<'show_password' | 'hide_password'>;
  isVisible?: boolean;
};

export type SearchInputProps = BaseInputProps<string> & {
  translations?: TranslationProps<'clear'>;
  loading?: boolean;
  debounce?: number;
  onSearch?: (value: string) => void;
  onReset?: () => void;
};

export type PinInputProps = {
  ref?: HTMLInputElement | null;
  class?: string;
  size?: Size;
  value?: string;
  shape?: Shape;
  autofocus?: boolean;
  disabled?: boolean;
  length?: number;
  password?: boolean;
  onComplete?: (value: string) => void;
};

export type TextareaProps = {
  ref?: HTMLTextAreaElement | null;
  containerRef?: HTMLElement | null;
  variant?: 'input' | 'ghost';
  class?: string;
  value?: string;
  size?: Size;
  shape?: Shape;
  grow?: boolean;
} & HTMLTextareaAttributes;

export type SelectOption<T extends string = string> = {
  label?: string;
  value: T;
  disabled?: boolean;
};

export type SelectCommonProps<T extends string> = {
  options: string[] | SelectOption<T>[];
  size?: Size;
  shape?: Shape;
  placeholder?: string;
  class?: string;
  title?: string;
};

export type SelectProps<T extends string> = SelectCommonProps<T> & {
  value?: T;
  onChange?: (value: T) => void;
  onSelect?: (options: SelectOption<T>) => void;
};

export type MultiSelectProps<T extends string> = SelectCommonProps<T> & {
  values?: T[];
  onChange?: (values: T[]) => void;
  onSelect?: (options: SelectOption<T>[]) => void;
};

export type ComboboxOption<T extends string = string> = {
  label: string;
  value: T;
};

export type ComboboxCommonProps = {
  placeholder?: string;
  size?: Size;
  shape?: Shape;
  class?: string;
  translations?: TranslationProps<'show_options' | 'search_no_results' | 'search_failed'>;
};

export type ComboboxProps<T extends string> = ComboboxCommonProps & {
  options: ComboboxOption<T>[];
  value?: T;
  onChange?: (value: T | undefined) => void;
  filter?: (option: ComboboxOption<T>, query: string) => boolean;
};

export type AsyncComboboxProps<T> = ComboboxCommonProps & {
  search: (query: string, options: { signal: AbortSignal }) => MaybePromise<T[]>;
  toOption: (item: T) => ComboboxOption;
  selected?: T;
  onChange?: (item: T | undefined) => void;
  debounce?: number;
  item?: Snippet<[T]>;
};

export type ToastWithId = ToastItem & { id: string };

type ToastOpenProps = {
  title?: string;
  description?: string;
  icon?: IconLike | false;
  button?: ToastButton | ((close: () => void) => ToastButton);
};

type ToastComponentBaseProps = {
  color?: Color;
};

export type ToastContentProps = ToastComponentBaseProps &
  ToastOpenProps & {
    title?: string | Snippet;
    description?: string | Snippet;
    onClose?: () => void;
    children?: Snippet;
  };

export type ToastContainerProps = ToastComponentBaseProps & {
  shape?: Shape;
  size?: ContainerSize;
} & Omit<HTMLAttributes<HTMLElement>, 'title' | 'color' | 'size'>;

export type ToastPanelProps = {
  items: Array<ToastWithId>;
} & HTMLAttributes<HTMLDivElement>;

export type ToastProps = ToastContentProps & ToastContainerProps;

type Closable = { onClose: () => void };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ToastCustom<T extends Closable = any> = {
  component: Component<T>;
  props: T;
};

export type ToastShow = ToastOpenProps & {
  color?: Color;
  shape?: Shape;
  size?: ContainerSize;
};

export type ToastOptions = {
  id?: string;
  /**
  default: 3000ms
  */
  timeout?: number;
  closable?: boolean;
};

export type ToastItem = ToastProps | ToastCustom;

export type ToastButton = {
  label: string;
  size?: Size;
  color?: Color;
  shape?: Shape;
  variant?: Variants;
  onclick: () => unknown;
};

export enum MenuItemType {
  Divider = 'divider',
}

export type MenuItem = ActionItem | MenuItemType | undefined;
export type MenuItems = MenuItem[];

export type MenuProps = {
  items: MenuItems;
  bottomItems?: (ActionItem | undefined)[];
  size?: MenuSize;
} & HTMLAttributes<HTMLDivElement>;

export type ContextMenuPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export type ContextMenuBaseProps = MenuProps & {
  target: HTMLElement;
  position?: ContextMenuPosition;
};

export type ContextMenuProps = ContextMenuBaseProps & {
  onClose: () => void;
};

export type DatePickerProps = {
  onChange?: (date: DateTime | undefined) => void;
  value?: DateTime | undefined;
  minDate?: DateTime;
  maxDate?: DateTime;
  size?: Size;
  shape?: Shape;
  class?: string;
};

export type IfLike = { $if?: () => boolean };

/**
The event will be a `KeyboardEvent | MouseEvent` for actions triggered via
normal (icon) buttons and the command palette (including shortcuts), and
a custom event type for actions triggered via bits-ui components like the
context menu.
*/
export type ActionEvent<T extends ActionItem = ActionItem> = { action: T; event: Event };

export type ActionItemHandler<T extends ActionItem = ActionItem> = (
  actionEvent: ActionEvent<T>,
) => unknown | Promise<unknown>;

export type ActionItemTag = {
  value: string;
  color?: Color;
  shape: Shape;
  class?: string;
};

interface ActionItemFunction {
  onAction: ActionItemHandler;
}
interface ActionItemLink {
  onAction?: ActionItemHandler;
  href: string;
}

export type ActionItem = IfLike &
  (ActionItemFunction | ActionItemLink) & {
    title: string;
    description?: string;
    color?: Color;
    icon?: IconLike;
    iconClass?: string;
    /**
    renders as badges on the item
    */
    tags?: Array<string | ActionItemTag>;
    /**
    searchable text in addition to title, tags, and description
    */
    text?: string | string[];
    /**
    text that should be highlighted as a match
    */
    highlights?: string[];
    shortcuts?: MaybeArray<Shortcut>;
    shortcutOptions?: { ignoreInputFields?: boolean; preventDefault?: boolean };
  };

export type TableOfContentsItem = {
  id: string;
  text: string;
  level: number;
};

export type TableOfContentsProps = {
  items: TableOfContentsItem[];
  translations?: TranslationProps<'table_of_contents_title'>;
} & HTMLAttributes<HTMLElement>;

export type PageFooterNavigationLink = {
  title: string;
  href: string;
};

export type PageFooterNavigationProps = {
  previous?: PageFooterNavigationLink;
  next?: PageFooterNavigationLink;
  translations?: TranslationProps<'page_footer_navigation_label' | 'navigate_previous' | 'navigate_next'>;
} & HTMLAttributes<HTMLElement>;

export type BreadcrumbsProps = {
  separator?: IconLike | { text: string };
  items: BreadcrumbItem[];
} & HTMLAttributes<HTMLElement>;

export type BreadcrumbItem = {
  href?: string;
} &
  // either icon or title must be provided
  (
    | {
        title: string;
        icon?: IconLike;
      }
    | {
        title?: string;
        icon: IconLike;
      }
  );

export type CarouselImageItem = {
  title: string;
  href: string;
  src: string;
  alt?: string;
  id?: string;
  leftIcons?: IconLike[];
  rightIcons?: IconLike[];
};

export type ControlBarProps = {
  ref?: HTMLElement | null;
  closeIcon?: IconLike | Snippet;
  variant?: Variants;
  shape?: 'semi-round' | 'rectangle' | 'round';
  translations?: TranslationProps<'close'>;
  onClose?: () => void;
  children?: Snippet;
  closeOnEsc?: boolean;
  static?: boolean;
} & HTMLAttributes<HTMLElement>;

export type ActionBarProps = ControlBarProps & {
  actions?: ActionItem[];
  overflowActions?: MenuItems;
};

export type ChildContext = {
  register: (key: ChildKey, data: () => ChildData) => void;
};

type LinkCommon = {
  class?: string;
  underline?: boolean;
} & Omit<HTMLAnchorAttributes, 'href'>;

export type LinkProps = {
  children?: Snippet;
  href: string;
} & LinkCommon;

export type GithubLinkType = 'issue' | 'pr' | 'discussion';

export type GithubLinkProps = { org?: string; repo?: string; number?: number; type?: GithubLinkType } & LinkCommon;

export type MarkdownAlertVariant = 'note' | 'tip' | 'important' | 'warning' | 'caution' | 'info' | 'success' | 'danger';

export type LogoSet = {
  stacked: {
    light: string;
    dark: string;
  };
  unstacked: {
    light: string;
    dark: string;
  };
  stacked_futo: {
    light: string;
    dark: string;
  };
  icon: string;
};

export type LogoVariants = 'stacked' | 'inline' | 'logo' | 'icon' | 'stacked-futo';
