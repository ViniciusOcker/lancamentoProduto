import './Digito.css';
import React from 'react';

class Digito extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      current: props.number,
      previous: null,
      transitionId: 0
    };
    this.handleAnimationEnd = this.handleAnimationEnd.bind(this);
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    if (nextProps.number !== prevState.current) {
      return {
        previous: prevState.current,
        current: nextProps.number,
        transitionId: prevState.transitionId + 1
      };
    }
    return null;
  }

  handleAnimationEnd() {
    if (this.state.previous !== null) {
      this.setState({ previous: null });
    }
  }

  render() {
    const { current, previous, transitionId } = this.state;
    const tamanho = this.props.tamanho || 4;
    const oculto = this.props.oculto === true;
    const fontSize = `clamp(1.75rem, ${tamanho * 2.4}vw, ${(tamanho * 1.65).toFixed(1)}rem)`;

    return (
      <span
        className={`digito${oculto ? ' digito-oculto' : ''}`}
        style={{ fontSize, visibility: oculto ? 'hidden' : 'visible' }}
        aria-hidden={oculto ? 'true' : undefined}
      >
        {previous !== null && (
          <span
            key={`saida-${transitionId}`}
            className="digito-camada digito-saida"
            onAnimationEnd={this.handleAnimationEnd}
          >
            {previous}
          </span>
        )}
        <span
          key={`atual-${transitionId}`}
          className={`digito-camada${transitionId > 0 ? ' digito-entrada' : ''}`}
        >
          {current}
        </span>
      </span>
    );
  }
}

export default Digito;
