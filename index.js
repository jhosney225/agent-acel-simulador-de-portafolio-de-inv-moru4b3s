
```javascript
const fs = require('fs');
const path = require('path');

// ============= PORTAFOLIO DE INVERSIONES =============

class Portafolio {
  constructor(capitalInicial = 10000) {
    this.capitalInicial = capitalInicial;
    this.saldo = capitalInicial;
    this.inversiones = [];
    this.historial = [];
    this.fechaCreacion = new Date();
  }

  agregarInversion(nombre, cantidad, tipoActivo, precioCompra) {
    if (cantidad > this.saldo) {
      throw new Error(`Saldo insuficiente. Disponible: $${this.saldo}`);
    }

    const inversion = {
      id: this.inversiones.length + 1,
      nombre,
      cantidad,
      tipoActivo,
      precioCompra,
      fechaCompra: new Date(),
      precioActual: precioCompra,
      cambio: 0,
      porcentajeCambio: 0
    };

    this.inversiones.push(inversion);
    this.saldo -= cantidad;
    this.historial.push({
      fecha: new Date(),
      tipo: 'compra',
      inversion: nombre,
      monto: cantidad,
      saldoAnterior: this.saldo + cantidad,
      saldoNuevo: this.saldo
    });

    return inversion;
  }

  actualizarPrecio(idInversion, nuevoPrecio) {
    const inversion = this.inversiones.find(i => i.id === idInversion);
    if (!inversion) throw new Error('Inversión no encontrada');

    const precioAnterior = inversion.precioActual;
    inversion.precioActual = nuevoPrecio;
    inversion.cambio = nuevoPrecio - inversion.precioCompra;
    inversion.porcentajeCambio = ((nuevoPrecio - inversion.precioCompra) / inversion.precioCompra) * 100;

    this.historial.push({
      fecha: new Date(),
      tipo: 'actualización_precio',
      inversion: inversion.nombre,
      precioAnterior,
      precioNuevo: nuevoPrecio,
      cambio: inversion.cambio,
      porcentajeCambio: inversion.porcentajeCambio
    });

    return inversion;
  }

  venderInversion(idInversion, cantidad) {
    const inversion = this.inversiones.find(i => i.id === idInversion);
    if (!inversion) throw new Error('Inversión no encontrada');
    if (cantidad > inversion.cantidad) {
      throw new Error(`No hay suficiente cantidad para vender. Disponible: ${inversion.cantidad}`);
    }

    const montoVenta = cantidad * inversion.precioActual;
    const ganancia = (inversion.precioActual - inversion.precioCompra) * cantidad;

    inversion.cantidad -= cantidad;
    this.saldo += montoVenta;

    this.historial.push({
      fecha: new Date(),
      tipo: 'venta',
      inversion: inversion.nombre,
      cantidad,
      precioVenta: inversion.precioActual,
      monto: montoVenta,
      ganancia,
      saldoAnterior: this.saldo - montoVenta,
      saldoNuevo: this.saldo
    });

    if (inversion.cantidad === 0) {
      this.inversiones = this.inversiones.filter(i => i.id !== idInversion);
    }

    return { montoVenta, ganancia };
  }

  obtenerValorTotal() {
    const valorInversiones = this.inversiones.reduce((total, inv) => {
      return total + (inv.cantidad * inv.precioActual);
    }, 0);
    return this.saldo + valorInversiones;
  }

  obtenerGananciaTotal() {
    return this.inversiones.reduce((total, inv) => {
      const ganancia = (inv.precioActual - inv.precioCompra) * inv.cantidad;
      return total + ganancia;
    }, 0);
  }

  obtenerRendimiento() {
    const valorTotal = this.obtenerValorTotal();
    return ((valorTotal - this.capitalInicial) / this.capitalInicial) * 100;
  }

  obtenerResumen() {
    const valorTotal = this.obtenerValorTotal();
    const gananciaTotal = this.obtenerGananciaTotal();
    const rendimiento = this.obtenerRendimiento();

    return {
      capitalInicial: this.capitalInicial,
      saldoDisponible: this.saldo,
      valorInversiones: valorTotal - this.saldo,
      valorTotal,
      gananciaTotal,
      rendimiento,
      cantidadInversiones: this.inversiones.length,
      fechaCreacion: this.fechaCreacion
    };
  }

  obtenerDetalleInversiones() {
    return this.inversiones.map(inv => ({
      id: inv.id,
      nombre: inv.nombre,
      tipo: inv.tipoActivo,
      cantidad: inv.cantidad,
      precioCompra: inv.precioCompra,
      precioActual: inv.precioActual,
      valorActual: inv.cantidad * inv.precioActual,
      cambio: inv.cambio,
      porcentajeCambio: inv.porcentajeCambio.toFixed(2) + '%',
      ganancia: (inv.precioActual - inv.precioCompra) * inv.cantidad
    }));
  }
}

// ============= SIMULADOR Y GRAFICAS =============

class SimuladorGraficas {
  static generarGraficaBarras(titulo, datos, ancho = 50) {
    console.log(`\n$