import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { urlApi } from '../../../api';
import { IUsuario } from '../../../login/models/IUsuario';
import { IReporte } from '../../models/IReporte';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-reportes',
  styleUrl: './reportes.scss',
  templateUrl: './reportes.html',
})
export class Reportes implements OnInit {
  ngOnInit(): void {
    // se lee el usuario que inicio sesion
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado == null) {
      this.router.navigate(['']);
      return;
    }

    // solo el admin puede ver los reportes
    const usuario: IUsuario = JSON.parse(usuarioGuardado);
    if (usuario.rol != 'admin') {
      this.router.navigate(['/personal']);
      return;
    }

    // al entrar se muestra el reporte del dia
    this.cargarReporte('dia');
  }

  // inject de la api y el router
  private readonly http = inject(HttpClient);
  private router = inject(Router);
  //url
  private readonly urlReportes = urlApi + '/reportes';
  // periodo elegido dia, semana, mes o año
  periodo = signal<string>('dia');
  // datos del reporte
  reporte = signal<IReporte | null>(null);

  // funcion para pedir el reporte de un periodo a la api
  cargarReporte(periodo: string) {
    this.periodo.set(periodo);
    this.http.get<IReporte>(this.urlReportes + '?periodo=' + periodo).subscribe({
      next: (reporte) => {
        this.reporte.set(reporte);
      },
      error: (error) => {
        console.error('Error al obtener el reporte:', error);
      },
    });
  }

  // efectivo que queda = ventas en efectivo - retiros
  efectivoNeto(): number {
    const reporte = this.reporte();
    if (reporte == null) {
      return 0;
    }
    return reporte.ventasEfectivo - reporte.totalRetiros;
  }
}