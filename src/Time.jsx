import React from 'react';
import Digito from './Digito';
import DoisPontos from './DoisPontos';

class Time extends React.Component {
  render() {
    const time = this.props.time;
    const temDia = this.props.temDia === true || time.dias === true;
    const tamanho = this.props.tamanho || 4;

    const d1 = Math.floor(time.hora / 10);
    const d2 = time.hora % 10;
    const d3 = Math.floor(time.minuto / 10);
    const d4 = time.minuto % 10;
    const d5 = Math.floor(time.segundo / 10);
    const d6 = time.segundo % 10;

    const mostrarHora = time.hora !== 0 || temDia;
    const mostrarMinuto = time.hora !== 0 || time.minuto !== 0 || temDia;

    let ocultarD1 = false;
    let ocultarD3 = false;
    let ocultarD5 = false;
    if (!temDia) {
      if (mostrarHora) {
        ocultarD1 = d1 === 0;
      } else if (mostrarMinuto) {
        ocultarD3 = d3 === 0;
      } else {
        ocultarD5 = d5 === 0;
      }
    }

    return (
      <div className="Time">
        {mostrarHora && (
          <>
            <Digito number={d1} tamanho={tamanho} oculto={ocultarD1} />
            <Digito number={d2} tamanho={tamanho} />
            <DoisPontos tamanho={tamanho} />
          </>
        )}
        {mostrarMinuto && (
          <>
            <Digito number={d3} tamanho={tamanho} oculto={ocultarD3} />
            <Digito number={d4} tamanho={tamanho} />
            <DoisPontos tamanho={tamanho} />
          </>
        )}
        <Digito number={d5} tamanho={tamanho} oculto={ocultarD5} />
        <Digito number={d6} tamanho={tamanho} />
      </div>
    );
  }
}

export default Time;
