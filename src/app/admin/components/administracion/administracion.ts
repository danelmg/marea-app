import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IUsuario } from '../../../login/models/IUsuario';
import { ProductosAdmin } from '../productos-admin/productos-admin';
import { UsuariosAdmin } from '../usuarios-admin/usuarios-admin';

@Component({
  imports: [RouterLink, ProductosAdmin, UsuariosAdmin],
  selector: 'app-administracion',
  styleUrl: './administracion.scss',
  templateUrl: './administracion.html',
})
export class Administracion implements OnInit {
  ngOnInit(): void {
    //se lee el usuario que se guardo en el login
    const usuarioGuardado = localStorage.getItem('usuario');
    // si no hay usuario se regresa al login
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }
    //solo el admin puede entrar a esta pagina
    const usuario: IUsuario = JSON.parse(usuarioGuardado);
    if (usuario.rol != 'admin') {
      this.router.navigate(['/personal']);
    }
  }
  // inject del router para cambiar de pagina
  private router = inject(Router);
}
