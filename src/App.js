import './App.css';
import React from "react";
import Crono from './Crono';
import ImagemFundo from './ImagemFundo';

class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      lancamento: null,
      emBreve: false,
      porcetagem: 0,
      time: {
        dia: 0,
        hora: 0,
        minuto: 0,
        segundo: 0
      }};}
  componentDidMount() {
    fetch("/conf.json")
    .then(res => res.json())
    .then(
      (result) => {
        this.setState(prevState => {
          return {
            lancamento: new Date(result.lancamento),
            porcetagem: result.porcetagem,
            emBreve: result.emBreve
          };
        });
      },
      (error) => {
        console.error(error);
        alert(error);
      }
    )
    setInterval(() => {
      let time = {
        dia: 0,
        hora: 0,
        minuto: 0,
        segundo: 0
      }
      if(this.state.lancamento !== null){
        let segundos =  Math.floor((this.state.lancamento - Date.now())/1000);
        if(segundos >= 0){
          time.segundo = segundos;
          time.dia = Math.floor(time.segundo/(24*60*60));
          time.segundo = time.segundo%(24*60*60);
          time.hora = Math.floor(time.segundo/(60*60));
          time.segundo = time.segundo%(60*60);
          time.minuto = Math.floor(time.segundo/(60));
          time.segundo = time.segundo%(60);
        }
        else if(this.state.emBreve === false){
          fetch('/status.json')
          .then(res => res.json())
          .then(
            (result) => {
              if(result.ok === true){
                window.location.reload();
              }
            },
            (error) => {
              console.error(error);
            }
          )
        }
      }
      this.setState(prevState => {
        return {
          time: time,
        };
      });
    }, 1000);
  }
  render() {
    if(this.state.emBreve){
      return(<>
        <h1 className='EmBreve'>Em breve <span className='ponto1'>.</span><span className='ponto2'>.</span><span className='ponto3'>.</span></h1>
      </>)
    }
    else{
      return (<>
        <ImagemFundo porcetagem={this.state.porcetagem}/>
        <Crono time={this.state.time}/>
      </>);
    }
  }
}

export default App;