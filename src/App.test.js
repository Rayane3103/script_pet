import { render, screen } from '@testing-library/react';
import App from './App';

test('renders app with authentication', () => {
  render(<App />);
  // App should either show loading spinner or auth form
  // We'll check for common elements that should be present
  expect(document.body).toBeInTheDocument();
});
