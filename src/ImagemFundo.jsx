import React from 'react';

class ImagemFundo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      srcAtual: null,
      falhou: false
    };
    this.handleError = this.handleError.bind(this);
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const src =
      typeof nextProps.imagem === 'string' && nextProps.imagem.trim() !== ''
        ? nextProps.imagem.trim()
        : null;
    if (src !== prevState.srcAtual) {
      return { srcAtual: src, falhou: false };
    }
    return null;
  }

  handleError() {
    this.setState({ falhou: true });
  }

  render() {
    const bruta = Number(this.props.opacidade);
    const opacidade = Number.isFinite(bruta) ? Math.min(1, Math.max(0, bruta)) : 0;
    const src = this.state.srcAtual;

    if (!src || this.state.falhou) {
      return null;
    }

    return (
      <div
        className="ImagemFundo"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: opacidade,
          transition: 'opacity 3s ease',
          pointerEvents: 'none',
          overflow: 'hidden'
        }}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={this.handleError}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block'
          }}
        />
      </div>
    );
  }
}

export default ImagemFundo;
