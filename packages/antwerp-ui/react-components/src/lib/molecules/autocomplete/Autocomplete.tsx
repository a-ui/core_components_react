/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from 'react';
import { TextField } from '../../atoms/input';
import { FunctionalList, ListItem } from '../../atoms/list';
import { Flyout } from '../flyout';
import { AutocompleteItem, AutocompleteProps } from './Autocomplete.types';
import './Autocomplete.css';

const filterItemsByLabel = (items: AutocompleteItem[], searchTerm: string): AutocompleteItem[] => {
  if (!searchTerm) return items;
  return items.filter((item) => item.label?.toLowerCase().includes(searchTerm.toLowerCase()));
};

export function Autocomplete({
  id = 'aui-autocomplete',
  label,
  items,
  filterFunction = filterItemsByLabel,
  name,
  multiple,
  required,
  inputValue,
  value,
  onInputChange,
  onChange,
  noResultsText = 'Geen resultaten',
  stickyHeader,
  qa,
  description,
  state,
  addOn,
  disabled = false
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState(inputValue || '');
  const [selected, setSelected] = useState<string>((!multiple && (value as string)) || '');
  const [cursor, setCursor] = useState(-1);
  const [selectedMultiple, setSelectedMultiple] = useState<string[]>((multiple && (value as string[])) || []);

  const fieldValue = inputValue || inputValue === '' ? inputValue : input;
  const selectedValue = value || value === '' ? value : selected;
  const results = useMemo(() => filterFunction(items || [], fieldValue || ''), [fieldValue, filterFunction, items]);

  const flyoutRef = React.useRef(null);
  const stickyHeaderRef = React.useRef<HTMLDivElement>(null);

  const listboxId = `${id}-listbox`;
  const getOptionId = (val: string) => `${id}-option-${val}`;
  const getSubLabelId = (val: string) => `${id}-sublabel-${val}`
  const activeDescendant =
    isOpen && cursor >= 0 && results?.[cursor]
      ? getOptionId(results[cursor].value)
      : undefined;


  useEffect(() => {
    if (value && !multiple) {
      selectValue(value as string, true);
    }
    if (value && multiple) {
      setSelectedMultiple(value as string[]);
    }
  }, [value]);

  useEffect(() => {
    if (flyoutRef.current && results?.length) {
      const current = flyoutRef.current as HTMLDivElement;
      const highlighted = current.querySelector(`.a-list__item:nth-child(${cursor + 1})`);
      highlighted?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      highlighted && scrollBelowStickyHeader(highlighted);
    }
  }, [cursor]);

  const scrollBelowStickyHeader = (element: Element) => {
    const header = stickyHeaderRef.current;
    const scrollContainer = header?.parentElement;
    if (!header || !scrollContainer) return;
    const hiddenHeight = header.getBoundingClientRect().bottom - element.getBoundingClientRect().top;
    if (hiddenHeight > 0) scrollContainer.scrollTop -= hiddenHeight;
  };

  const isInsideFlyout = (element: EventTarget | null) => {
    const flyout = flyoutRef.current as HTMLDivElement | null;
    return !!flyout?.contains(element as Node);
  };

  const handleStateChange = (state: boolean) => {
    setIsOpen(state);
  };

  const closeFlyout = () => {
    setIsOpen(false);
    setCursor(-1);
  };

  const handleInput = (val: string) => {
    setInput(val);
    setIsOpen(true);
    if (selectedValue && !val) {
      setSelected('');
      !multiple && onChange && onChange('', name);
    }
    onInputChange && onInputChange(val, name);
  };

  const selectValue = (val: string, silence = false) => {
    if (!multiple && value !== '' && (!value || value === val)) {
      const actualValue = items?.find((i) => i.value === val);
      handleInput(actualValue?.label || '');
      setSelected(actualValue?.value || '');
      closeFlyout();
    }
    !silence && onChange && onChange(val, name);
  };

  const selectMultiple = (val: string) => {
    const actualValue = items?.find((i) => i.value === val);
    actualValue && setSelected(actualValue.value);
    const newSelectedMultiple = !selectedMultiple.includes(val)
      ? [...selectedMultiple, val].filter((v) => v !== '')
      : selectedMultiple.filter((value) => value !== val);
    setSelectedMultiple(newSelectedMultiple);
    onChange && onChange(newSelectedMultiple, name);
  };

  const setValueBack = () => {
    const actualValue = items?.find((i) => i.value === selectedValue);
    if (actualValue && fieldValue?.length && actualValue.label !== fieldValue) {
      handleInput(actualValue.label);
    }
    closeFlyout();
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (stickyHeader && isInsideFlyout(e.relatedTarget)) return;
    setValueBack();
  };

  const handleStickyHeaderBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (isInsideFlyout(e.relatedTarget)) return;
    setValueBack();
  };

  const onEnter = () => {
    const highlighted = results && results[cursor];
    if (highlighted) {
      multiple ? selectMultiple(highlighted.value) : selectValue(highlighted.value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;
    const totalResults = results?.length || 0;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setCursor(cursor === -1 ? 0 : (cursor + 1) % totalResults);
        return setIsOpen(true);
      case 'ArrowUp':
        e.preventDefault();
        setCursor(cursor === -1 ? totalResults - 1 : cursor - 1 < 0 ? totalResults - 1 : cursor - 1);
        return setIsOpen(true);
      case 'Enter':
        e.preventDefault();
        return onEnter();
      case 'Escape':
        return closeFlyout();
    }
  };

  const isValueActive = (val: string) => {
    return multiple ? selectedMultiple.includes(val) : val === selectedValue;
  };

  return (
    <Flyout
      scrollable
      hasPadding={false}
      qa={qa}
      ariaHaspopup="listbox"
      className="m-autocomplete"
      trigger={
        <TextField
          id={id}
          name={name}
          label={label}
          onBlur={handleInputBlur}
          onFocus={() => setIsOpen(true)}
          value={fieldValue}
          onChange={(e) => handleInput(e.target.value)}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendant}
          onKeyDown={handleKeyDown}
          description={description}
          required={required}
          state={state}
          addOn={addOn ? { ...addOn, content: addOn.content } : undefined}
          disabled={disabled}
        />
      }
      ref={flyoutRef}
      open={isOpen}
      onStateChange={handleStateChange}
    >
      {stickyHeader ? (
        <div
          className="m-autocomplete__sticky-header"
          ref={stickyHeaderRef}
          onMouseDown={(e) => e.preventDefault()}
          onBlur={handleStickyHeaderBlur}
        >
          {stickyHeader}
        </div>
      ) : null}
      {results && results.length ? (
        <FunctionalList
          id={listboxId}
          role="listbox"
          ariaLabel={label}
          ariaMultiselectable={multiple ? true : undefined}
          lined
          onItemClick={(v) => {
            multiple ? selectMultiple(v) : selectValue(v);
          }}
        >
          {results.map((r, i) => {
            const subLabelId = r.subLabel ? getSubLabelId(r.key || r.value) : undefined;

            return (
              <ListItem
                id={getOptionId(r.value)}
                role="option"
                tabIndex={-1}
                highlighted={i === cursor}
                iconLeft={r.iconLeft}
                iconRight={r.iconRight}
                onMouseDown={(e) => e.preventDefault()}
                active={isValueActive(r.value)}
                ariaSelected={isValueActive(r.value)}
                ariaDescribedby={subLabelId}
                name={r.value}
                link={{ href: '' }}
                key={r.key || r.value}
              >
                {r.label}
                {r.subLabel ? (
                  <span id={subLabelId} className="small sub-label" aria-hidden="false">
                    {r.subLabel}
                  </span>
                ) : null}
              </ListItem>
            );
          })}
        </FunctionalList>
      ) : (
        <FunctionalList lined>
          <ListItem id="aui-autocomplete-no-results">
            <small>{noResultsText}</small>
          </ListItem>
        </FunctionalList>
      )}
    </Flyout>
  );
}

export default Autocomplete;