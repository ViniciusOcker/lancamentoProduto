// Transparency percentages use the transparency convention:
//   0  = fully opaque (visible)
//   100 = fully transparent (invisible)
// CSS opacity is therefore (100 - transparencia) / 100.
// Legacy top-level `porcetagem` remains an opacity percentage (0–100) for
// backward compatibility with existing conf.json files.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const toFiniteNumber = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
};

const parseDate = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizarPadrao = (raw) => {
  const porcetagem = toFiniteNumber(raw.porcetagem);
  return {
    modo: 'default',
    opacidadePadrao: porcetagem === null ? 0 : clamp(porcetagem, 0, 100) / 100
  };
};

export const normalizarTransparencia = (raw, lancamento) => {
  const padrao = normalizarPadrao(raw);
  const transparenciaRaw = raw.transparencia;

  if (
    !transparenciaRaw ||
    typeof transparenciaRaw !== 'object' ||
    Array.isArray(transparenciaRaw)
  ) {
    return padrao;
  }

  const modo = transparenciaRaw.modo;
  if (modo === 'default') {
    return padrao;
  }

  if (modo === 'fixed') {
    const valor = toFiniteNumber(transparenciaRaw.valor);
    if (valor === null) {
      return padrao;
    }
    return {
      modo: 'fixed',
      transparencia: clamp(valor, 0, 100)
    };
  }

  if (modo === 'timed') {
    const inicio = parseDate(transparenciaRaw.inicio);
    const porcentagemInicio = toFiniteNumber(transparenciaRaw.porcentagemInicio);
    const porcentagemFim = toFiniteNumber(transparenciaRaw.porcentagemFim);
    if (
      !inicio ||
      porcentagemInicio === null ||
      porcentagemFim === null ||
      !(lancamento instanceof Date) ||
      Number.isNaN(lancamento.getTime()) ||
      inicio.getTime() >= lancamento.getTime()
    ) {
      return padrao;
    }
    return {
      modo: 'timed',
      inicio: inicio.getTime(),
      porcentagemInicio: clamp(porcentagemInicio, 0, 100),
      porcentagemFim: clamp(porcentagemFim, 0, 100)
    };
  }

  return padrao;
};

export const calcularOpacidade = (transparencia, lancamento, agora = Date.now()) => {
  if (!transparencia || typeof transparencia !== 'object') {
    return 0;
  }

  if (transparencia.modo === 'fixed') {
    const valor = toFiniteNumber(transparencia.transparencia);
    return valor === null ? 0 : (100 - clamp(valor, 0, 100)) / 100;
  }

  if (transparencia.modo === 'timed') {
    const inicio = transparencia.inicio;
    const fim = lancamento instanceof Date ? lancamento.getTime() : Number(lancamento);
    if (!Number.isFinite(inicio) || !Number.isFinite(fim) || inicio >= fim) {
      return 0;
    }
    let transparenciaAtual;
    if (agora <= inicio) {
      transparenciaAtual = transparencia.porcentagemInicio;
    } else if (agora >= fim) {
      transparenciaAtual = transparencia.porcentagemFim;
    } else {
      const fracao = (agora - inicio) / (fim - inicio);
      transparenciaAtual =
        transparencia.porcentagemInicio +
        (transparencia.porcentagemFim - transparencia.porcentagemInicio) * fracao;
    }
    return (100 - clamp(transparenciaAtual, 0, 100)) / 100;
  }

  const opacidadePadrao = toFiniteNumber(transparencia.opacidadePadrao);
  return opacidadePadrao === null ? 0 : clamp(opacidadePadrao, 0, 1);
};
