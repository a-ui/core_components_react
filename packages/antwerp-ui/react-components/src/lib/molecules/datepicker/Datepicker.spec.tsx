import jest from 'jest-mock';
import { fireEvent, render, waitFor, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Datepicker } from './Datepicker';
import { vi } from 'vitest';
import { __resetIconCache } from '../../base/icon/Icon';

describe('UI Components - Molecules - Datepicker', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    // The Icon component fetches an SVG sprite on mount and renders nothing when that fails.
    // Mock it so the tests do not depend on network access to the CDN.
    __resetIconCache();
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, statusText: 'OK', text: () => Promise.resolve('<svg></svg>') })
    ) as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('should render successfully', () => {
    const { baseElement } = render(<Datepicker />);
    expect(baseElement).toBeTruthy();
  });

  it('should format the value based on the provided `format`', () => {
    const { baseElement } = render(
      <Datepicker value={new Date(Date.parse('18 May 2020 00:12:00 GMT')).toISOString()} format="dd/MM" />
    );
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    expect(input.value).not.toBe('18/05/2020');
    expect(input.value).toBe('18/05');
  });

  it('should open the calendar', () => {
    const { baseElement, getByRole } = render(<Datepicker />);
    const button = getByRole('button');
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
    fireEvent.click(button);
    expect(baseElement.querySelector('.is-open')).toBeTruthy();
  });

  it('should close the calendar when clicking outside of it', () => {
    const { baseElement, getByRole } = render(<Datepicker />);
    const button = getByRole('button');
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
    fireEvent.click(button);
    expect(baseElement.querySelector('.is-open')).toBeTruthy();
    fireEvent.click(input);
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
  });

  it('should control the open state of calendar with keyboard', async () => {
    const { baseElement } = render(<Datepicker />);

    const button = baseElement.getElementsByClassName('ai-calendar')[0] as HTMLSpanElement;
    button.focus();
    expect(button).toHaveFocus();

    fireEvent.keyDown(button, { code: 'Enter' });
    await waitFor(() => {
      expect(baseElement.querySelector('.is-open')).toBeTruthy();
    });

    fireEvent.keyDown(button, { code: 'Enter' });
    await waitFor(() => {
      expect(baseElement.querySelector('.is-open')).toBeFalsy();
    });

    fireEvent.keyDown(button, { code: 'Enter' });
    await waitFor(() => {
      expect(baseElement.querySelector('.is-open')).toBeTruthy();
    });

    const focusedElement = baseElement.querySelector('.m-datepicker button') as HTMLElement;
    fireEvent.keyDown(focusedElement, { code: 'Escape' });
    await waitFor(() => {
      expect(baseElement.querySelector('.is-open')).toBeFalsy();
    });
  });

  it('should set the Datepicker value when selecting a date in the Calendar', () => {
    const mockOnChange = jest.fn();
    const { baseElement, getByRole, getByLabelText } = render(
      <Datepicker value={'2020-05-18'} onChange={mockOnChange} />
    );
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    expect(input.value).toBe('18/05/2020');
    fireEvent.click(getByRole('button'));
    const newDate = getByLabelText('Tuesday 5 May 2020');
    fireEvent.click(newDate);
    expect(mockOnChange).toHaveBeenCalled();
  });

  it('should handleChange on changing the input field value', () => {
    const mockOnChange = jest.fn();
    const { baseElement } = render(<Datepicker onChange={mockOnChange} />);
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '20/05/2020' } });
    expect(mockOnChange).toHaveBeenCalled();
  });

  it('should handleChange on empty input field value', () => {
    const mockOnChange = jest.fn();
    const { baseElement } = render(<Datepicker onChange={mockOnChange} />);
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '20/05/2020' } });
    fireEvent.change(input, { target: { value: '' } });
    expect(mockOnChange).toHaveBeenCalledTimes(2);
  });

  it('should show error text on setting invalid input value', () => {
    const { baseElement, getByText } = render(<Datepicker />);
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'invalid' } });
    expect(getByText('Ongeldige datum')).toBeInTheDocument();
  });

  it('should be able to override the error text with a custom function', () => {
    const { baseElement, getByText } = render(<Datepicker errorMsgFunction={() => 'THIS IS AN ERROR'} />);
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'invalid' } });
    expect(getByText('THIS IS AN ERROR')).toBeInTheDocument();
    render(<Datepicker errorMsgFunction={() => null} />);
  });

  it('does not display error message if invalidDateText is wrong', () => {
    /* eslint-disable-next-line */
    /* @ts-ignore */
    const { baseElement, queryByText } = render(<Datepicker invalidDateText={null} />);
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'invalid' } });
    const errorMessage = queryByText('Ongeldige datum');
    expect(errorMessage).toBeFalsy();
  });

  it('should be able to force an error text with a controlled Datepicker', () => {
    const { getByText, baseElement } = render(<Datepicker invalidDateText={'I AM ALWAYS VISIBLE'} value="" />);
    expect(getByText('I AM ALWAYS VISIBLE')).toBeInTheDocument();
    const input = baseElement.querySelector('#aui-datepicker-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '' } });
    expect(getByText('I AM ALWAYS VISIBLE')).toBeInTheDocument();
  });

  it('sets the dateInvalidError state when a date outside the allowed range is entered', () => {
    const { baseElement, getByText } = render(
      <Datepicker
        value=""
        inputProps={{ label: 'Date' }}
        calendarProps={{
          unavailableFrom: new Date(2023, 4, 1).toISOString(),
          unavailableTo: new Date(2023, 4, 5).toISOString()
        }}
      />
    );
    const input = baseElement.querySelector('#aui-text-field') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '05/06/2023' } });
    expect(getByText('Ongeldige datum')).toBeInTheDocument();
  });

  it('does not show error message if invalidDateText is wrong for value outside date range', () => {
    const { baseElement, queryByText } = render(
      <Datepicker
        value=""
        inputProps={{ label: 'Date' }}
        calendarProps={{
          unavailableFrom: new Date(2023, 4, 1).toISOString(),
          unavailableTo: new Date(2023, 4, 5).toISOString()
        }}
        /* eslint-disable-next-line */
        /* @ts-ignore */
        invalidDateText={null}
      />
    );
    const input = baseElement.querySelector('#aui-text-field') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '05/06/2023' } });

    const errorMessage = queryByText('Ongeldige datum');
    expect(errorMessage).toBeFalsy();
  });

  it('should close the calendar when focus is moved outside of it', async () => {
    const { baseElement, getByRole, container } = render(
      <Datepicker value={new Date(Date.parse('18 May 2020 00:12:00 GMT')).toISOString()} />
    );
    const button = getByRole('button');
    fireEvent.click(button);
    expect(baseElement.querySelector('.is-open')).toBeTruthy();
    const calendar = container.getElementsByClassName('m-datepicker--fixed')[0];
    fireEvent.blur(calendar);
    await waitFor(() => {
      expect(baseElement.querySelector('.is-open')).toBeFalsy();
    });
  });

  it('should allow to open the calendar on the left', async () => {
    const { container } = render(
      <Datepicker openLeft value={new Date(Date.parse('18 May 2020 00:12:00 GMT')).toISOString()} />
    );
    const calendar = container.getElementsByClassName('m-datepicker--left')[0];
    expect(calendar).toBeTruthy();
  });

  it("should render a label above the datepicker component's input field when passed as a prop", () => {
    const label = 'Datepicker component';
    const { getByText } = render(<Datepicker label={label} />);
    expect(getByText(label)).toBeInTheDocument();
  });

  it('should disable icon if iconProps.disabled is true', () => {
    const { baseElement } = render(<Datepicker inputProps={{ disabled: true }} />);
    expect(baseElement.querySelector('is-clickable')).not.toBeTruthy();
  });

  it('should allow to define an onChange listener on input props', () => {
    const mockOnChange = jest.fn();
    const { baseElement } = render(<Datepicker inputProps={{ onChange: mockOnChange }} />);
    const input = baseElement.querySelector('#aui-text-field') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'invalid' } });
    expect(mockOnChange).toHaveBeenCalledTimes(1);
  });


  it('should fallback to theValue if current value prop is not a valid date in handleCalendarDateChange', () => {
    const mockOnChange = jest.fn();
    const { baseElement, getByRole } = render(
      <Datepicker value="not-a-valid-date" onChange={mockOnChange} />
    );

    fireEvent.click(getByRole('button'));
    const dateButton = baseElement.querySelector('.m-datepicker__grid-body button') as HTMLButtonElement;
    fireEvent.click(dateButton);

    expect(mockOnChange).toHaveBeenCalled();
  });

  it('should close the calendar when clicking the icon twice', () => {
    const { baseElement, getByRole } = render(<Datepicker />);
    const button = getByRole('button');

    fireEvent.click(button);
    expect(baseElement.querySelector('.is-open')).toBeTruthy();

    fireEvent.click(button);
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
  });

  it('should call onEscKey and close the calendar when pressing Escape inside the calendar', () => {
    const mockOnEscKey = jest.fn();
    const { baseElement, getByRole } = render(<Datepicker onEscKey={mockOnEscKey} />);
    fireEvent.click(getByRole('button'));
    expect(baseElement.querySelector('.is-open')).toBeTruthy();

    fireEvent.keyDown(baseElement.querySelector('.m-datepicker button') as HTMLElement, { code: 'Escape' });
    expect(mockOnEscKey).toHaveBeenCalledTimes(1);
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
  });

  it('should call onIconClick instead of toggling the calendar when pressing Enter on the icon', () => {
    const mockOnIconClick = jest.fn();
    const { baseElement, getByRole } = render(<Datepicker onIconClick={mockOnIconClick} />);
    fireEvent.keyDown(getByRole('button'), { code: 'Enter' });
    expect(mockOnIconClick).toHaveBeenCalledWith(true);
    expect(baseElement.querySelector('.is-open')).toBeFalsy();
  });

  it('focuses the calendar navigation when there is no selected or available current date', () => {
    vi.useFakeTimers();
    try {
      render(<Datepicker calendarProps={{ unavailable: [new Date().toISOString()] }} />);
      fireEvent.click(screen.getByRole('button'));
      vi.advanceTimersByTime(50);

      expect(document.querySelector('.is-selected')).toBeNull();
      expect(document.querySelector('.m-datepicker__nav-title')).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it('focuses selected date when calendar opens', async () => {
    vi.useFakeTimers();

    render(<Datepicker value="2020-05-18" />);

    fireEvent.click(screen.getByRole('button'));

    vi.advanceTimersByTime(50);

    const selected = document.querySelector('.is-selected');
    expect(selected).toHaveFocus();
  });
});
