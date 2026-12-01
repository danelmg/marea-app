import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { urlApi } from '../../../api';
import { IUsuario } from '../../../login/models/IUsuario';
import { IOrdenActiva } from '../../models/IOrdenActiva';

@Component({
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-ordenes-activas',
  styleUrl: './ordenes-activas.scss',
  templateUrl: './ordenes-activas.html',
})
export class OrdenesActivas implements OnInit {
  ngOnInit(): void {
    // se lee el usuario que inicio sesion
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }
    this.usuario.set(JSON.parse(usuarioGuardado));

    this.cargarOrdenes();
  }

  // inject del formulario, la api, el router y la ruta actual
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  //url
  private readonly urlOrdenes = urlApi + '/ordenes';
  // usuario que inicio sesion
  usuario = signal<IUsuario | null>(null);
  // ordenes abiertas que salen en la lista
  listaOrdenes = signal<IOrdenActiva[]>([]);
  // orden que se va a cobrar null si no han elegido ninguna
  ordenACobrar = signal<IOrdenActiva | null>(null);
  // metodo de pago: efectivo o tarjeta
  metodo = signal<string>('efectivo');

  mensajeError = signal<string>('');
  mensajeExito = signal<string>('');
  // dinero que da el cliente cuando paga en efectivo
  formulario = this.form.group({
    montoRecibido: [0],
  });
  // funcion para traer las ordenes abiertas de la api
  cargarOrdenes() {
    this.http.get<IOrdenActiva[]>(this.urlOrdenes + '/activas').subscribe({
      next: (ordenes) => {
        this.listaOrdenes.set(ordenes);
        // si vienen de nueva orden con cobrar ahora se abre el cobro de esa orden
        const idCobrar = this.route.snapshot.queryParamMap.get('cobrar');
        if (idCobrar != null) {
          // find busca en la lista la orden que tenga ese id
          const orden = ordenes.find((o) => o.id == Number(idCobrar));
          if (orden != undefined) {
            this.elegirOrdenACobrar(orden);
          }
        }
      },
      error: (error) => {
        console.error('Error al obtener las ordenes:', error);
      },
    });
  }

  // funcion del boton editar abre la pantalla de la orden
  editarOrden(id: number) {
    this.router.navigate(['/orden', id]);
  }

  // funcion del boton eliminar solo ordenes que no se han cobrado
  eliminarOrden(id: number) {
    if (confirm('¿Seguro que quieres eliminar esta orden?')) {
      this.http.delete(this.urlOrdenes + '/' + id).subscribe({
        next: () => {
          // si era la que se estaba cobrando se cierra el panel
          if (this.ordenACobrar()?.id == id) {
            this.ordenACobrar.set(null);
          }
          this.cargarOrdenes();
        },
        error: (error) => {
          console.error('Error al eliminar la orden:', error);
        },
      });
    }
  }

  // funcion del boton cobrar pasa la orden al panel de pago
  elegirOrdenACobrar(orden: IOrdenActiva) {
    this.ordenACobrar.set(orden);
    this.metodo.set('efectivo');
    this.formulario.reset({ montoRecibido: null });
    this.mensajeError.set('');
    this.mensajeExito.set('');
  }

  // funcion para cambiar entre efectivo y tarjeta
  elegirMetodo(metodo: string) {
    this.metodo.set(metodo);
    this.mensajeError.set('');
  }
  // recargo del 3% cuando es con tarjeta
  recargo(): number {
    const orden = this.ordenACobrar();
    if (orden == null) {
      return 0;
    }
    // se redondea a 2 decimales
    return Math.round(orden.total * 0.03 * 100) / 100;
  }
  // total que se cobra en la terminal = total + recargo
  totalTarjeta(): number {
    const orden = this.ordenACobrar();
    if (orden == null) {
      return 0;
    }
    return orden.total + this.recargo();
  }
  // cambio que se le da al cliente en efectivo
  cambio(): number {
    const orden = this.ordenACobrar();
    const monto = this.formulario.getRawValue().montoRecibido;
    if (orden == null || monto == null) {
      return 0;
    }
    // si todavia no alcanza no hay cambio
    if (monto < orden.total) {
      return 0;
    }
    return monto - orden.total;
  }
  // funcion del boton confirmar pago
  confirmarPago() {
    const orden = this.ordenACobrar();
    if (orden == null) {
      return;
    }
    const datos = {
      metodo: this.metodo(),
      montoRecibido: this.formulario.getRawValue().montoRecibido,
    };
    // con tarjeta no se manda monto recibido
    if (this.metodo() == 'tarjeta') {
      datos.montoRecibido = null;
    }
    this.http.post(this.urlOrdenes + '/' + orden.id + '/cobrar', datos).subscribe({
      next: () => {
        // mensaje de que se cobro bien
        if (this.metodo() == 'efectivo') {
          this.mensajeExito.set('Orden cobrada. Cambio a entregar: $' + this.cambio().toFixed(2));
        } else {
          this.mensajeExito.set('Orden cobrada con tarjeta. Total en terminal: $' + this.totalTarjeta().toFixed(2));
        }
        // se cierra el panel y se actualiza la lista
        this.ordenACobrar.set(null);
        this.cargarOrdenes();
      },
      error: (error) => {
        //si no hay caja abierta o no alcanza el dinero
        if (typeof error.error == 'string') {
          this.mensajeError.set(error.error);
        } else {
          this.mensajeError.set('No se pudo cobrar la orden');
        }
        console.error('Error al cobrar la orden:', error);
      },
    });
  }
  // solo el cajero y el admin pueden cobrar
  puedeCobrar(): boolean {
    const usuario = this.usuario();
    if (usuario == null) {
      return false;
    }
    return usuario.rol == 'cajero' || usuario.rol == 'admin';
  }
}