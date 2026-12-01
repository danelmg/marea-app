import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { urlApi } from '../../../api';
import { IUsuario } from '../../models/IUsuario';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  // inject del formulario, la api y el router para cambiar de pagina
  private form = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private router = inject(Router);

  //url
  private readonly urlLogin = urlApi + '/usuarios/login';
  // mensaje de error que sale en pantalla
  mensajeError = signal<string>('');

  formulario = this.form.group({
    nombreUsuario: [''],
    password: [''],
  });

  // funcion para iniciar sesion
  iniciarSesion() {
    const datos = this.formulario.getRawValue();
    this.http.post<IUsuario>(this.urlLogin, datos).subscribe({
      next: (usuario) => {
        console.log('Usuario que entro:', usuario);

        // se guarda el usuario en el navegador para saber quien entro
        localStorage.setItem('usuario', JSON.stringify(usuario));

        // dependiendo del rol se manda a su vista
        if (usuario.rol == 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/personal']);
        }
      },
      error: (error) => {
        // 401 es cuando el usuario o la contraseña estan mal
        if (error.status == 401) {
          this.mensajeError.set('Usuario o contraseña incorrectos');
        } else {
          this.mensajeError.set('No se pudo conectar con el servidor');
        }
        console.error('Error al iniciar la sesion:', error);
      },
    });
  }
}
