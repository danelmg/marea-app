import { Routes } from '@angular/router';
import { Login } from './login/components/login/login';
import { InicioPersonal } from './inicio/components/inicio-personal/inicio-personal';
import { InicioAdmin } from './inicio/components/inicio-admin/inicio-admin';
import { Administracion } from './admin/components/administracion/administracion';
import { NuevaOrden } from './ordenes/components/nueva-orden/nueva-orden';
import { OrdenesActivas } from './ordenes/components/ordenes-activas/ordenes-activas';
import { CajaCorte } from './caja/components/caja-corte/caja-corte';
import { Reportes } from './admin/components/reportes/reportes';

export const routes: Routes = [
    {
        path: '', //hace que el login sea lo primero que sale al abrir la app
        component: Login,
    },
    {
        path: 'personal',
        component: InicioPersonal,
    },
    {
        path: 'admin',
        component: InicioAdmin,
    },
    {
        path: 'administracion',
        component: Administracion,
    },
    {
        path: 'nueva-orden',
        component: NuevaOrden,
    },
    {
        path: 'orden/:id',
        component: NuevaOrden,
    },
    {
        path: 'ordenes-activas',
        component: OrdenesActivas,
    },
    {
        path: 'caja',
        component: CajaCorte,
    },
    {
        path: 'reportes',
        component: Reportes,
    },

];
