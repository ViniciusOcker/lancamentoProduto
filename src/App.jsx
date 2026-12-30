import './App.css';
import React from "react";
import Crono from './Crono';
import ImagemFundo from './ImagemFundo';
import { normalizarTransparencia, calcularOpacidade } from './transparencia';

const emptyTime = () => ({
  dia: 0,
  hora: 0,
  minuto: 0,
  segundo: 0
});

const parseConfig = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Configuração inválida');
  }

  const lancamento = raw.lancamento ? new Date(raw.lancamento) : null;
  if (!lancamento || Number.isNaN(lancamento.getTime())) {
    throw new Error('Data de lançamento inválida');
  }

  return {
    lancamento,
    emBreve: raw.emBreve === true,
    transparencia: normalizarTransparencia(raw, lancamento),
    imagem:
      typeof raw.imagem === 'string' && raw.imagem.trim() !== ''
        ? raw.imagem.trim()
        : null
  };
};

class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      lancamento: null,
      emBreve: false,
      transparencia: { modo: 'default', opacidadePadrao: 0 },
      imagem: null,
      now: Date.now(),
      configError: false,
      time: emptyTime()
    };
    this.intervalId = null;
    this._isMounted = false;
  }

  componentDidMount() {
    this._isMounted = true;
    this.loadConfig();
    this.intervalId = setInterval(() => {
      if (!this._isMounted) {
        return;
      }

      const agora = Date.now();
      let time = emptyTime();
      if (this.state.lancamento !== null) {
        let segundos = Math.floor((this.state.lancamento - agora) / 1000);
        if (segundos >= 0) {
          time.segundo = segundos;
          time.dia = Math.floor(time.segundo / (24 * 60 * 60));
          time.segundo = time.segundo % (24 * 60 * 60);
          time.hora = Math.floor(time.segundo / (60 * 60));
          time.segundo = time.segundo % (60 * 60);
          time.minuto = Math.floor(time.segundo / 60);
          time.segundo = time.segundo % 60;
        } else if (this.state.emBreve === false) {
          fetch('/status.json')
            .then(res => {
              if (!res || res.ok === false) {
                throw new Error('Falha ao carregar status');
              }
              return res.json();
            })
            .then(result => {
              if (result && result.ok === true) {
                window.location.reload();
              }
            })
            .catch(error => {
              console.error(error);
            });
        }
      }
      this.setState({ time, now: agora });
    }, 1000);
  }

  componentWillUnmount() {
    this._isMounted = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  async loadConfig() {
    try {
      const response = await fetch('/conf.json');
      if (
        !response ||
        response.ok === false ||
        (typeof response.status === 'number' && response.status >= 400)
      ) {
        throw new Error(
          `Falha ao carregar configuração (HTTP ${response ? response.status : 'desconhecido'})`
        );
      }
      const result = await response.json();
      const config = parseConfig(result);
      if (!this._isMounted) {
        return;
      }
      this.setState({
        lancamento: config.lancamento,
        emBreve: config.emBreve,
        transparencia: config.transparencia,
        imagem: config.imagem,
        now: Date.now(),
        configError: false
      });
    } catch (error) {
      console.error(error);
      if (!this._isMounted) {
        return;
      }
      this.setState({ configError: true });
    }
  }

  render() {
    if (this.state.configError) {
      return (
        <div className='ErroConfig' role='alert'>
          <h1>Não foi possível carregar as configurações.</h1>
          <p>Tente novamente mais tarde.</p>
        </div>
      );
    }

    if (this.state.emBreve) {
      return (<>
        <h1 className='EmBreve'>Em breve <span className='ponto1'>.</span><span className='ponto2'>.</span><span className='ponto3'>.</span></h1>
      </>);
    }
    else {
      const opacidade = calcularOpacidade(
        this.state.transparencia,
        this.state.lancamento,
        this.state.now
      );
      return (<>
        <ImagemFundo opacidade={opacidade} imagem={this.state.imagem} />
        <Crono time={this.state.time} />
      </>);
    }
  }
}

export default App;
