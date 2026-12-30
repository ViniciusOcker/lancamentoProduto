import React from 'react';
import Digito from './Digito';

class Dia extends React.Component {
  render() {
    const dia = Math.max(0, Math.min(999, Math.floor(Number(this.props.dia) || 0)));
    const digitos = [
      Math.floor(dia / 100),
      Math.floor((dia % 100) / 10),
      dia % 10
    ];
    const primeiroNaoZero = digitos.findIndex(d => d !== 0);
    const inicioVisivel = primeiroNaoZero === -1 ? 2 : primeiroNaoZero;

    return (
      <div className="Dia">
        {digitos.map((digito, index) => (
          <Digito
            key={index}
            number={digito}
            tamanho={6}
            oculto={index < inicioVisivel}
          />
        ))}
      </div>
    );
  }
}

export default Dia;
