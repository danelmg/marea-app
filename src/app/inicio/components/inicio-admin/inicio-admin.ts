import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IUsuario } from '../../../login/models/IUsuario';

@Component({
  imports: [RouterLink],
  selector: 'app-inicio-admin',
  styleUrl: './inicio-admin.scss',
  templateUrl: './inicio-admin.html',
})
export class InicioAdmin implements OnInit {
  ngOnInit(): void {
    // se lee el usuario que se guardo en el login
    const usuarioGuardado = localStorage.getItem('usuario');

    // si no hay usuario se regresa al login
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }

    const usuario: IUsuario = JSON.parse(usuarioGuardado);

    // si no es admin no puede ver esta pagina y lo manda a la de personal
    if (usuario.rol != 'admin') {
      this.router.navigate(['/personal']);
      return;
    }

    this.usuario.set(usuario);
  }
  // inject del router para cambiar de pagina
  private router = inject(Router);
  // usuario que inicio sesion
  usuario = signal<IUsuario | null>(null);

  // funcion para cerrar sesion
  cerrarSesion() {
    // se borra el usuario guardado y se regresa al login
    localStorage.removeItem('usuario');
    this.router.navigate(['']);
  }
}
