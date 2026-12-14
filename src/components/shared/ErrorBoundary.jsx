import { Component } from 'react'
import { reportError } from '../../utils/telemetry'

/** Renders `fallback` (element or function(error)) if children throw. */
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error, info) {
    // Chandransh : Koi bhi component crash ho toh central telemetry ko componentStack ke saath report karo.
    reportError(error, {
      boundary: this.props.name || 'ErrorBoundary',
      componentStack: info?.componentStack?.slice(0, 300),
    })
    this.props.onError?.(error)
  }
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const f = this.props.fallback
    return typeof f === 'function' ? f(error) : (f ?? null)
  }
}
