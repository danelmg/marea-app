import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { urlApi } from '../../../api';
import { IUsuario } from '../../../login/models/IUsuario';
import { ICaja } from '../../models/ICaja';
import { IRetiro } from '../../models/IRetiro';
import { ICorte } from '../../models/ICorte';
import { IOrdenCobrada } from '../../models/IOrdenCobrada';

@Component({
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-caja-corte',
  styleUrl: './caja-corte.scss',
  templateUrl: './caja-corte.html',
})
export class CajaCorte implements OnInit {
  ngOnInit(): void {
    // se lee el usuario que inicio sesion
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }

    // solo el cajero y el admin pueden entrar a la caja
    const usuario: IUsuario = JSON.parse(usuarioGuardado);
    if (usuario.rol != 'cajero' && usuario.rol != 'admin') {
      this.router.navigate(['/personal']);
      return;
    }

    this.usuario.set(usuario);
    this.cargarCajaAbierta();
  }

  // inject del formulario, la api y el router
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private router = inject(Router);
  //url
  private readonly urlCaja = urlApi + '/caja';
  // usuario qe inicio sesion
  usuario = signal<IUsuario | null>(null);
  // caja abierta null si no hay ninguna
  caja = signal<ICaja | null>(null);

  // retiros del turno
  retiros = signal<IRetiro[]>([]);

  // ordenes cobradas del turno solo las ve el admin
  ordenesCobradas = signal<IOrdenCobrada[]>([]);

  // mensaje cuando se cancela una orden
  mensajeExito = signal<string>('');

  // resumen del corte, sale despues de cerrar la caja
  corte = signal<ICorte | null>(null);

  mensajeError = signal<string>('');

  // formularios de cada parte de la pantalla
  formularioFondo = this.form.group({
    fondoInicial: [0],
  });

  formularioRetiro = this.form.group({
    concepto: [''],
    monto: [0],
  });

  formularioCierre = this.form.group({
    efectivoContado: [0],
  });

  // funcion para saber si hay una caja abierta
  cargarCajaAbierta() {
    this.http.get<ICaja>(this.urlCaja + '/abierta').subscribe({
      next: (caja) => {
        this.caja.set(caja);
        this.cargarRetiros();
        this.cargarCobradas();
      },
      error: () => {
        // si da error (404) es que no hay caja abierta
        this.caja.set(null);
        this.retiros.set([]);
        this.ordenesCobradas.set([]);
      },
    });
  }

  // funcion para traer los retiros de la caja abierta
  cargarRetiros() {
    const caja = this.caja();
    if (caja == null) {
      return;
    }
    this.http.get<IRetiro[]>(this.urlCaja + '/' + caja.id + '/retiros').subscribe({
      next: (retiros) => {
        this.retiros.set(retiros);
      },
      error: (error) => {
        console.error('Error al obtener los retiros:', error);
      },
    });
  }

  // funcion para traer las ordenes cobradas de la caja abierta
  // solo para el admin porque es el unico que puede cancelarlas
  cargarCobradas() {
    const caja = this.caja();
    if (caja == null || this.usuario()?.rol != 'admin') {
      return;
    }
    this.http.get<IOrdenCobrada[]>(this.urlCaja + '/' + caja.id + '/cobradas').subscribe({
      next: (ordenes) => {
        this.ordenesCobradas.set(ordenes);
      },
      error: (error) => {
        console.error('Error al obtener las ordenes cobradas:', error);
      },
    });
  }

  // funcion del boton cancelar de una orden cobrada
  cancelarOrden(orden: IOrdenCobrada) {
    // se pide el motivo y es obligatorio
    const motivo = prompt('¿Por qué se cancela esta orden? (ejemplo: se cobró dos veces)');
    if (motivo == null || motivo.trim() == '') {
      return;
    }
    if (confirm('¿Seguro que quieres cancelar esta orden? Ya no contará en el corte.') == false) {
      return;
    }
    this.mensajeError.set('');
    this.mensajeExito.set('');
    const datos = {
      usuarioId: this.usuario()?.id,
      motivo: motivo,
    };
    this.http.put(urlApi + '/ordenes/' + orden.id + '/cancelar', datos).subscribe({
      next: () => {
        // se avisa y se actualiza la lista
        this.mensajeExito.set('La orden se canceló y ya no cuenta en el corte');
        this.cargarCobradas();
      },
      error: (error) => {
        this.mostrarError(error);
      },
    });
  }


  // funcion del boton abrir caja
  abrirCaja() {
    this.mensajeError.set('');
    const datos = {
      cajeroId: this.usuario()?.id,
      fondoInicial: this.formularioFondo.getRawValue().fondoInicial,
    };
    this.http.post(this.urlCaja + '/abrir', datos).subscribe({
      next: () => {
        // se quita el corte anterior y se carga la caja nueva
        this.corte.set(null);
        this.cargarCajaAbierta();
      },
      error: (error) => {
        this.mostrarError(error);
      },
    });
  }

  // funcion del boton registrar retiro
  registrarRetiro() {
    const caja = this.caja();
    if (caja == null) {
      return;
    }
    this.mensajeError.set('');
    const datos = this.formularioRetiro.getRawValue();
    this.http.post(this.urlCaja + '/' + caja.id + '/retiros', datos).subscribe({
      next: () => {
        // se limpia el formulario y se actualiza la lista
        this.formularioRetiro.reset({ concepto: '', monto: 0 });
        this.cargarRetiros();
      },
      error: (error) => {
        this.mostrarError(error);
      },
    });
  }

  // funcion para sumar todos los retiros del turno
  totalRetiros(): number {
    let total = 0;
    for (let retiro of this.retiros()) {
      total = total + retiro.monto;
    }
    return total;
  }

  // funcion del boton confirmar y cerrar
  cerrarCaja() {
    const caja = this.caja();
    if (caja == null) {
      return;
    }
    if (confirm('¿Seguro que quieres cerrar la caja? Ya no se podrá cobrar en este turno.') == false) {
      return;
    }
    this.mensajeError.set('');

    const datos = {
      efectivoContado: this.formularioCierre.getRawValue().efectivoContado,
    };
    this.http.post<ICorte>(this.urlCaja + '/' + caja.id + '/cerrar', datos).subscribe({
      next: (corte) => {
        // se guarda el resumen para mostrarlo y la caja queda cerrada
        this.corte.set(corte);
        this.caja.set(null);
        this.retiros.set([]);
        this.formularioCierre.reset({ efectivoContado: 0 });
      },
      error: (error) => {
        this.mostrarError(error);
      },
    });
  }
  // diferencia del corte, negativo es que falta dinero
  diferencia(): number {
    const corte = this.corte();
    if (corte == null) {
      return 0;
    }
    return corte.diferencia;
  }
  // las fechas de la db vienen en hora utc sin la Z al final
  // por eso se le agrega la Z para que el pipe date la pase a hora de mexico
  fechaLocal(fecha: string | null | undefined): string | null {
    // null o undefined
    if (fecha == null) {
      return null;
    }
    if (fecha.endsWith('Z')) {
      return fecha;
    }
    return fecha + 'Z';
  }

  // funcion para mostrar el error que manda la api
  mostrarError(error: any) {
    if (typeof error.error == 'string') {
      this.mensajeError.set(error.error);
    } else {
      this.mensajeError.set('Revisa que los datos esten llenos');
    }
    console.error('Error en la caja:', error);
  }
}