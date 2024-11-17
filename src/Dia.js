import React from 'react';
import Digito from './DigitoRetro';

class Dia extends React.Component {
    render(){
        let tamanho = 6;
        let dia = this.props.dia;
        let d1 = Math.floor(dia/100);
        dia = dia%100;
        let d2 = Math.floor(dia/10);
        let d3 = this.props.dia%10;
        return(
            <div style={{display: 'flex', alignSelf: 'center', height: 210 + 'px'}}>
                <Digito number={d1} tamanho={tamanho}/>
                <Digito number={d2} tamanho={tamanho}/>
                <Digito number={d3} tamanho={tamanho}/>
            </div>
        )
    }
}
export default Dia;