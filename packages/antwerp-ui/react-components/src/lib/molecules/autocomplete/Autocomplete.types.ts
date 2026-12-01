import { ReactNode } from 'react';

export interface AutocompleteProps {
  id?: string;
  label?: string;
  items?: { value: string; label: string; subLabel?: string; key?: string; iconLeft?: string; iconRight?: string }[];
  name?: string;
  multiple?: boolean;
  required?: boolean;
  inputValue?: string;
  value?: string | string[];
  noResultsText?: string;
  stickyHeader?: ReactNode;
  qa?: string;
  description?: string;
  state?: 'error' | 'success';
  addOn?: {
    type: 'icon' | 'text' | 'spinner';
    content?: string;
    placement: 'left' | 'right';
  };
  onChange?: (value: string | string[], name?: string) => void;
  onInputChange?: (value: string, name?: string) => void;
  disabled?: boolean;
}
