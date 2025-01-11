import { render, screen } from '@testing-library/react';
import Home from '../app/page';

test('renders AI Chat Platform heading', () => {
  render(<Home />);
  const heading = screen.getByText(/AI Chat Platform/i);
  expect(heading).toBeInTheDocument();
});
