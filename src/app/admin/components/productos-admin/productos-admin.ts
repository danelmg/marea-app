import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { urlApi } from '../../../api';
import { IProducto } from '../../models/IProducto';

@Component({
  imports: [ReactiveFormsModule, CurrencyPipe],
  selector: 'app-productos-admin',
  styleUrl: './productos-admin.scss',
  templateUrl: './productos-admin.html',
})
export class ProductosAdmin implements OnInit {
  ngOnInit(): void {
    this.cargarProductos();
  }
  // inject del formulario y la api
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  //url
  private readonly urlProductos = urlApi + '/productos';
  // lista de productos que sale en la tabla
  listaProductos = signal<IProducto[]>([]);
  // categorias de la carta del restaurante
  categorias = ['Tierra', 'Mar', 'Cocteles', 'Menudo', 'Combos', 'Postres', 'Bebidas'];
  // para saber si se ve el formulario y si es para agregar o editar
  mostrarFormulario = signal<boolean>(false);
  productoIdEditar = signal<number>(0);
  mensajeError = signal<string>('');
  // seccion de la carta que se esta viendo, vacio es ninguna
  categoriaSeleccionada = signal<string>('');
  // funcion para elegir una seccion de la carta
  //si le pican otra vez a la misma se cierra
  elegirCategoria(categoria: string) {
    if (this.categoriaSeleccionada() == categoria) {
      this.categoriaSeleccionada.set('');
    } else {
      this.categoriaSeleccionada.set(categoria);
    }
  }
  // funcion que regresa solo los productos de la seccion elegida
  productosDeCategoria(): IProducto[] {
    return this.listaProductos().filter((producto) => producto.categoria == this.categoriaSeleccionada());
  }
  // funcion para contar cuantos productos tiene una seccion
  contarProductos(categoria: string): number {
    return this.listaProductos().filter((producto) => producto.categoria == categoria).length;
  }
  formulario = this.form.group({
    nombre: [''],
    categoria: ['Tierra'],
    precio: [0],
    disponible: [true],
  });

  // funcion para traer los productos de la api
  cargarProductos() {
    this.http.get<IProducto[]>(this.urlProductos).subscribe({
      next: (productos) => {
        this.listaProductos.set(productos);
      },
      error: (error) => {
        console.error('Error al obtener los productos:', error);
      },
    });
  }

  // funcion para abrir el formulario vacio y agregar un producto
  nuevoProducto() {
    this.productoIdEditar.set(0);
    this.mensajeError.set('');
    this.formulario.reset({ nombre: '', categoria: 'Tierra', precio: 0, disponible: true });
    this.mostrarFormulario.set(true);
  }

  // funcion para abrir el formulario con los datos del producto y editarlo
  editarProducto(producto: IProducto) {
    this.productoIdEditar.set(producto.id);
    this.mensajeError.set('');
    this.formulario.setValue({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: producto.precio,
      disponible: producto.disponible,
    });
    this.mostrarFormulario.set(true);
  }

  // Funcion para guardar: si el id es 0 se crea si no se edita
  guardarProducto() {
    const datos = this.formulario.getRawValue();
    // al guardar se abre la seccion del producto para que se vea
    if (datos.categoria != null) {
      this.categoriaSeleccionada.set(datos.categoria);
    }
    if (this.productoIdEditar() == 0) {
      this.http.post(this.urlProductos, datos).subscribe({
        next: () => {
          this.mostrarFormulario.set(false);
          this.cargarProductos();
        },
        error: (error) => {
          this.mensajeError.set('No se pudo guardar, revisa que tenga nombre y precio');
          console.error('Error al guardar el producto:', error);
        },
      });
    } else {
      this.http.put(this.urlProductos + '/' + this.productoIdEditar(), datos).subscribe({
        next: () => {
          this.mostrarFormulario.set(false);
          this.cargarProductos();
        },
        error: (error) => {
          this.mensajeError.set('No se pudo guardar, revisa que tenga nombre y precio');
          console.error('Error al editar el producto:', error);
        },
      });
    }
  }

  // Funcion para eliminar un producto, en la api solo se marca como inactivo
  eliminarProducto(id: number) {
    if (confirm('¿Seguro que quieres eliminar este producto?')) {
      this.http.delete(this.urlProductos + '/' + id).subscribe({
        next: () => {
          this.cargarProductos();
        },
        error: (error) => {
          console.error('Error al eliminar el producto:', error);
        },
      });
    }
  }

  // Funcion para cerrar el formulario sin guardar
  cancelar() {
    this.mostrarFormulario.set(false);
  }
}
