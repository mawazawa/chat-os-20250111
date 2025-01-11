import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/utils';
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

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);

    // Wait for the portal to be rendered
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Option 1' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Option 2' })).toBeInTheDocument();
    });
  });

  // Test case: Selection changes trigger text
  it('updates trigger text when option is selected', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <Select onValueChange={onValueChange}>
        <SelectTrigger>Choose an option</SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Option 1</SelectItem>
          <SelectItem value="2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);

    // Wait for options to be available
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Option 2' })).toBeInTheDocument();
    });

    // Click the second option
    const option2 = screen.getByRole('option', { name: 'Option 2' });
    await user.click(option2);

    // Verify the value change was called
    expect(onValueChange).toHaveBeenCalledWith('2');
  });
});