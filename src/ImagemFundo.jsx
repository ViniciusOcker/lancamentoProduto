import React from 'react';

class ImagemFundo extends React.Component {
  render() {
    let ocupacidade = this.props.porcetagem/100;
    return(<div style={{backgroundImage: 'url("/page.jpg")', position: 'absolute',top: 0,left: 0,width: 100 + '%',height: 100 + '%',opacity: ocupacidade, transition: "all 3s"}}></div>)
  }
}
export default ImagemFundo;