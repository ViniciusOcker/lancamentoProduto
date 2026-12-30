import './digito.css';
import React from 'react';

class DigitoRetro extends React.Component {
  render() {
    let tamanho = 10 * this.props.tamanho;
    let grossura = 2 * this.props.tamanho;
    return (
      <div style={{margin: 5 * this.props.tamanho}} className={"digito digito-numero-" + this.props.number}>
        <div style={{width: tamanho + 'px', height:  grossura + 'px', left: grossura + 'px'}} className="segmento-1"></div>
        <div style={{width:  grossura + 'px', height: tamanho + 'px'}} className="segmento-2"></div>
        <div style={{width:  grossura + 'px', height: tamanho + 'px', left: grossura + tamanho + 'px', top:(tamanho*-1) + 'px'}} className="segmento-3"></div>
        <div style={{width: tamanho + 'px', height:  grossura + 'px', left:  grossura + 'px', top: (tamanho*-1) + 'px'}} className="segmento-4"></div>
        <div style={{width:  grossura + 'px', height: tamanho + 'px', top: (tamanho*-1) + 'px'}} className="segmento-5"></div>
        <div style={{width:  grossura + 'px', height: tamanho + 'px', top: (tamanho*-2) + 'px', left: grossura + tamanho + 'px'}} className="segmento-6"></div>
        <div style={{width:  tamanho + 'px', height:  grossura + 'px', top: (tamanho*-2) + 'px', left: grossura + 'px'}} className="segmento-7"></div>
      </div>
    );
  }
}
export default DigitoRetro;