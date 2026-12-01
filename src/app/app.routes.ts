import { Routes } from '@angular/router';
import { Login } from './login/components/login/login';
import { InicioPersonal } from './inicio/components/inicio-personal/inicio-personal';
import { InicioAdmin } from './inicio/components/inicio-admin/inicio-admin';
import { Administracion } from './admin/components/administracion/administracion';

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
];
