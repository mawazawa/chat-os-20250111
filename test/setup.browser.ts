import { vi } from 'vitest'

// Mock scrollIntoView
if (typeof window !== 'undefined') {
  Element.prototype.scrollIntoView = vi.fn()

  // Mock pointer capture methods
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn()
}

// Clean up mocks after each test
afterEach(() => {
  vi.clearAllMocks()
})