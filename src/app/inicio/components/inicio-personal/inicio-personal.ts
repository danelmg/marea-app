import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IUsuario } from '../../../login/models/IUsuario';

@Component({
  imports: [RouterLink],
  selector: 'app-inicio-personal',
  styleUrl: './inicio-personal.scss',
  templateUrl: './inicio-personal.html',
})
export class InicioPersonal implements OnInit {
  ngOnInit(): void {
    //lee el usuario que se guardo en el login
    const usuarioGuardado = localStorage.getItem('usuario');
    // si no hay usuario se regresa al login
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }

    this.usuario.set(JSON.parse(usuarioGuardado));
  }

  // inject del router para cambiar de pagina
  private router = inject(Router);
  // usuario que inicio sesion
  usuario = signal<IUsuario | null>(null);

  // funcion para saber si puede ver la caja, admin o cajero
  puedeVerCaja(): boolean {
    const usuario = this.usuario();
    if (usuario == null) {
      return false;
    }
    return usuario.rol == 'cajero' || usuario.rol == 'admin';
  }

  // funcion para cerrar sesion
  cerrarSesion() {
    // se borra el usuario guardado y se regresa al login
    localStorage.removeItem('usuario');
    this.router.navigate(['']);
  }
}
