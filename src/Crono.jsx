import './Crono.css';
import React from 'react';
import Time from './Time';
import Dia from './Dia';

class Crono extends React.Component {
  render() {
    const time = this.props.time;
    const temDia = time.dia > 0;

    if (time.dia === 0 && time.hora === 0 && time.minuto === 0 && time.segundo === 0) {
      return (
        <h1 className='Aguarde'>
          Aguarde <span className='ponto1'>.</span><span className='ponto2'>.</span><span className='ponto3'>.</span>
        </h1>
      );
    }

    return (
      <div className='Crono'>
        {temDia && <Dia dia={time.dia} />}
        <Time time={time} tamanho={temDia ? 4 : 6} temDia={temDia} />
      </div>
    );
  }
}

export default Crono;
