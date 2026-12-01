import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { urlApi } from '../../../api';
import { IUsuario } from '../../../login/models/IUsuario';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-usuarios-admin',
  styleUrl: './usuarios-admin.scss',
  templateUrl: './usuarios-admin.html',
})
export class UsuariosAdmin implements OnInit {
  ngOnInit(): void {
    this.cargarUsuarios();
  }
  // inject del formulario y la api
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  //url
  private readonly urlUsuarios = urlApi + '/usuarios';
  // lista de los usuarios que salen en la tabla
  listaUsuarios = signal<IUsuario[]>([]);
  // roles que existen en el sistema
  roles = ['mesero', 'cajero', 'admin'];
  // para saber si se ve el formulario y si es para agregar o editar
  mostrarFormulario = signal<boolean>(false);
  usuarioIdEditar = signal<number>(0);
  mensajeError = signal<string>('');
  formulario = this.form.group({
    nombre: [''],
    nombreUsuario: [''],
    password: [''],
    rol: ['mesero'],
  });

  // funcion para traer los usuarios de la api
  cargarUsuarios() {
    this.http.get<IUsuario[]>(this.urlUsuarios).subscribe({
      next: (usuarios) => {
        this.listaUsuarios.set(usuarios);
      },
      error: (error) => {
        console.error('Error al obtener los usuarios:', error);
      },
    });
  }

  //Funcion para abrir el formulario vacio y agregar un usuario
  nuevoUsuario() {
    this.usuarioIdEditar.set(0);
    this.mensajeError.set('');
    this.formulario.reset({ nombre: '', nombreUsuario: '', password: '', rol: 'mesero' });
    this.mostrarFormulario.set(true);
  }

  // Funcion para abrir el formulario con los datos del usuario y editarlo
  // la contraseña se deja vacia, si no la cambian se queda la de antes
  editarUsuario(usuario: IUsuario) {
    this.usuarioIdEditar.set(usuario.id);
    this.mensajeError.set('');
    this.formulario.setValue({
      nombre: usuario.nombre,
      nombreUsuario: usuario.nombreUsuario,
      password: '',
      rol: usuario.rol,
    });
    this.mostrarFormulario.set(true);
  }

  // Funcion para guardar, si el id es 0 se crea, si no se edita
  guardarUsuario() {
    const datos = this.formulario.getRawValue();
    if (this.usuarioIdEditar() == 0) {
      this.http.post(this.urlUsuarios, datos).subscribe({
        next: () => {
          this.mostrarFormulario.set(false);
          this.cargarUsuarios();
        },
        error: (error) => {
          this.mostrarError(error);
        },
      });
    } else {
      this.http.put(this.urlUsuarios + '/' + this.usuarioIdEditar(), datos).subscribe({
        next: () => {
          this.mostrarFormulario.set(false);
          this.cargarUsuarios();
        },
        error: (error) => {
          this.mostrarError(error);
        },
      });
    }
  }

  // funcion para mostrar el error que manda la api
  mostrarError(error: any) {
    // si la api mando un texto se muestra ese, si no un mensaje general
    if (typeof error.error == 'string') {
      this.mensajeError.set(error.error);
    } else {
      this.mensajeError.set('Revisa que todos los datos esten llenos');
    }
    console.error('Error al guardar el usuario:', error);
  }

  // funcion para eliminar un usuario, en la api solo se marca como inactivo
  eliminarUsuario(id: number) {
    // el admin no se puede eliminarse asi mismo
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado != null) {
      const usuarioActual: IUsuario = JSON.parse(usuarioGuardado);
      if (usuarioActual.id == id) {
        alert('No te puedes eliminar a ti mismo');
        return;
      }
    }
    if (confirm('¿Seguro que quieres eliminar este usuario?')) {
      this.http.delete(this.urlUsuarios + '/' + id).subscribe({
        next: () => {
          this.cargarUsuarios();
        },
        error: (error) => {
          console.error('Error al eliminar el usuario:', error);
        },
      });
    }
  }

  // funcion para cerrar el formulario sin guardar
  cancelar() {
    this.mostrarFormulario.set(false);
  }
}
