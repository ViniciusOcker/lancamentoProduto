import React from 'react';
import Digito from './Digito';
import DoisPontos from './DoisPontos';

class Time extends React.Component {
  render(){
    let time = this.props.time;
    let d1 = Math.floor(time.hora/10);
    let d2 = time.hora%10;
    let d3 = Math.floor(time.minuto/10);
    let d4 = time.minuto%10;
    let d5 = Math.floor(time.segundo/10);
    let d6 = time.segundo%10;
    let tamanho = this.props.tamanho;
    let hora = null;
    let minuto = null;
    if(time.hora !== 0 || time.dias === true){
        hora = <>
            <Digito number={d1} tamanho={tamanho} />
            <Digito number={d2} tamanho={tamanho} />
            <DoisPontos tamanho={tamanho} />
        </>
    }
    if(time.hora !== 0 || time.minuto !== 0 || time.dias === true){
        minuto = <>
            <Digito number={d3} tamanho={tamanho}/>
            <Digito number={d4} tamanho={tamanho}/>
            <DoisPontos tamanho={tamanho}/>
        </>
    }
    return (<div style={{display: 'flex', alignSelf: 'center', height: (36 * tamanho) + 'px'}}>
        {hora}
        {minuto}
        <Digito number={d5} tamanho={tamanho}/>
        <Digito number={d6} tamanho={tamanho}/>
    </div>);
  }
}
  
export default Time;