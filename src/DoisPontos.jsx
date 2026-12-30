import './doispontos.css';
import React from 'react';

class DoisPontos extends React.Component {
  render() {
    const tamanho = this.props.tamanho || 4;
    const fontSize = `clamp(1.75rem, ${tamanho * 2.4}vw, ${(tamanho * 1.65).toFixed(1)}rem)`;
    return (
      <span
        className="doisPontos"
        aria-hidden="true"
        style={{ fontSize }}
      ></span>
    );
  }
}

export default DoisPontos;
