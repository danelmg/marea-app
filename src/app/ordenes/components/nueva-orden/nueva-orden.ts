import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { urlApi } from '../../../api';
import { IProducto } from '../../../admin/models/IProducto';
import { IUsuario } from '../../../login/models/IUsuario';
import { IOrden } from '../../models/IOrden';
import { IDetalleOrden } from '../../models/IDetalleOrden';

@Component({
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  selector: 'app-nueva-orden',
  styleUrl: './nueva-orden.scss',
  templateUrl: './nueva-orden.html',
})
export class NuevaOrden implements OnInit {
  ngOnInit(): void {
    // lee el usuario que inicio sesion
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }
    this.usuario.set(JSON.parse(usuarioGuardado));

    // se cargan los productos de la carta
    this.http.get<IProducto[]>(this.urlProductos).subscribe({
      next: (productos) => {
        this.listaProductos.set(productos);
      },
      error: (error) => {
        console.error('Error al obtener los productos:', error);
      },
    });
  }

  // inject del formulario, la api y el router
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private router = inject(Router);
  //urls
  private readonly urlProductos = urlApi + '/productos';
  private readonly urlOrdenes = urlApi + '/ordenes';
  // usuario que esta tomando la orden
  usuario = signal<IUsuario | null>(null);
  // productos de la carta
  listaProductos = signal<IProducto[]>([]);

  // secciones de la carta y empieza abierta la de tierra
  categorias = ['Tierra', 'Mar', 'Cocteles', 'Menudo', 'Combos', 'Postres', 'Bebidas'];
  categoriaSeleccionada = signal<string>('Tierra');

  // tipo de orden. si mesa o para llevar
  tipo = signal<string>('mesa');

  // datos de la orden que se esta armando
  // ordenId es 0 mientras todavia no se crea en la api
  ordenId = signal<number>(0);
  detalles = signal<IDetalleOrden[]>([]);
  total = signal<number>(0);
  mensajeError = signal<string>('');
  // numero de mesa
  formulario = this.form.group({
    mesa: [1],
  });

  // funcion para cambiar entre mesa y para llevar
  // solo se puede antes de crear la orden
  elegirTipo(tipo: string) {
    if (this.ordenId() == 0) {
      this.tipo.set(tipo);
    }
  }

  // funcion para elegir una seccion de la carta
  elegirCategoria(categoria: string) {
    this.categoriaSeleccionada.set(categoria);
  }

  // funcion que regresa los productos disponibles de la seccion elegida
  productosDeCategoria(): IProducto[] {
    return this.listaProductos().filter((producto) => producto.categoria == this.categoriaSeleccionada() && producto.disponible == true);
  }

  // funcion del boton agregar de cada producto
  agregarProducto(producto: IProducto) {
    this.mensajeError.set('');
    // si la orden ya existe solo se agrega el producto
    if (this.ordenId() != 0) {
      this.mandarProducto(producto.id);
      return;
    }
    // si no existe primero se crea la orden en la api
    // las de llevar no llevan numero de mesa
    let mesa: number | null = null;
    if (this.tipo() == 'mesa') {
      mesa = this.formulario.getRawValue().mesa;
    }
    const nuevaOrden = {
      tipo: this.tipo(),
      mesa: mesa,
      usuarioId: this.usuario()?.id,
    };
    this.http.post<IOrden>(this.urlOrdenes, nuevaOrden).subscribe({
      next: (orden) => {
        // se guarda el id de la orden nueva y se agrega el producto
        this.ordenId.set(orden.id);
        this.mandarProducto(producto.id);
      },
      error: (error) => {
        // si la mesa ya tiene una orden abierta
        if (typeof error.error == 'string') {
          this.mensajeError.set(error.error);
        } else {
          this.mensajeError.set('No se pudo crear la orden');
        }
        console.error('Error al crear la orden:', error);
      },
    });
  }

  // funcion para mandar un producto a la orden en la api
  mandarProducto(productoId: number) {
    const datos = { productoId: productoId, cantidad: 1 };
    this.http.post(this.urlOrdenes + '/' + this.ordenId() + '/productos', datos).subscribe({
      next: () => {
        this.cargarOrden();
      },
      error: (error) => {
        console.error('Error al agregar el producto:', error);
      },
    });
  }
  // funcion para traer la orden de la api con sus productos y su total
  cargarOrden() {
    this.http.get<IOrden>(this.urlOrdenes + '/' + this.ordenId()).subscribe({
      next: (orden) => {
        this.detalles.set(orden.detalles);
        this.total.set(orden.total);
      },
      error: (error) => {
        console.error('Error al obtener la orden:', error);
      },
    });
  }
}
