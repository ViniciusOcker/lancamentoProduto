import './App.css';
import React from 'react';
import Time from './Time';

class App extends React.Component {
  render() {
    let time = {
      dias: true,
      hora: 23,
      minuto: 59,
      segundo: 59
    }
    return (<Time tamanho={this.props.tamanho} time={time}/>);
  }
}

export default App;