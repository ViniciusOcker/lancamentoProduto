import './Crono.css';
import React from 'react';
import Time from './Time';
import Dia from './Dia';

class Crono extends React.Component {
  render() {
    let time = this.props.time;
    let dia = null;
    let tamanhoTime = 6;
    if (time.dia === 0) {
        time.dias = false;
    }
    else{
        time.dias = true;
        tamanhoTime = tamanhoTime - 2;
        dia = <Dia dia={time.dia}/>
    }
    if(time.dia === 0 && time.hora === 0 && time.minuto === 0 && time.segundo === 0){
        return(<h1 className='Aguarde'>Aguarde <span className='ponto1'>.</span><span className='ponto2'>.</span><span className='ponto3'>.</span></h1>)
    }
    else{
        return (<div className='Crono'>
            {dia}
            <Time time={time} tamanho={tamanhoTime}/>
        </div>);
    }
  }
}
export default Crono;