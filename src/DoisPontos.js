import './doispontos.css';
import React from 'react';

class DoisPontos extends React.Component {
  render() {
    let grossura = 2 * this.props.tamanho;
    return (
        <div style={{margin: 5 * this.props.tamanho}} className="doisPontos">
            <div style={{width: grossura + 'px', height: grossura + 'px',left: 5 + 'px', top: (5*this.props.tamanho) + 'px'}}></div>
            <div style={{width: grossura + 'px', height: grossura + 'px',left: 5 + 'px', top: (15*this.props.tamanho) + 'px'}} className="pontoBaixo"></div>
        </div>
    );
  }
}
export default DoisPontos;