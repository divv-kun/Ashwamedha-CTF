import { Component } from 'react'

/** Renders `fallback` (element or function(error)) if children throw. */
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    this.props.onError?.(error)
    console.warn('[Ashwamedha]', error)
  }
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const f = this.props.fallback
    return typeof f === 'function' ? f(error) : (f ?? null)
  }
}
