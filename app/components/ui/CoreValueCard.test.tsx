import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import CoreValueCard from './CoreValueCard'

describe('CoreValueCard', () => {
  it('renders the number, title, description and an icon', () => {
    const { container } = render(<CoreValueCard index={0} title="Integrity" description="We operate responsibly." />)

    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('Integrity')).toBeInTheDocument()
    expect(screen.getByText('We operate responsibly.')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
