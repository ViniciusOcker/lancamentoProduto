import React from 'react';

class ImagemFundo extends React.Component {
  render() {
    const porcentagem = Math.min(100, Math.max(0, Number(this.props.porcetagem) || 0));
    const ocupacidade = porcentagem / 100;
    return (
      <div
        style={{
          backgroundImage: 'url("/page.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: ocupacidade,
          transition: 'opacity 3s ease'
        }}
      ></div>
    );
  }
}
export default ImagemFundo;
