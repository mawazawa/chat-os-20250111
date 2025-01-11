import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/utils';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';

describe('Select Component', () => {
  // Test case: Component renders correctly
  it('renders select component with trigger text', () => {
    render(
      <Select>
        <SelectTrigger>Choose an option</SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Option 1</SelectItem>
          <SelectItem value="2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    );

    expect(screen.getByText('Choose an option')).toBeInTheDocument();
  });

  // Test case: Select opens on click
  it('opens select content when trigger is clicked', async () => {
    const { user } = render(
      <Select>
        <SelectTrigger>Choose an option</SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Option 1</SelectItem>
          <SelectItem value="2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByText('Choose an option');
    await user.click(trigger);

    expect(screen.getByText('Option 1')).toBeVisible();
    expect(screen.getByText('Option 2')).toBeVisible();
  });

  // Test case: Selection changes trigger text
  it('updates trigger text when option is selected', async () => {
    const { user } = render(
      <Select defaultValue="1">
        <SelectTrigger>Choose an option</SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Option 1</SelectItem>
          <SelectItem value="2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByText('Option 1');
    await user.click(trigger);

    const option2 = screen.getByText('Option 2');
    await user.click(option2);

    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });
});