import jest from 'jest-mock';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Autocomplete } from './Autocomplete';

window.HTMLElement.prototype.scrollIntoView = function () {
  return true;
};

describe('Autocomplete', () => {
  const items = [
    { label: 'Acadia', value: '1' },
    { label: 'American Samoa', value: '2' },
    { label: 'Bryce Canyon', subLabel: 'A landscape of jagged red rock formations.', value: '3' },
    { label: 'Canyonlands', value: '4' }
  ];

  it('should render successfully', () => {
    const { baseElement } = render(<Autocomplete />);
    expect(baseElement).toBeTruthy();
  });

  it('should set the data-qa attribute', () => {
    const { container } = render(<Autocomplete qa="autocomplete-qa" />);
    expect(container.getElementsByClassName('m-flyout')[0].getAttribute('data-qa') === 'autocomplete-qa').toEqual(true);
  });

  it('should render the correct label for the autocomplete', () => {
    const { baseElement } = render(<Autocomplete label="Hello" />);
    expect(baseElement.querySelector('label')?.textContent === 'Hello').toBeTruthy();
  });

  it('should render the no results lists if no items are provided', () => {
    const { findByText } = render(<Autocomplete label="Hello" />);
    expect(findByText('Geen resultaten')).toBeTruthy();
  });

  it('should render the list items', () => {
    const { findByText } = render(<Autocomplete items={items} />);
    expect(findByText('Acadia')).toBeTruthy();
    expect(findByText('Canyonlands')).toBeTruthy();
  });

  it('should call onInputChange when text is typed', () => {
    const mockOnChange = jest.fn();
    const { getByRole } = render(<Autocomplete label="InputChangeTest" onInputChange={mockOnChange} />);
    const input = getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Aca' } });
    expect(mockOnChange).toHaveBeenCalled();
  });

  it('should filter the results', async () => {
    const { getByRole, queryAllByText } = render(<Autocomplete items={items} />);
    const input = getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Aca' } });
    expect(queryAllByText('Canyonlands')).toEqual([]);
  });

  it('should call filterFunction with the items and an empty search term when nothing is typed', () => {
    const mockFilterFunction = jest.fn((filterableItems: typeof items) => filterableItems);
    render(<Autocomplete items={items} filterFunction={mockFilterFunction} />);
    expect(mockFilterFunction).toHaveBeenCalledWith(items, '');
  });

  it('should call filterFunction with the typed search term', () => {
    const mockFilterFunction = jest.fn((filterableItems: typeof items) => filterableItems);
    const { getByRole } = render(<Autocomplete items={items} filterFunction={mockFilterFunction} />);
    fireEvent.change(getByRole('combobox'), { target: { value: 'cnl' } });
    expect(mockFilterFunction).toHaveBeenCalledWith(items, 'cnl');
  });

  it('should only render the items returned by filterFunction', () => {
    const { getByRole, getByText, queryByText } = render(<Autocomplete items={items} filterFunction={() => [items[3]]} />);
    fireEvent.change(getByRole('combobox'), { target: { value: 'cnl' } });
    expect(getByText('Canyonlands')).toBeTruthy();
    expect(queryByText('Acadia')).toBeNull();
  });

  it('should render the no results text when filterFunction returns no items', () => {
    const { getByRole, getByText } = render(<Autocomplete items={items} filterFunction={() => []} />);
    fireEvent.change(getByRole('combobox'), { target: { value: 'Acadia' } });
    expect(getByText('Geen resultaten')).toBeTruthy();
  });

  it('should keep the order returned by filterFunction for keyboard selection', () => {
    const mockOnChange = jest.fn();
    const { getByRole } = render(
      <Autocomplete
        name="custom-filter"
        items={items}
        filterFunction={(filterableItems) => [...filterableItems].reverse()}
        onChange={mockOnChange}
      />
    );
    const input = getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(mockOnChange).toHaveBeenCalledWith('4', 'custom-filter');
  });

  it('should call onChange when an item is clicked', async () => {
    const mockOnChange = jest.fn();
    const { getByRole, getByText } = render(<Autocomplete name="name" onChange={mockOnChange} items={items} />);
    const input = getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Aca' } });
    fireEvent.click(getByText('Acadia'));
    fireEvent.mouseDown(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith('1', 'name');
  });

  it('should set value back if not complete empty', async () => {
    const mockOnChange = jest.fn();
    const { getByRole, getByText } = render(<Autocomplete name="name" onChange={mockOnChange} items={items} />);
    const input = getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Aca' } });
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith('1', 'name');
    fireEvent.change(input, { target: { value: 'Ac' } });
    fireEvent.blur(input);
    expect(input.getAttribute('value')).toEqual('Acadia');
  });

  it('should be able to use keyboard controls with Autocomplete', () => {
    const mockOnChange = jest.fn();
    const { baseElement, getByRole, getByText } = render(
      <Autocomplete name="keyboard-test" items={items} onChange={mockOnChange} />
    );
    const input = getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'ArrowDown', code: 40 });
    expect(baseElement.getElementsByClassName('m-flyout')[0].className.includes('is-open')).toBeTruthy();
    expect(getByText('Acadia').parentElement?.className).toContain('is-highlighted');
    fireEvent.keyDown(input, { key: 'ArrowDown', code: 40 });
    fireEvent.keyDown(input, { key: 'ArrowUp', code: 38 });
    fireEvent.keyDown(input, { key: 'ArrowUp', code: 38 });
    expect(getByText('Canyonlands').parentElement?.className).toContain('is-highlighted');
    fireEvent.keyDown(input, { key: 'Enter', code: 13 });
    expect(mockOnChange).toHaveBeenCalledWith('4', 'keyboard-test');
  });

  it('should be controlled if the props are provided', () => {
    const { getByRole } = render(<Autocomplete inputValue="Hello" value="2" />);
    const input = getByRole('combobox');
    expect(input.getAttribute('value')).toEqual('Hello');
  });

  it('should call onChange when input is emptied', async () => {
    const mockOnChange = jest.fn();
    const { getByRole, getByText } = render(<Autocomplete name="name" onChange={mockOnChange} items={items} />);
    const input = getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Aca' } });
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith('1', 'name');
    fireEvent.change(input, { target: { value: '' } });
    expect(mockOnChange).toHaveBeenCalledWith('', 'name');
  });

  it('should be able to use keyboard controls even without items', () => {
    const { baseElement, getByRole } = render(<Autocomplete name="keyboard-test" />);
    const input = getByRole('combobox');
    fireEvent.keyDown(input, { key: 'ArrowUp', code: 38 });
    fireEvent.keyDown(input, { key: 'ArrowDown', code: 40 });
    fireEvent.keyDown(input, { key: 'UNKNOWN', code: 2332 });
    expect(baseElement).toBeTruthy();
  });

  it('should close options when pressing escape', () => {
    const { baseElement, getByRole } = render(<Autocomplete />);
    const input = getByRole('combobox');
    fireEvent.click(input);
    expect(baseElement.getElementsByClassName('m-flyout')[0].className.includes('is-open')).toBeTruthy();
    fireEvent.keyDown(input, { key: 'Escape', code: 27 });
    expect(baseElement.getElementsByClassName('m-flyout')[0].className.includes('is-open')).toBeFalsy();
  });

  it('should select multiple options', () => {
    const mockOnChange = jest.fn();
    const { getByRole, getByText } = render(
      <Autocomplete multiple name="name" items={items} onChange={mockOnChange} />
    );
    const input = getByRole('combobox');
    fireEvent.click(input);
    fireEvent.click(getByText('Acadia'));
    fireEvent.click(getByText('Canyonlands'));
    expect(mockOnChange).toHaveBeenCalledWith(['1', '4'], 'name');
  });

  it('should unselect an item when clicking on it if it is selected', () => {
    const mockOnChange = jest.fn();
    const { getByRole, getByText } = render(
      <Autocomplete multiple name="name" items={items} onChange={mockOnChange} />
    );
    const input = getByRole('combobox');
    fireEvent.click(input);
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith(['1'], 'name');
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith([], 'name');
  });

  it('should handle multiple values with keyboard controls', () => {
    const mockOnChange = jest.fn();
    const { getByRole } = render(<Autocomplete multiple name="name" items={items} onChange={mockOnChange} />);
    const input = getByRole('combobox');
    fireEvent.click(input);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(mockOnChange).toHaveBeenCalledWith(['1', '2'], 'name');
  });

  it('should update state if selection prop changes', () => {
    const mockOnChange = jest.fn();
    let selection = ['1', '2', '3'];
    const { rerender, getByRole, getByText } = render(
      <Autocomplete value={selection} items={items} multiple name="name" onChange={mockOnChange} />
    );
    const input = getByRole('combobox');
    fireEvent.click(input);
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith(['2', '3'], 'name');

    selection = ['1', '2'];
    rerender(<Autocomplete value={selection} items={items} multiple name="name" onChange={mockOnChange} />);
    fireEvent.click(input);
    fireEvent.click(getByText('Acadia'));
    expect(mockOnChange).toHaveBeenCalledWith(['2'], 'name');
  });

  it('should render with an addon', () => {
    const { baseElement } = render(
      <Autocomplete
        addOn={{
          type: 'spinner',
          placement: 'left'
        }}
      />
    );
    expect(baseElement.getElementsByClassName('has-spinner').length).toBeTruthy();
  });

  it('should render an icon before the label of a result when iconLeft is defined', () => {
    const { getByText } = render(
      <Autocomplete items={[{ label: 'Acadia', value: '1', iconLeft: 'location-target' }]} />
    );
    const resultContent = getByText('Acadia').parentElement;
    expect(resultContent?.firstElementChild?.className).toContain('ai-location-target');
  });

  it('should render an icon after the label of a result when iconRight is defined', () => {
    const { getByText } = render(
      <Autocomplete items={[{ label: 'Acadia', value: '1', iconRight: 'location-target' }]} />
    );
    const resultContent = getByText('Acadia').parentElement;
    expect(resultContent?.lastElementChild?.className).toContain('ai-location-target');
  });

  it('should not render icons in results without iconLeft or iconRight', () => {
    const { baseElement } = render(<Autocomplete items={items} />);
    expect(baseElement.querySelectorAll('.a-list__content .ai').length).toBe(0);
  });

  describe('stickyHeader', () => {
    const stickyHeader = <button type="button">Current location</button>;
    const isFlyoutOpen = (baseElement: HTMLElement) =>
      baseElement.getElementsByClassName('m-flyout')[0].className.includes('is-open');

    it('should render the sticky header above the results', () => {
      const { getByText } = render(<Autocomplete items={items} stickyHeader={stickyHeader} />);
      const header = getByText('Current location').parentElement;
      expect(header?.className).toEqual('m-autocomplete__sticky-header');
      expect(header?.nextElementSibling?.textContent).toContain('Acadia');
    });

    it('should render the sticky header when there are no results', () => {
      const { getByText } = render(<Autocomplete stickyHeader={stickyHeader} />);
      expect(getByText('Current location')).toBeTruthy();
      expect(getByText('Geen resultaten')).toBeTruthy();
    });

    it('should call the click handler of the sticky header content', () => {
      const mockOnClick = jest.fn();
      const { getByText } = render(
        <Autocomplete
          stickyHeader={
            <button type="button" onClick={mockOnClick}>
              Current location
            </button>
          }
        />
      );
      fireEvent.click(getByText('Current location'));
      expect(mockOnClick).toHaveBeenCalled();
    });

    it('should prevent the input from losing focus when pressing inside the sticky header', () => {
      const { getByText } = render(<Autocomplete stickyHeader={stickyHeader} />);
      expect(fireEvent.mouseDown(getByText('Current location'))).toBe(false);
    });

    it('should keep the results open when focus moves from the input to the sticky header', () => {
      const { baseElement, getByRole, getByText } = render(<Autocomplete stickyHeader={stickyHeader} />);
      const input = getByRole('combobox');
      fireEvent.focus(input);
      fireEvent.blur(input, { relatedTarget: getByText('Current location') });
      expect(isFlyoutOpen(baseElement)).toBeTruthy();
    });

    it('should close the results when focus leaves the sticky header', () => {
      const { baseElement, getByRole, getByText } = render(<Autocomplete stickyHeader={stickyHeader} />);
      const input = getByRole('combobox');
      const button = getByText('Current location');
      fireEvent.focus(input);
      fireEvent.blur(input, { relatedTarget: button });
      fireEvent.blur(button, { relatedTarget: document.body });
      expect(isFlyoutOpen(baseElement)).toBeFalsy();
    });

    it('should keep the results open when focus moves from the sticky header back to the input', () => {
      const { baseElement, getByRole, getByText } = render(<Autocomplete stickyHeader={stickyHeader} />);
      const input = getByRole('combobox');
      const button = getByText('Current location');
      fireEvent.focus(input);
      fireEvent.blur(input, { relatedTarget: button });
      fireEvent.blur(button, { relatedTarget: input });
      expect(isFlyoutOpen(baseElement)).toBeTruthy();
    });

    it('should close the results when focus moves into the results without a sticky header', () => {
      const { baseElement, getByRole } = render(<Autocomplete items={items} />);
      const input = getByRole('combobox');
      fireEvent.focus(input);
      fireEvent.blur(input, { relatedTarget: baseElement.getElementsByClassName('m-flyout__content')[0] });
      expect(isFlyoutOpen(baseElement)).toBeFalsy();
    });

    it('should scroll the highlighted item out from under the sticky header', () => {
      const { getByRole, getByText } = render(<Autocomplete items={items} stickyHeader={stickyHeader} />);
      const header = getByText('Current location').parentElement as HTMLDivElement;
      const scrollContainer = header.parentElement as HTMLDivElement;
      Object.defineProperty(scrollContainer, 'scrollTop', { value: 100, writable: true });
      header.getBoundingClientRect = () => ({ bottom: 50 } as DOMRect);
      const input = getByRole('combobox');
      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(scrollContainer.scrollTop).toEqual(50);
    });

    it('should not scroll when the highlighted item is visible below the sticky header', () => {
      const { getByRole, getByText } = render(<Autocomplete items={items} stickyHeader={stickyHeader} />);
      const header = getByText('Current location').parentElement as HTMLDivElement;
      const scrollContainer = header.parentElement as HTMLDivElement;
      Object.defineProperty(scrollContainer, 'scrollTop', { value: 100, writable: true });
      const input = getByRole('combobox');
      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      expect(scrollContainer.scrollTop).toEqual(100);
    });
  });
});
