import { Component } from "react";

/* Qualquer falha no mundo 3D (GLB corrompido, WebGL perdido) some em
   silêncio: o HeroFallback continua no lugar, o site nunca quebra. */
export default class ThreeErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Falha no 3D — usando fallback estático:", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
