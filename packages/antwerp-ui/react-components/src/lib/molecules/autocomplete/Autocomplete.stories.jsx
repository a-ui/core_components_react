import { QA_PROP_STORY } from '../../../constants/stories.settings';
import { Autocomplete } from './Autocomplete';

Autocomplete.displayName = 'Autocomplete';

export default {
  title: 'React/Molecules/Autocomplete',
  component: Autocomplete,
  parameters: {
    docs: {
      description: {
        component: 'The `Autocomplete` component is a normal text input enhanced by a pannel of filtered suggestions.'
      }
    }
  },
  args: {
    name: 'aui-autocomplete',
    items: [
      { label: 'Acadia', value: '1', iconLeft: 'pin', iconRight: 'rating-star' },
      { label: 'American Samoa', value: '2', iconLeft: 'pin' },
      { label: 'Arches', value: '3', iconLeft: 'pin' },
      { label: 'Canyonlands', value: '4', iconLeft: 'pin', iconRight: 'rating-star' },
      { label: 'Capitol Reef', value: '5', iconLeft: 'pin' }
    ],
    label: 'National Parks',
    noResultsText: 'Sorry, niet gevonden',
    multiple: false,
    required: false,
    addOn: {
      type: 'icon',
      placement: 'left',
      content: 'a11y'
    }
  },
  argTypes: {
    name: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' }
      },
      description:
        'The `name` prop; is set on the `input` HTML element of the `Autocomplete` component. It is also returned by `onChange` and `onInputChange` to identify the component.'
    },
    items: {
      control: { type: 'array' },
      table: {
        type: { summary: 'array' },
        defaultValue: { summary: '[]' }
      },
      description:
        'The `items` prop control the results from the dropdown in the `Autocomplete` component. These `items` are objects in the format of `{ label: "", subLabel?: "", value: "", key?: "", iconLeft?: "", iconRight?: "" }`, where `iconLeft` and `iconRight` are icon names shown before or after the label of the result.'
    },
    filterFunction: {
      control: { type: 'function' },
      table: {
        type: { summary: 'function' },
        defaultValue: { summary: 'case-insensitive label match' }
      },
      description:
        'Function to replace the default search behaviour of the `Autocomplete` component, e.g. to implement fuzzy search. The first parameter of this function is the list of `items`, the second parameter is the current search term (an empty string when nothing is typed). It should return the items to show, in the order they should appear. The returned items should be a subset of `items`. By default, items are shown when their `label` contains the search term (case-insensitive).'
    },
    label: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: '' }
      },
      description: 'The label of the `Autocomplete` component.'
    },
    noResultsText: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'Geen resultaten' }
      },
      description: 'The text when no item match the provided search term.'
    },
    stickyHeader: {
      control: { type: false },
      table: {
        type: { summary: 'ReactNode' }
      },
      description:
        'React Node(s) shown at the top of the results list of the `Autocomplete` component. This content stays visible while scrolling through the results and is also shown when there are no results, e.g. a "current location" button in an address picker. Clicking inside it keeps the dropdown open, and keyboard users can reach it by tabbing from the input field.'
    },
    multiple: {
      control: { type: 'boolean' },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: false }
      },
      description:
        'The `multiple` (if set to `true`) prop will allow the user to select multiple values. The representation of those values is free to chose (e.g. use `Tag` components)'
    },
    required: {
      control: { type: 'boolean' },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: false }
      },
      description:
        'The `required` prop adds a red asterisk to the `Autocomplete` label and adds the required attribute to the HTML input field.'
    },
    inputValue: {
      table: {
        type: { summary: 'string' }
      },
      description:
        'The `inputValue` prop controls the value of the `Autocomplete` input field. This prop makes the `Autocomplete` a controlled component and should be used together with `onInputChange`.'
    },
    value: {
      table: {
        type: { summary: 'string | string[]' }
      },
      description:
        'The `value` prop controls the value of the selected `Autocomplete` item. This prop makes the `Autocomplete` a controlled component and should be used together with `onChange`. When `multiple` is `true` the value should be an array of strings.'
    },
    id: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: 'aui-autocomplete' }
      },
      description: 'The `id` prop; set on the `input` HTML element of the `Autocomplete` component.'
    },
    description: {
      control: { type: 'text' },
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: '' }
      },
      description:
        'The `description` prop adds a description or hint text between the label and the inputfield of the `Autocomplete`component'
    },
    state: {
      control: { type: 'select' },
      options: ['', 'error', 'success'],
      table: {
        type: { summary: 'select' }
      },
      description:
        'When the `Autocomplete` is associated with a success or error state, the border of the inputfield as well as the description above will match to that thematic colour together with an identifiable icon.'
    },
    disabled: {
      control: { type: 'boolean' },
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: false }
      },
      description:
        'When an input field is disabled, the container takes on a light grey fill, while the enclosed form inputs and add-ons are also rendered in lighter, muted greys without any interaction.'
    },
    addOn: {
      control: { type: 'object' },
      table: {
        type: { summary: 'object' }
      },
      description:
        'Set this prop to add a leading or trailing add-on (icon or spinner) inside the input field of the `Autocomplete` component. Addons have the following properties: `type`, `content` and `placement`, where `type` is either `icon`, `text` or `spinner`, `content` is either an icon name or a textual pre- or suffix and `placement` is either `left` or `right`.'
    },
    onChange: {
      control: { type: 'function' },
      table: {
        type: { summary: ' function' }
      },
      action: 'onChange',
      description:
        'Function triggered when selecting an option from the `Autocomplete` dropdown. The first parameter of this function is the selected value, the second parameter is the `name` of the `Autocomplete` component. When the `multiple` prop is set to `true`, the value is an array.'
    },
    onInputChange: {
      control: { type: 'function' },
      table: {
        type: { summary: ' function' }
      },
      action: 'onInputChange',
      description:
        'Function triggered when the input field value changes. The first parameter of this function is the input, the second parameter is the given component name.'
    },
    qa: QA_PROP_STORY
  }
};

const Template = (args) => (
  <div style={{ minHeight: '18rem' }}>
    <Autocomplete {...args} />
  </div>
);
export const autocomplete = Template.bind({});
